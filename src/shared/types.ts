export type FileChangeStatus = 
  | 'modified' 
  | 'added' 
  | 'deleted' 
  | 'renamed' 
  | 'untracked' 
  | 'copied' 
  | 'conflicted';

export interface GitFileStatus {
  path: string;
  oldPath?: string;
  status: FileChangeStatus;
  isStaged: boolean;
}

export interface GitStatusSummary {
  repoPath: string;
  currentBranch: string;
  trackingBranch?: string;
  ahead: number;
  behind: number;
  stagedFiles: GitFileStatus[];
  unstagedFiles: GitFileStatus[];
  untrackedFiles: GitFileStatus[];
  hasConflicts: boolean;
}

export interface GitCommitRef {
  type: 'head' | 'branch' | 'remote-branch' | 'tag';
  name: string;
}

export interface GitCommit {
  hash: string;
  shortHash: string;
  parents: string[];
  author: string;
  email: string;
  timestamp: string;
  relativeDate: string;
  subject: string;
  body: string;
  refs: GitCommitRef[];
  lane?: number; // Visual graph lane
}

export interface GitBranch {
  name: string;
  isCurrent: boolean;
  isRemote: boolean;
  upstream?: string;
  ahead?: number;
  behind?: number;
  commitHash: string;
  lastCommitSubject?: string;
}

export interface GitDiffLine {
  type: 'context' | 'add' | 'delete' | 'hunk-header';
  content: string;
  oldLineNumber?: number;
  newLineNumber?: number;
}

export interface GitDiffHunk {
  header: string;
  oldStart: number;
  oldLines: number;
  newStart: number;
  newLines: number;
  lines: GitDiffLine[];
}

export interface GitFileDiff {
  filePath: string;
  oldPath?: string;
  isBinary: boolean;
  additions: number;
  deletions: number;
  hunks: GitDiffHunk[];
}

export interface GitRemote {
  name: string;
  fetchUrl: string;
  pushUrl: string;
}

export interface GitRepositoryInfo {
  path: string;
  name: string;
  currentBranch: string;
  clean: boolean;
  lastOpened: number;
}

export interface GitCommandLog {
  id: string;
  command: string;
  args: string[];
  cwd: string;
  timestamp: string;
  exitCode: number;
  stdout: string;
  stderr: string;
  durationMs: number;
}

export interface GitFlowConfig {
  isInitialized: boolean;
  masterBranch: string;
  developBranch: string;
  featurePrefix: string;
  releasePrefix: string;
  hotfixPrefix: string;
  versionTagPrefix: string;
}

export type GitFlowType = 'feature' | 'release' | 'hotfix';

export interface GitApi {
  // Repository
  openDirectoryDialog: () => Promise<string | null>;
  validateRepository: (path: string) => Promise<boolean>;
  getRecentRepositories: () => Promise<GitRepositoryInfo[]>;
  removeRecentRepository: (path: string) => Promise<void>;
  
  // Status & Staging
  getStatus: (repoPath: string) => Promise<GitStatusSummary>;
  stageFile: (repoPath: string, filePath: string) => Promise<void>;
  unstageFile: (repoPath: string, filePath: string) => Promise<void>;
  stageAll: (repoPath: string) => Promise<void>;
  unstageAll: (repoPath: string) => Promise<void>;
  discardFileChanges: (repoPath: string, filePath: string, isUntracked: boolean) => Promise<void>;
  
  // Commits & History
  getCommits: (repoPath: string, maxCount?: number) => Promise<GitCommit[]>;
  getCommitDetails: (repoPath: string, hash: string) => Promise<{ commit: GitCommit; files: GitFileStatus[] }>;
  createCommit: (repoPath: string, message: string) => Promise<void>;
  
  // Diff
  getFileDiff: (repoPath: string, filePath: string, staged: boolean, commitHash?: string) => Promise<GitFileDiff>;
  
  // Branches & Merge
  getBranches: (repoPath: string) => Promise<GitBranch[]>;
  checkoutBranch: (repoPath: string, branchName: string) => Promise<void>;
  createBranch: (repoPath: string, branchName: string, startPoint?: string) => Promise<void>;
  deleteBranch: (repoPath: string, branchName: string, force?: boolean) => Promise<void>;
  mergeBranch: (repoPath: string, branchName: string, noFastForward?: boolean, message?: string) => Promise<void>;
  
  // Branch Compare
  compareBranches: (repoPath: string, baseBranch: string, compareBranch: string) => Promise<GitBranchDiffSummary>;
  getBranchFileDiff: (repoPath: string, baseBranch: string, compareBranch: string, filePath: string) => Promise<GitFileDiff>;

  // Git Flow
  getGitFlowConfig: (repoPath: string) => Promise<GitFlowConfig>;
  initGitFlow: (repoPath: string, config: Partial<GitFlowConfig>) => Promise<void>;
  startGitFlow: (repoPath: string, type: GitFlowType, name: string) => Promise<void>;
  finishGitFlow: (repoPath: string, type: GitFlowType, branchName: string, tagMessage?: string) => Promise<void>;

  // Remote Operations
  fetch: (repoPath: string) => Promise<void>;
  pull: (repoPath: string) => Promise<void>;
  push: (repoPath: string, setUpstream?: boolean) => Promise<void>;
  
  // Window & System
  minimizeWindow: () => Promise<void>;
  maximizeWindow: () => Promise<void>;
  closeWindow: () => Promise<void>;
  openInTerminal: (repoPath: string) => Promise<void>;
  openInVSCode: (repoPath: string) => Promise<void>;
  
  // Logs & Events
  onGitCommandLogged: (callback: (log: GitCommandLog) => void) => () => void;
}

export interface GitBranchCompareFile extends GitFileStatus {
  additions: number;
  deletions: number;
}

export interface GitBranchDiffSummary {
  baseBranch: string;
  compareBranch: string;
  aheadCommits: GitCommit[];
  behindCommits: GitCommit[];
  files: GitBranchCompareFile[];
  stats: {
    aheadCount: number;
    behindCount: number;
    filesCount: number;
    additions: number;
    deletions: number;
  };
}

declare global {
  interface Window {
    gitAPI: GitApi;
  }
}
// Payment Gateway
// Booking Calendar Component
