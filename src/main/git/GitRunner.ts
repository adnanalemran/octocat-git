import { execFile } from 'child_process';
import { promisify } from 'util';
import { GitCommandLog } from '../../shared/types';

const execFileAsync = promisify(execFile);

export class GitRunner {
  private logSubscribers: Array<(log: GitCommandLog) => void> = [];

  public onLog(callback: (log: GitCommandLog) => void): () => void {
    this.logSubscribers.push(callback);
    return () => {
      this.logSubscribers = this.logSubscribers.filter(cb => cb !== callback);
    };
  }

  private notify(log: GitCommandLog): void {
    for (const sub of this.logSubscribers) {
      try {
        sub(log);
      } catch (err) {
        console.error('Error in Git log listener:', err);
      }
    }
  }

  public async run(
    repoPath: string,
    args: string[],
    options: { allowFailure?: boolean; maxBuffer?: number } = {}
  ): Promise<{ stdout: string; stderr: string; exitCode: number }> {
    const startTime = Date.now();
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const maxBuffer = options.maxBuffer || 10 * 1024 * 1024; // 10MB buffer

    try {
      // Execute git using execFile with safe array arguments (prevents shell injection)
      const { stdout, stderr } = await execFileAsync('git', args, {
        cwd: repoPath,
        maxBuffer,
        windowsHide: true,
        env: {
          ...process.env,
          GIT_TERMINAL_PROMPT: '0', // Don't hang on interactive credential prompts
          GIT_MERGE_AUTOEDIT: 'no', // Don't open interactive editor for merge commits
          LANG: 'en_US.UTF-8'
        }
      });

      const durationMs = Date.now() - startTime;
      const logEntry: GitCommandLog = {
        id,
        command: 'git',
        args,
        cwd: repoPath,
        timestamp: new Date().toISOString(),
        exitCode: 0,
        stdout: typeof stdout === 'string' ? stdout : stdout.toString(),
        stderr: typeof stderr === 'string' ? stderr : stderr.toString(),
        durationMs
      };

      this.notify(logEntry);
      return { stdout: logEntry.stdout, stderr: logEntry.stderr, exitCode: 0 };
    } catch (error: any) {
      const durationMs = Date.now() - startTime;
      const exitCode = error.code ?? 1;
      const stdout = error.stdout?.toString() || '';
      const stderr = error.stderr?.toString() || error.message || 'Unknown git error';

      const logEntry: GitCommandLog = {
        id,
        command: 'git',
        args,
        cwd: repoPath,
        timestamp: new Date().toISOString(),
        exitCode,
        stdout,
        stderr,
        durationMs
      };

      this.notify(logEntry);

      if (!options.allowFailure) {
        const cleanMessage = stderr.trim() || stdout.trim() || `git ${args[0]} failed with exit code ${exitCode}`;
        throw new Error(cleanMessage);
      }

      return { stdout, stderr, exitCode };
    }
  }
}

export const gitRunner = new GitRunner();
