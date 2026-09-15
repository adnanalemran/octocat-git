import { gitRunner } from './GitRunner';
import { StatusParser } from './StatusParser';

export class ActionService {
  public static async stageFile(repoPath: string, filePath: string): Promise<void> {
    await gitRunner.run(repoPath, ['add', '--', filePath]);
  }

  public static async unstageFile(repoPath: string, filePath: string): Promise<void> {
    // Try git restore --staged first, fallback to git reset
    const res = await gitRunner.run(repoPath, ['restore', '--staged', '--', filePath], { allowFailure: true });
    if (res.exitCode !== 0) {
      await gitRunner.run(repoPath, ['reset', 'HEAD', '--', filePath]);
    }
  }

  public static async stageAll(repoPath: string): Promise<void> {
    await gitRunner.run(repoPath, ['add', '-A']);
  }

  public static async unstageAll(repoPath: string): Promise<void> {
    const res = await gitRunner.run(repoPath, ['restore', '--staged', '.'], { allowFailure: true });
    if (res.exitCode !== 0) {
      await gitRunner.run(repoPath, ['reset', 'HEAD']);
    }
  }

  public static async discardFileChanges(repoPath: string, filePath: string, isUntracked: boolean): Promise<void> {
    if (isUntracked) {
      await gitRunner.run(repoPath, ['clean', '-f', '--', filePath]);
    } else {
      const res = await gitRunner.run(repoPath, ['restore', '--', filePath], { allowFailure: true });
      if (res.exitCode !== 0) {
        await gitRunner.run(repoPath, ['checkout', '--', filePath]);
      }
    }
  }

  public static async createCommit(repoPath: string, message: string): Promise<void> {
    if (!message || !message.trim()) {
      throw new Error('Commit message cannot be empty');
    }
    await gitRunner.run(repoPath, ['commit', '-m', message]);
  }

  public static async fetch(repoPath: string): Promise<void> {
    await gitRunner.run(repoPath, ['fetch', '--all', '--prune']);
  }

  public static async pull(repoPath: string): Promise<void> {
    await gitRunner.run(repoPath, ['pull']);
  }

  public static async push(repoPath: string, setUpstream: boolean = false): Promise<void> {
    if (setUpstream) {
      const status = await StatusParser.getStatus(repoPath);
      await gitRunner.run(repoPath, ['push', '-u', 'origin', status.currentBranch]);
    } else {
      // Try normal push, if fails due to no upstream, push with -u origin currentBranch
      const res = await gitRunner.run(repoPath, ['push'], { allowFailure: true });
      if (res.exitCode !== 0 && (res.stderr.includes('--set-upstream') || res.stderr.includes('has no upstream branch'))) {
        const status = await StatusParser.getStatus(repoPath);
        await gitRunner.run(repoPath, ['push', '-u', 'origin', status.currentBranch]);
      } else if (res.exitCode !== 0) {
        throw new Error(res.stderr || 'Git push failed');
      }
    }
  }
}
