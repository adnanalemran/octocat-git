import { GitDiffHunk, GitDiffLine, GitFileDiff } from '../../shared/types';
import { gitRunner } from './GitRunner';
import * as fs from 'fs';
import * as path from 'path';

export class DiffParser {
  public static async getFileDiff(
    repoPath: string,
    filePath: string,
    staged: boolean = false,
    commitHash?: string
  ): Promise<GitFileDiff> {
    // 1. If viewing a historical commit diff
    if (commitHash) {
      const res = await gitRunner.run(repoPath, ['show', '--unified=3', commitHash, '--', filePath], { allowFailure: true });
      return this.parseUnifiedDiff(res.stdout, filePath);
    }

    // 2. If staged
    if (staged) {
      const res = await gitRunner.run(repoPath, ['diff', '--cached', '--unified=3', '--', filePath], { allowFailure: true });
      return this.parseUnifiedDiff(res.stdout, filePath);
    }

    // 3. If unstaged
    const res = await gitRunner.run(repoPath, ['diff', '--unified=3', '--', filePath], { allowFailure: true });
    
    // If output is empty, it might be an untracked file
    if (!res.stdout.trim()) {
      return this.generateUntrackedFileDiff(repoPath, filePath);
    }

    return this.parseUnifiedDiff(res.stdout, filePath);
  }

  private static generateUntrackedFileDiff(repoPath: string, filePath: string): GitFileDiff {
    const fullPath = path.join(repoPath, filePath);
    try {
      if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
        return {
          filePath,
          isBinary: false,
          additions: 0,
          deletions: 0,
          hunks: []
        };
      }

      const content = fs.readFileSync(fullPath, 'utf8');
      const lines = content.split('\n');
      const diffLines: GitDiffLine[] = lines.map((line, idx) => ({
        type: 'add',
        content: line,
        newLineNumber: idx + 1
      }));

      return {
        filePath,
        isBinary: false,
        additions: lines.length,
        deletions: 0,
        hunks: [
          {
            header: `@@ -0,0 +1,${lines.length} @@`,
            oldStart: 0,
            oldLines: 0,
            newStart: 1,
            newLines: lines.length,
            lines: diffLines
          }
        ]
      };
    } catch {
      return {
        filePath,
        isBinary: false,
        additions: 0,
        deletions: 0,
        hunks: []
      };
    }
  }

  public static parseUnifiedDiff(rawDiff: string, defaultFilePath: string): GitFileDiff {
    if (!rawDiff || !rawDiff.trim()) {
      return {
        filePath: defaultFilePath,
        isBinary: false,
        additions: 0,
        deletions: 0,
        hunks: []
      };
    }

    if (rawDiff.includes('Binary files') || rawDiff.includes('GIT binary patch')) {
      return {
        filePath: defaultFilePath,
        isBinary: true,
        additions: 0,
        deletions: 0,
        hunks: []
      };
    }

    const lines = rawDiff.split('\n');
    const hunks: GitDiffHunk[] = [];
    let currentHunk: GitDiffHunk | null = null;
    let additions = 0;
    let deletions = 0;

    let oldLineNo = 0;
    let newLineNo = 0;

    for (const line of lines) {
      if (line.startsWith('@@')) {
        // Parse hunk header: @@ -oldStart,oldLines +newStart,newLines @@
        const match = line.match(/@@\s+-(\d+)(?:,(\d+))?\s+\+(\d+)(?:,(\d+))?\s+@@/);
        if (match) {
          const oldStart = parseInt(match[1], 10);
          const oldLines = match[2] ? parseInt(match[2], 10) : 1;
          const newStart = parseInt(match[3], 10);
          const newLines = match[4] ? parseInt(match[4], 10) : 1;

          oldLineNo = oldStart;
          newLineNo = newStart;

          currentHunk = {
            header: line,
            oldStart,
            oldLines,
            newStart,
            newLines,
            lines: []
          };
          hunks.push(currentHunk);
          continue;
        }
      }

      if (!currentHunk) continue;

      if (line.startsWith('+') && !line.startsWith('+++')) {
        additions++;
        currentHunk.lines.push({
          type: 'add',
          content: line.slice(1),
          newLineNumber: newLineNo++
        });
      } else if (line.startsWith('-') && !line.startsWith('---')) {
        deletions++;
        currentHunk.lines.push({
          type: 'delete',
          content: line.slice(1),
          oldLineNumber: oldLineNo++
        });
      } else if (line.startsWith(' ')) {
        currentHunk.lines.push({
          type: 'context',
          content: line.slice(1),
          oldLineNumber: oldLineNo++,
          newLineNumber: newLineNo++
        });
      } else if (line.startsWith('\\ No newline at end of file')) {
        // skip or mark
      }
    }

    return {
      filePath: defaultFilePath,
      isBinary: false,
      additions,
      deletions,
      hunks
    };
  }
}
