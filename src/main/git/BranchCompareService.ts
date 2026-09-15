import { 
  GitBranchCompareFile, 
  GitBranchDiffSummary, 
  GitCommit, 
  GitCommitRef, 
  GitFileDiff 
} from '../../shared/types';
import { gitRunner } from './GitRunner';
import { DiffParser } from './DiffParser';

export class BranchCompareService {
  private static readonly COMMIT_DELIMITER = '---COMMIT-END-DELIMITER---';
  private static readonly FIELD_SEP = '---FIELD-SEP---';

  private static getLogFormat(): string {
    return `${this.FIELD_SEP}%H${this.FIELD_SEP}%h${this.FIELD_SEP}%P${this.FIELD_SEP}%an${this.FIELD_SEP}%ae${this.FIELD_SEP}%ad${this.FIELD_SEP}%ar${this.FIELD_SEP}%s${this.FIELD_SEP}%D${this.FIELD_SEP}%b${this.COMMIT_DELIMITER}`;
  }

  private static parseCommitsFromOutput(stdout: string): GitCommit[] {
    if (!stdout || !stdout.trim()) return [];

    const rawCommits = stdout.split(this.COMMIT_DELIMITER);
    const commits: GitCommit[] = [];

    for (const raw of rawCommits) {
      if (!raw.trim()) continue;
      const parts = raw.split(this.FIELD_SEP);
      if (parts.length < 10) continue;

      const hash = parts[1].trim();
      const shortHash = parts[2].trim();
      const parentsRaw = parts[3].trim();
      const author = parts[4].trim();
      const email = parts[5].trim();
      const timestamp = parts[6].trim();
      const relativeDate = parts[7].trim();
      const subject = parts[8].trim();
      const refsRaw = parts[9].trim();
      const body = parts.slice(10).join(this.FIELD_SEP).trim();

      const parents = parentsRaw ? parentsRaw.split(' ') : [];
      const refs: GitCommitRef[] = [];

      if (refsRaw) {
        const refParts = refsRaw.split(',').map(r => r.trim());
        for (const ref of refParts) {
          if (ref.startsWith('HEAD -> ')) {
            refs.push({ type: 'head', name: ref.replace('HEAD -> ', '') });
          } else if (ref.startsWith('tag: ')) {
            refs.push({ type: 'tag', name: ref.replace('tag: ', '') });
          } else if (ref.startsWith('origin/') || ref.includes('/')) {
            refs.push({ type: 'remote-branch', name: ref });
          } else if (ref === 'HEAD') {
            refs.push({ type: 'head', name: 'HEAD' });
          } else {
            refs.push({ type: 'branch', name: ref });
          }
        }
      }

      commits.push({
        hash,
        shortHash,
        parents,
        author,
        email,
        timestamp,
        relativeDate,
        subject,
        body,
        refs
      });
    }

    return commits;
  }

  public static async compareBranches(
    repoPath: string,
    baseBranch: string,
    compareBranch: string
  ): Promise<GitBranchDiffSummary> {
    const cleanBase = baseBranch.trim();
    const cleanCompare = compareBranch.trim();

    if (!cleanBase || !cleanCompare) {
      throw new Error('Both base branch and compare branch must be specified');
    }

    const format = this.getLogFormat();

    // 1. Fetch commits in compareBranch not in baseBranch (ahead commits)
    const aheadRes = await gitRunner.run(repoPath, [
      'log',
      `--format=${format}`,
      '--date=iso-strict',
      `${cleanBase}..${cleanCompare}`
    ], { allowFailure: true });
    const aheadCommits = this.parseCommitsFromOutput(aheadRes.stdout);

    // 2. Fetch commits in baseBranch not in compareBranch (behind commits)
    const behindRes = await gitRunner.run(repoPath, [
      'log',
      `--format=${format}`,
      '--date=iso-strict',
      `${cleanCompare}..${cleanBase}`
    ], { allowFailure: true });
    const behindCommits = this.parseCommitsFromOutput(behindRes.stdout);

    // 3. Fetch numstat for additions/deletions per file
    const numstatMap = new Map<string, { additions: number; deletions: number }>();
    let diffRange = `${cleanBase}...${cleanCompare}`;
    let numstatRes = await gitRunner.run(repoPath, ['diff', '--numstat', diffRange], { allowFailure: true });

    if (numstatRes.exitCode !== 0) {
      // Fall back to 2-dot diff
      diffRange = `${cleanBase}..${cleanCompare}`;
      numstatRes = await gitRunner.run(repoPath, ['diff', '--numstat', diffRange], { allowFailure: true });
    }

    if (numstatRes.stdout.trim()) {
      const lines = numstatRes.stdout.split('\n');
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const [adds, dels, ...fileParts] = trimmed.split(/\t+/);
        const fPath = fileParts.join('\t');
        const additions = adds === '-' ? 0 : parseInt(adds, 10) || 0;
        const deletions = dels === '-' ? 0 : parseInt(dels, 10) || 0;
        if (fPath) {
          numstatMap.set(fPath, { additions, deletions });
        }
      }
    }

