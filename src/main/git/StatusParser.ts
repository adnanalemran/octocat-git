import { FileChangeStatus, GitFileStatus, GitStatusSummary } from '../../shared/types';
import { gitRunner } from './GitRunner';

export class StatusParser {
  public static async getStatus(repoPath: string): Promise<GitStatusSummary> {
    // 1. Get branch and tracking info
    const branchRes = await gitRunner.run(repoPath, ['status', '-b', '--porcelain=v1'], { allowFailure: true });
    let currentBranch = 'HEAD (detached)';
    let trackingBranch: string | undefined;
    let ahead = 0;
    let behind = 0;

    const firstLine = branchRes.stdout.split('\n')[0] || '';
    if (firstLine.startsWith('## ')) {
      const branchInfo = firstLine.slice(3).trim();
      // Format: branch...upstream [ahead 1, behind 2] or branch (initial commit)
      const parts = branchInfo.split('...');
      currentBranch = parts[0];

      if (parts[1]) {
        const upstreamParts = parts[1].split(' ');
        trackingBranch = upstreamParts[0];

        const matchAhead = branchInfo.match(/ahead (\d+)/);
        if (matchAhead) ahead = parseInt(matchAhead[1], 10);

        const matchBehind = branchInfo.match(/behind (\d+)/);
        if (matchBehind) behind = parseInt(matchBehind[1], 10);
      }
    }

    // 2. Get detailed file changes using NUL separator for reliable unicode & spaces handling
    const statusRes = await gitRunner.run(repoPath, ['status', '--porcelain=v1', '-z', '-u'], { allowFailure: false });
    const stagedFiles: GitFileStatus[] = [];
    const unstagedFiles: GitFileStatus[] = [];
    const untrackedFiles: GitFileStatus[] = [];
    let hasConflicts = false;

    const entries = statusRes.stdout.split('\0');
    let i = 0;
    while (i < entries.length) {
      const entry = entries[i];
      if (!entry || entry.length < 3) {
        i++;
        continue;
      }

      const indexStatus = entry[0];
      const workTreeStatus = entry[1];
      let filePath = entry.slice(3);
      let oldPath: string | undefined;

      // In case of rename/copy, next NUL-delimited field is the original path
      if (indexStatus === 'R' || indexStatus === 'C' || workTreeStatus === 'R' || workTreeStatus === 'C') {
        i++;
        if (i < entries.length) {
          oldPath = entries[i];
        }
      }

      const mapStatusCode = (code: string): FileChangeStatus => {
        switch (code) {
          case 'M': return 'modified';
          case 'A': return 'added';
          case 'D': return 'deleted';
          case 'R': return 'renamed';
          case 'C': return 'copied';
          case '?': return 'untracked';
          case 'U': return 'conflicted';
          default: return 'modified';
        }
      };

      // Conflict checks (UU, AA, DD, AU, UA, etc.)
      if (indexStatus === 'U' || workTreeStatus === 'U' || (indexStatus === 'A' && workTreeStatus === 'A') || (indexStatus === 'D' && workTreeStatus === 'D')) {
        hasConflicts = true;
        unstagedFiles.push({
          path: filePath,
          oldPath,
          status: 'conflicted',
          isStaged: false
        });
      } else {
        // Untracked files
        if (indexStatus === '?' && workTreeStatus === '?') {
          untrackedFiles.push({
            path: filePath,
            status: 'untracked',
            isStaged: false
          });
        } else {
          // Staged changes (Index)
          if (indexStatus !== ' ' && indexStatus !== '?') {
            stagedFiles.push({
              path: filePath,
              oldPath,
              status: mapStatusCode(indexStatus),
              isStaged: true
            });
          }

          // Unstaged changes (Work tree)
          if (workTreeStatus !== ' ' && workTreeStatus !== '?') {
            unstagedFiles.push({
              path: filePath,
              oldPath,
              status: mapStatusCode(workTreeStatus),
              isStaged: false
            });
          }
        }
      }

      i++;
    }

    return {
      repoPath,
      currentBranch,
      trackingBranch,
      ahead,
      behind,
      stagedFiles,
      unstagedFiles,
      untrackedFiles,
      hasConflicts
    };
  }
}
