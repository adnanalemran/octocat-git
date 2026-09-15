import { GitBranch } from '../../shared/types';
import { gitRunner } from './GitRunner';

export class BranchParser {
  public static async getBranches(repoPath: string): Promise<GitBranch[]> {
    // Uses git for-each-ref for consistent structured format across all platforms
    const format = '%(refname)---%(HEAD)---%(objectname:short)---%(upstream:short)---%(upstream:track)---%(subject)';
    const res = await gitRunner.run(repoPath, [
      'for-each-ref',
      `--format=${format}`,
      'refs/heads/',
      'refs/remotes/'
    ], { allowFailure: true });

    if (!res.stdout.trim()) {
      return [];
    }

    const lines = res.stdout.split('\n');
    const branches: GitBranch[] = [];

    for (const line of lines) {
      if (!line.trim()) continue;
      const [refname, headMark, commitHash, upstream, track, subject] = line.split('---');

      if (!refname) continue;

      const isRemote = refname.startsWith('refs/remotes/');
      let name = isRemote ? refname.replace('refs/remotes/', '') : refname.replace('refs/heads/', '');

      // Skip HEAD pointer like origin/HEAD
      if (name.endsWith('/HEAD')) continue;

      const isCurrent = headMark?.trim() === '*';

      let ahead = 0;
      let behind = 0;
      if (track) {
        const aheadMatch = track.match(/ahead (\d+)/);
        if (aheadMatch) ahead = parseInt(aheadMatch[1], 10);
        const behindMatch = track.match(/behind (\d+)/);
        if (behindMatch) behind = parseInt(behindMatch[1], 10);
      }

      branches.push({
        name,
        isCurrent,
        isRemote,
        upstream: upstream?.trim() || undefined,
        ahead,
        behind,
        commitHash: commitHash?.trim() || '',
        lastCommitSubject: subject?.trim() || ''
      });
    }

    return branches;
  }

  public static async checkout(repoPath: string, branchName: string): Promise<void> {
    // If it's a remote branch like origin/feature, checkout with tracking
    if (branchName.startsWith('origin/')) {
      const localName = branchName.replace('origin/', '');
      await gitRunner.run(repoPath, ['checkout', '--track', branchName], { allowFailure: true }).catch(async () => {
        // Fallback: simple checkout
        await gitRunner.run(repoPath, ['checkout', localName]);
      });
      return;
    }

    await gitRunner.run(repoPath, ['checkout', branchName]);
  }

  public static async create(repoPath: string, branchName: string, startPoint?: string): Promise<void> {
    const args = ['checkout', '-b', branchName];
    if (startPoint) {
      args.push(startPoint);
    }
    await gitRunner.run(repoPath, args);
  }

  public static async delete(repoPath: string, branchName: string, force: boolean = false): Promise<void> {
    const flag = force ? '-D' : '-d';
    await gitRunner.run(repoPath, ['branch', flag, branchName]);
  }

  public static async merge(
    repoPath: string, 
    branchName: string, 
    noFastForward: boolean = false,
    message?: string
  ): Promise<void> {
    const args = ['merge'];
    if (noFastForward) {
      args.push('--no-ff');
    }
    args.push('--no-edit');
    if (message && message.trim()) {
      args.push('-m', message.trim());
    }
    args.push(branchName);
    await gitRunner.run(repoPath, args);
  }
}