    // 4. Fetch changed files with status
    const statusRes = await gitRunner.run(repoPath, [
      'diff',
      '--name-status',
      '-z',
      diffRange
    ], { allowFailure: true });

    const files: GitBranchCompareFile[] = [];
    const entries = statusRes.stdout.split('\0');
    let i = 0;

    while (i < entries.length) {
      const statusRaw = entries[i];
      if (!statusRaw) {
        i++;
        continue;
      }

      const statusLetter = statusRaw[0];
      const filePath = entries[i + 1];
      if (!filePath) break;

      let oldPath: string | undefined;
      let finalPath = filePath;

      if (statusLetter === 'R' || statusLetter === 'C') {
        oldPath = filePath;
        const newPath = entries[i + 2];
        if (newPath) {
          finalPath = newPath;
          i += 3;
        } else {
          i += 2;
        }
      } else {
        i += 2;
      }

      const mapLetter = (l: string): GitBranchCompareFile['status'] => {
        switch (l) {
          case 'A': return 'added';
          case 'M': return 'modified';
          case 'D': return 'deleted';
          case 'R': return 'renamed';
          case 'C': return 'copied';
          default: return 'modified';
        }
      };

      const metrics = numstatMap.get(finalPath) || numstatMap.get(filePath) || { additions: 0, deletions: 0 };

      files.push({
        path: finalPath,
        oldPath,
        status: mapLetter(statusLetter),
        isStaged: false,
        additions: metrics.additions,
        deletions: metrics.deletions
      });
    }

    // 5. Aggregate statistics
    let totalAdditions = 0;
    let totalDeletions = 0;
    for (const f of files) {
      totalAdditions += f.additions;
      totalDeletions += f.deletions;
    }

    return {
      baseBranch: cleanBase,
      compareBranch: cleanCompare,
      aheadCommits,
      behindCommits,
      files,
      stats: {
        aheadCount: aheadCommits.length,
        behindCount: behindCommits.length,
        filesCount: files.length,
        additions: totalAdditions,
        deletions: totalDeletions
      }
    };
  }

  public static async getBranchFileDiff(
    repoPath: string,
    baseBranch: string,
    compareBranch: string,
    filePath: string
  ): Promise<GitFileDiff> {
    const cleanBase = baseBranch.trim();
    const cleanCompare = compareBranch.trim();

    let diffRange = `${cleanBase}...${cleanCompare}`;
    let res = await gitRunner.run(repoPath, ['diff', '--unified=3', diffRange, '--', filePath], { allowFailure: true });

    if (res.exitCode !== 0 || !res.stdout.trim()) {
      diffRange = `${cleanBase}..${cleanCompare}`;
      res = await gitRunner.run(repoPath, ['diff', '--unified=3', diffRange, '--', filePath], { allowFailure: true });
    }

    return DiffParser.parseUnifiedDiff(res.stdout, filePath);
  }
}
