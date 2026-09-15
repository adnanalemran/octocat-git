import { GitCommit, GitCommitRef, GitFileStatus } from '../../shared/types';
import { gitRunner } from './GitRunner';

export class CommitParser {
  public static async getCommits(repoPath: string, maxCount: number = 150): Promise<GitCommit[]> {
    // Format delimiters:
    // %H = commit hash, %h = abbreviated hash, %P = parent hashes, %an = author name
    // %ae = author email, %ad = author date, %ar = author relative date, %s = subject
    // %D = ref names (HEAD -> main, origin/main, tag: v1.0), %b = body
    const delimiter = '---COMMIT-END-DELIMITER---';
    const fieldSep = '---FIELD-SEP---';
    const format = `${fieldSep}%H${fieldSep}%h${fieldSep}%P${fieldSep}%an${fieldSep}%ae${fieldSep}%ad${fieldSep}%ar${fieldSep}%s${fieldSep}%D${fieldSep}%b${delimiter}`;

    const res = await gitRunner.run(repoPath, [
      'log',
      `--max-count=${maxCount}`,
      `--format=${format}`,
      '--date=iso-strict',
      '--all'
    ], { allowFailure: true });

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

    // Assign visual topological lanes
    return this.assignLanes(commits);
  }

  public static async getCommitDetails(repoPath: string, hash: string): Promise<{ commit: GitCommit; files: GitFileStatus[] }> {
    // 1. Get the commit info
    const commits = await this.getCommits(repoPath, 500);
    const commit = commits.find(c => c.hash === hash || c.shortHash === hash) || {
      hash,
      shortHash: hash.slice(0, 7),
      parents: [],
      author: 'Unknown',
      email: '',
      timestamp: new Date().toISOString(),
      relativeDate: '',
      subject: '',
      body: '',
      refs: []
    };

    // 2. Get files changed in this commit
    const diffRes = await gitRunner.run(repoPath, [
      'diff-tree',
      '--no-commit-id',
      '--name-status',
      '-r',
      '-z',
      hash
    ], { allowFailure: true });

    const files: GitFileStatus[] = [];
    const entries = diffRes.stdout.split('\0');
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
      let nextIndexOffset = 2;

      if (statusLetter === 'R' || statusLetter === 'C') {
        oldPath = filePath;
        const newPath = entries[i + 2];
        if (newPath) {
          files.push({
            path: newPath,
            oldPath,
            status: statusLetter === 'R' ? 'renamed' : 'copied',
            isStaged: false
          });
          nextIndexOffset = 3;
        }
      } else {
        const mapLetter = (l: string): any => {
          switch (l) {
            case 'A': return 'added';
            case 'D': return 'deleted';
            case 'M': return 'modified';
            default: return 'modified';
          }
        };

        files.push({
          path: filePath,
          status: mapLetter(statusLetter),
          isStaged: false
        });
      }

      i += nextIndexOffset;
    }

    return { commit, files };
  }

  private static assignLanes(commits: GitCommit[]): GitCommit[] {
    // Topological lane assignment algorithm
    const activeLanes: (string | null)[] = [];

    return commits.map(commit => {
      let laneIndex = activeLanes.indexOf(commit.hash);

      if (laneIndex === -1) {
        // Find first empty lane or create new
        laneIndex = activeLanes.indexOf(null);
        if (laneIndex === -1) {
          laneIndex = activeLanes.length;
          activeLanes.push(commit.hash);
        } else {
          activeLanes[laneIndex] = commit.hash;
        }
      }

      // If commit has parents, assign first parent to this lane
      if (commit.parents.length > 0) {
        activeLanes[laneIndex] = commit.parents[0];
        // For merges, any extra parents might occupy other lanes if needed
        for (let p = 1; p < commit.parents.length; p++) {
          const parentHash = commit.parents[p];
          if (!activeLanes.includes(parentHash)) {
            const emptyLane = activeLanes.indexOf(null);
            if (emptyLane !== -1) {
              activeLanes[emptyLane] = parentHash;
            } else {
              activeLanes.push(parentHash);
            }
          }
        }
      } else {
        // Root commit, free the lane
        activeLanes[laneIndex] = null;
      }

      return {
        ...commit,
        lane: Math.min(laneIndex, 7) // Cap lane index to avoid excessive width
      };
    });
  }
}
