import { app, dialog } from 'electron';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';
import { GitRepositoryInfo } from '../../shared/types';
import { gitRunner } from './GitRunner';
import { StatusParser } from './StatusParser';

export class RepositoryService {
  private static getConfigFile(): string {
    const userData = app?.getPath ? app.getPath('userData') : process.cwd();
    return path.join(userData, 'gitflow-recent-repos.json');
  }

  public static async openDirectoryDialog(): Promise<string | null> {
    const result = await dialog.showOpenDialog({
      properties: ['openDirectory', 'createDirectory'],
      title: 'Select Git Repository'
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const selectedPath = result.filePaths[0];
    const isValid = await this.validateRepository(selectedPath);
    if (!isValid) {
      throw new Error(`The folder "${selectedPath}" is not a valid Git repository.`);
    }

    await this.saveRecentRepository(selectedPath);
    return selectedPath;
  }

  public static async validateRepository(targetPath: string): Promise<boolean> {
    try {
      const res = await gitRunner.run(targetPath, ['rev-parse', '--is-inside-work-tree'], { allowFailure: true });
      return res.exitCode === 0 && res.stdout.trim() === 'true';
    } catch {
      return false;
    }
  }

  public static async getRecentRepositories(): Promise<GitRepositoryInfo[]> {
    const configFile = this.getConfigFile();
    try {
      if (!fs.existsSync(configFile)) {
        return [];
      }
      const data = fs.readFileSync(configFile, 'utf8');
      const list: GitRepositoryInfo[] = JSON.parse(data);

      // Verify each exists and update status
      const validList: GitRepositoryInfo[] = [];
      for (const item of list) {
        if (fs.existsSync(item.path)) {
          try {
            const status = await StatusParser.getStatus(item.path);
            validList.push({
              path: item.path,
              name: item.name || path.basename(item.path),
              currentBranch: status.currentBranch,
              clean: status.stagedFiles.length === 0 && status.unstagedFiles.length === 0 && status.untrackedFiles.length === 0,
              lastOpened: item.lastOpened || Date.now()
            });
          } catch {
            validList.push(item);
          }
        }
      }
      return validList;
    } catch {
      return [];
    }
  }

  public static async saveRecentRepository(repoPath: string): Promise<void> {
    const configFile = this.getConfigFile();
    let list: GitRepositoryInfo[] = [];
    try {
      if (fs.existsSync(configFile)) {
        list = JSON.parse(fs.readFileSync(configFile, 'utf8'));
      }
    } catch {
      list = [];
    }

    const name = path.basename(repoPath);
    // Remove if already present
    list = list.filter(item => path.normalize(item.path).toLowerCase() !== path.normalize(repoPath).toLowerCase());
    
    // Add to top
    list.unshift({
      path: repoPath,
      name,
      currentBranch: '',
      clean: true,
      lastOpened: Date.now()
    });

    // Keep top 15
    list = list.slice(0, 15);

    try {
      fs.mkdirSync(path.dirname(configFile), { recursive: true });
      fs.writeFileSync(configFile, JSON.stringify(list, null, 2), 'utf8');
    } catch (err) {
      console.error('Failed to save recent repositories:', err);
    }
  }

  public static async removeRecentRepository(repoPath: string): Promise<void> {
    const configFile = this.getConfigFile();
    try {
      if (fs.existsSync(configFile)) {
        let list: GitRepositoryInfo[] = JSON.parse(fs.readFileSync(configFile, 'utf8'));
        list = list.filter(item => path.normalize(item.path).toLowerCase() !== path.normalize(repoPath).toLowerCase());
        fs.writeFileSync(configFile, JSON.stringify(list, null, 2), 'utf8');
      }
    } catch (err) {
      console.error('Failed to remove recent repository:', err);
    }
  }

  public static async openInTerminal(repoPath: string): Promise<void> {
    if (process.platform === 'win32') {
      exec(`start powershell.exe -NoExit -Command "Set-Location '${repoPath}'"`);
    } else if (process.platform === 'darwin') {
      exec(`open -a Terminal "${repoPath}"`);
    } else {
      exec(`x-terminal-emulator --working-directory="${repoPath}"`);
    }
  }

  public static async openInVSCode(repoPath: string): Promise<void> {
    exec(`code "${repoPath}"`);
  }
}
