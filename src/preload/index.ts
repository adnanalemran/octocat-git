import { contextBridge, ipcRenderer } from 'electron';
import { GitApi, GitCommandLog } from '../shared/types';

const api: GitApi = {
  // Repository
  openDirectoryDialog: () => ipcRenderer.invoke('git:openDirectoryDialog'),
  validateRepository: (path: string) => ipcRenderer.invoke('git:validateRepository', path),
  getRecentRepositories: () => ipcRenderer.invoke('git:getRecentRepositories'),
  removeRecentRepository: (path: string) => ipcRenderer.invoke('git:removeRecentRepository', path),

  // Status & Staging
  getStatus: (repoPath: string) => ipcRenderer.invoke('git:getStatus', repoPath),
  stageFile: (repoPath: string, filePath: string) => ipcRenderer.invoke('git:stageFile', repoPath, filePath),
  unstageFile: (repoPath: string, filePath: string) => ipcRenderer.invoke('git:unstageFile', repoPath, filePath),
  stageAll: (repoPath: string) => ipcRenderer.invoke('git:stageAll', repoPath),
  unstageAll: (repoPath: string) => ipcRenderer.invoke('git:unstageAll', repoPath),
  discardFileChanges: (repoPath: string, filePath: string, isUntracked: boolean) => 
    ipcRenderer.invoke('git:discardFileChanges', repoPath, filePath, isUntracked),

  // Commits & History
  getCommits: (repoPath: string, maxCount?: number) => ipcRenderer.invoke('git:getCommits', repoPath, maxCount),
  getCommitDetails: (repoPath: string, hash: string) => ipcRenderer.invoke('git:getCommitDetails', repoPath, hash),
  createCommit: (repoPath: string, message: string) => ipcRenderer.invoke('git:createCommit', repoPath, message),

  // Diff
  getFileDiff: (repoPath: string, filePath: string, staged: boolean, commitHash?: string) => 
    ipcRenderer.invoke('git:getFileDiff', repoPath, filePath, staged, commitHash),

  // Branches
  getBranches: (repoPath: string) => ipcRenderer.invoke('git:getBranches', repoPath),
  checkoutBranch: (repoPath: string, branchName: string) => ipcRenderer.invoke('git:checkoutBranch', repoPath, branchName),
  createBranch: (repoPath: string, branchName: string, startPoint?: string) => 
    ipcRenderer.invoke('git:createBranch', repoPath, branchName, startPoint),
  deleteBranch: (repoPath: string, branchName: string, force?: boolean) => 
    ipcRenderer.invoke('git:deleteBranch', repoPath, branchName, force),
  mergeBranch: (repoPath: string, branchName: string, noFastForward?: boolean, message?: string) =>
    ipcRenderer.invoke('git:mergeBranch', repoPath, branchName, noFastForward, message),

  // Branch Compare
  compareBranches: (repoPath: string, baseBranch: string, compareBranch: string) =>
    ipcRenderer.invoke('git:compareBranches', repoPath, baseBranch, compareBranch),
  getBranchFileDiff: (repoPath: string, baseBranch: string, compareBranch: string, filePath: string) =>
    ipcRenderer.invoke('git:getBranchFileDiff', repoPath, baseBranch, compareBranch, filePath),

  // Git Flow
  getGitFlowConfig: (repoPath: string) => ipcRenderer.invoke('git:getGitFlowConfig', repoPath),
  initGitFlow: (repoPath: string, config: any) => ipcRenderer.invoke('git:initGitFlow', repoPath, config),
  startGitFlow: (repoPath: string, type: any, name: string) => ipcRenderer.invoke('git:startGitFlow', repoPath, type, name),
  finishGitFlow: (repoPath: string, type: any, branchName: string, tagMessage?: string) =>
    ipcRenderer.invoke('git:finishGitFlow', repoPath, type, branchName, tagMessage),

  // Remote Operations
  fetch: (repoPath: string) => ipcRenderer.invoke('git:fetch', repoPath),
  pull: (repoPath: string) => ipcRenderer.invoke('git:pull', repoPath),
  push: (repoPath: string, setUpstream?: boolean) => ipcRenderer.invoke('git:push', repoPath, setUpstream),

  // Window Controls
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  maximizeWindow: () => ipcRenderer.invoke('window:maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  openInTerminal: (repoPath: string) => ipcRenderer.invoke('git:openInTerminal', repoPath),
  openInVSCode: (repoPath: string) => ipcRenderer.invoke('git:openInVSCode', repoPath),

  // Logs & Events
  onGitCommandLogged: (callback: (log: GitCommandLog) => void) => {
    const handler = (_: any, log: GitCommandLog) => callback(log);
    ipcRenderer.on('git:command-logged', handler);
    return () => {
      ipcRenderer.removeListener('git:command-logged', handler);
    };
  }
};

contextBridge.exposeInMainWorld('gitAPI', api);
