import { app, BrowserWindow, ipcMain } from 'electron';
import * as path from 'path';
import * as fs from 'fs';
import { gitRunner } from './git/GitRunner';
import { RepositoryService } from './git/RepositoryService';
import { StatusParser } from './git/StatusParser';
import { CommitParser } from './git/CommitParser';
import { DiffParser } from './git/DiffParser';
import { BranchParser } from './git/BranchParser';
import { ActionService } from './git/ActionService';
import { GitFlowService } from './git/GitFlowService';
import { BranchCompareService } from './git/BranchCompareService';

let mainWindow: BrowserWindow | null = null;

function createWindow(): void {
  const iconPath = path.join(__dirname, '../../build/icon.ico');
  const iconExists = fs.existsSync(iconPath);

  mainWindow = new BrowserWindow({
    title: 'Octocat',
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 650,
    frame: false,
    titleBarStyle: 'hidden',
    backgroundColor: '#ffffff',
    icon: iconExists ? iconPath : undefined,
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.cjs'),
      sandbox: false,
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  // Forward Git CLI command logs to renderer
  gitRunner.onLog(log => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('git:command-logged', log);
    }
  });

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Window control handlers
ipcMain.handle('window:minimize', () => {
  mainWindow?.minimize();
});

ipcMain.handle('window:maximize', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow?.maximize();
  }
});

ipcMain.handle('window:close', () => {
  mainWindow?.close();
});

// Repository handlers
ipcMain.handle('git:openDirectoryDialog', async () => {
  return RepositoryService.openDirectoryDialog();
});

ipcMain.handle('git:validateRepository', async (_, targetPath: string) => {
  return RepositoryService.validateRepository(targetPath);
});

ipcMain.handle('git:getRecentRepositories', async () => {
  return RepositoryService.getRecentRepositories();
});

ipcMain.handle('git:removeRecentRepository', async (_, repoPath: string) => {
  return RepositoryService.removeRecentRepository(repoPath);
});

// Status & Staging handlers
ipcMain.handle('git:getStatus', async (_, repoPath: string) => {
  return StatusParser.getStatus(repoPath);
});

ipcMain.handle('git:stageFile', async (_, repoPath: string, filePath: string) => {
  return ActionService.stageFile(repoPath, filePath);
});

ipcMain.handle('git:unstageFile', async (_, repoPath: string, filePath: string) => {
  return ActionService.unstageFile(repoPath, filePath);
});

ipcMain.handle('git:stageAll', async (_, repoPath: string) => {
  return ActionService.stageAll(repoPath);
});

ipcMain.handle('git:unstageAll', async (_, repoPath: string) => {
  return ActionService.unstageAll(repoPath);
});

ipcMain.handle('git:discardFileChanges', async (_, repoPath: string, filePath: string, isUntracked: boolean) => {
  return ActionService.discardFileChanges(repoPath, filePath, isUntracked);
});

// Commits & History handlers
ipcMain.handle('git:getCommits', async (_, repoPath: string, maxCount?: number) => {
  return CommitParser.getCommits(repoPath, maxCount);
});

ipcMain.handle('git:getCommitDetails', async (_, repoPath: string, hash: string) => {
  return CommitParser.getCommitDetails(repoPath, hash);
});

ipcMain.handle('git:createCommit', async (_, repoPath: string, message: string) => {
  return ActionService.createCommit(repoPath, message);
});

// Diff handler
ipcMain.handle('git:getFileDiff', async (_, repoPath: string, filePath: string, staged: boolean, commitHash?: string) => {
  return DiffParser.getFileDiff(repoPath, filePath, staged, commitHash);
});

// Branches handlers
ipcMain.handle('git:getBranches', async (_, repoPath: string) => {
  return BranchParser.getBranches(repoPath);
});

ipcMain.handle('git:checkoutBranch', async (_, repoPath: string, branchName: string) => {
  return BranchParser.checkout(repoPath, branchName);
});

ipcMain.handle('git:createBranch', async (_, repoPath: string, branchName: string, startPoint?: string) => {
  return BranchParser.create(repoPath, branchName, startPoint);
});

ipcMain.handle('git:deleteBranch', async (_, repoPath: string, branchName: string, force?: boolean) => {
  return BranchParser.delete(repoPath, branchName, force);
});

ipcMain.handle('git:mergeBranch', async (_, repoPath: string, branchName: string, noFastForward?: boolean, message?: string) => {
  return BranchParser.merge(repoPath, branchName, noFastForward, message);
});

// Branch Compare handlers
ipcMain.handle('git:compareBranches', async (_, repoPath: string, baseBranch: string, compareBranch: string) => {
  return BranchCompareService.compareBranches(repoPath, baseBranch, compareBranch);
});

ipcMain.handle('git:getBranchFileDiff', async (_, repoPath: string, baseBranch: string, compareBranch: string, filePath: string) => {
  return BranchCompareService.getBranchFileDiff(repoPath, baseBranch, compareBranch, filePath);
});

ipcMain.handle('git:compareBranches', async (_, repoPath: string, baseBranch: string, compareBranch: string) => {
  return BranchCompareService.compareBranches(repoPath, baseBranch, compareBranch);
});

ipcMain.handle('git:getBranchFileDiff', async (_, repoPath: string, baseBranch: string, compareBranch: string, filePath: string) => {
  return BranchCompareService.getBranchFileDiff(repoPath, baseBranch, compareBranch, filePath);
});

// Git Flow handlers
ipcMain.handle('git:getGitFlowConfig', async (_, repoPath: string) => {
  return GitFlowService.getConfig(repoPath);
});

ipcMain.handle('git:initGitFlow', async (_, repoPath: string, config: any) => {
  return GitFlowService.init(repoPath, config);
});

ipcMain.handle('git:startGitFlow', async (_, repoPath: string, type: any, name: string) => {
  return GitFlowService.start(repoPath, type, name);
});

ipcMain.handle('git:finishGitFlow', async (_, repoPath: string, type: any, branchName: string, tagMessage?: string) => {
  return GitFlowService.finish(repoPath, type, branchName, tagMessage);
});

// Remote Operations handlers
ipcMain.handle('git:fetch', async (_, repoPath: string) => {
  return ActionService.fetch(repoPath);
});

ipcMain.handle('git:pull', async (_, repoPath: string) => {
  return ActionService.pull(repoPath);
});

ipcMain.handle('git:push', async (_, repoPath: string, setUpstream?: boolean) => {
  return ActionService.push(repoPath, setUpstream);
});

// External launcher handlers
ipcMain.handle('git:openInTerminal', async (_, repoPath: string) => {
  return RepositoryService.openInTerminal(repoPath);
});

ipcMain.handle('git:openInVSCode', async (_, repoPath: string) => {
  return RepositoryService.openInVSCode(repoPath);
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
