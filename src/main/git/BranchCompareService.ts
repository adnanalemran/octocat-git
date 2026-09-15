import { 
  GitBranchCompareFile, 
  GitBranchDiffSummary, 
  GitCommit, 
  GitCommitRef, 
  GitFileDiff, 
  FileChangeStatus 
} from '../../shared/types';
import { gitRunner } from './GitRunner';
import { DiffParser } from './DiffParser';

export class BranchCompareService {
  /**
   * Compare two branches:
   * baseBranch (Target) vs compareBranch (Source)
   * Shows commits and file changes that compareBranch has relative to baseBranch.
   */
  public static async compareBranches(
    repoPath: string,
    baseBranch: string,
    compareBranch: string
  ): Promise<GitBranchDiffSummary> {
    if (!baseBranch || !compareBranch) {
      throw new Error('Both baseBranch and compareBranch must be specified.');
    }

    // 1. Fetch ahead commits (commits in compareBranch not in baseBranch)
    const aheadCommits = await this.getCommitsBetween(repoPath, `${baseBranch}..${compareBranch}`);

    // 2. Fetch behind commits (commits in baseBranch not in compareBranch)
    const behindCommits = await this.getCommitsBetween(repoPath, `${compareBranch}..${baseBranch}`);

    // 3. Diff changed files with status
    // Using triple-dot (baseBranch...compareBranch) shows changes since the common ancestor (merge-base)
    const nameStatusRes = await gitRunner.run(
      repoPath,
      ['diff', '--name-status', '-M', `${baseBranch}...${compareBranch}`],
      { allowFailure: true }
    );

    // 4. Diff line stats (additions / deletions)
    const numstatRes = await gitRunner.run(
      repoPath,
      ['diff', '--numstat', '-M', `${baseBranch}...${compareBranch}`],
      { allowFailure: true }
    );

    const numstatMap = new Map<string, { additions: number; deletions: number }>();
    for (const line of numstatRes.stdout.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const parts = trimmed.split('\t');
      if (parts.length >= 3) {
        const adds = parts[0] === '-' ? 0 : parseInt(parts[0], 10) || 0;
        const dels = parts[1] === '-' ? 0 : parseInt(parts[1], 10) || 0;
        const filePath = parts[2];
        numstatMap.set(filePath, { additions: adds, deletions: dels });
      }
    }

    const files: GitBranchCompareFile[] = [];
    let totalAdditions = 0;
    let totalDeletions = 0;

    for (const line of nameStatusRes.stdout.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      const parts = trimmed.split('\t');
      if (parts.length < 2) continue;

      const statusCode = parts[0].charAt(0).toUpperCase();
      let status: FileChangeStatus = 'modified';
      let filePath = parts[1];
      let oldPath: string | undefined = undefined;

      if (statusCode === 'A') {
        status = 'added';
      } else if (statusCode === 'D') {
        status = 'deleted';
      } else if (statusCode === 'R') {
        status = 'renamed';
        oldPath = parts[1];
        filePath = parts[2] || parts[1];
      } else if (statusCode === 'C') {
        status = 'copied';
        oldPath = parts[1];
        filePath = parts[2] || parts[1];
      } else if (statusCode === 'U') {
        status = 'conflicted';
      } else {
        status = 'modified';
      }

      const stats = numstatMap.get(filePath) || numstatMap.get(parts[1]) || { additions: 0, deletions: 0 };
      totalAdditions += stats.additions;
      totalDeletions += stats.deletions;

      files.push({
        path: filePath,
        oldPath,
        status,
        additions: stats.additions,
        deletions: stats.deletions
      });
    }

    return {
      baseBranch,
      compareBranch,
      aheadCommits,
      behindCommits,
      files,
      stats: {
        ahead: aheadCommits.length,
        behind: behindCommits.length,
        filesChanged: files.length,
        additions: totalAdditions,
        deletions: totalDeletions
      }
    };
  }

  /**
   * Get detailed diff of a specific file between two branches
   */
  public static async getBranchFileDiff(
    repoPath: string,
    baseBranch: string,
    compareBranch: string,
    filePath: string
  ): Promise<GitFileDiff> {
    const res = await gitRunner.run(
      repoPath,
      ['diff', '--unified=3', '-M', `${baseBranch}...${compareBranch}`, '--', filePath],
      { allowFailure: true }
    );
    return DiffParser.parseUnifiedDiff(res.stdout, filePath);
  }

  /**
   * Helper to parse commits using range specification (e.g. main..feature/xyz)
   */
  private static async getCommitsBetween(repoPath: string, revisionRange: string): Promise<GitCommit[]> {
    const delimiter = '---COMMIT-END-DELIMITER---';
    const fieldSep = '---FIELD-SEP---';
    const format = `${fieldSep}%H${fieldSep}%h${fieldSep}%P${fieldSep}%an${fieldSep}%ae${fieldSep}%ad${fieldSep}%ar${fieldSep}%s${fieldSep}%D${fieldSep}%b${delimiter}`;

    const res = await gitRunner.run(
      repoPath,
      ['log', `--format=${format}`, '--date=iso-strict', revisionRange],
      { allowFailure: true }
    );

    if (!res.stdout.trim()) {
      return [];
    }

    const rawCommits = res.stdout.split(delimiter);
    const commits: GitCommit[] = [];

    for (const raw of rawCommits) {
      if (!raw.trim()) continue;
      const parts = raw.split(fieldSep);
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
      const body = parts.slice(10).join(fieldSep).trim();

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
}
