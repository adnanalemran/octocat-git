import { create } from 'zustand';
import { 
  GitBranch, 
  GitCommandLog, 
  GitCommit, 
  GitFileDiff, 
  GitFileStatus, 
  GitRepositoryInfo, 
  GitStatusSummary,
  GitFlowConfig,
  GitFlowType,
  GitBranchCompareFile,
  GitBranchDiffSummary
} from '@shared/types';
import { gitClient } from '../lib/gitClient';

interface GitState {
  // Repository
  repoPath: string | null;
  repoName: string;
  recentRepos: GitRepositoryInfo[];
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;

  // Working state
  activeView: 'graph' | 'changes';
  status: GitStatusSummary | null;
  commits: GitCommit[];
  branches: GitBranch[];
  
  // Selection
  selectedCommit: GitCommit | null;
  selectedCommitFiles: GitFileStatus[];
  selectedFile: GitFileStatus | null;
  fileDiff: GitFileDiff | null;
  diffViewMode: 'split' | 'unified';

  // Overlays & drawers
  isCommandPaletteOpen: boolean;
  isNewBranchModalOpen: boolean;
  isGitFlowModalOpen: boolean;
  isMergeModalOpen: boolean;
  targetMergeBranch: string | null;
  isCompareModalOpen: boolean;
  compareBaseBranch: string;
  compareSourceBranch: string;
  compareSummary: GitBranchDiffSummary | null;
  selectedCompareFile: GitBranchCompareFile | null;
  compareFileDiff: GitFileDiff | null;
  isComparing: boolean;
  compareError: string | null;
  gitFlowConfig: GitFlowConfig | null;
  isConsoleOpen: boolean;
  searchQuery: string;
  logs: GitCommandLog[];

  // Branch Compare
  isCompareModalOpen: boolean;
  compareBaseBranch: string;
  compareSourceBranch: string;
  compareSummary: GitBranchDiffSummary | null;
  selectedCompareFile: GitBranchCompareFile | null;
  compareFileDiff: GitFileDiff | null;
  isComparing: boolean;
  compareError: string | null;

  // Actions
  init: () => Promise<void>;
  openRepoDialog: () => Promise<void>;
  loadRepo: (path: string) => Promise<void>;
  refreshAll: () => Promise<void>;
  refreshStatus: () => Promise<void>;
  refreshGitFlowConfig: () => Promise<void>;
  setActiveView: (view: 'graph' | 'changes') => void;
  setSearchQuery: (query: string) => void;
  setDiffViewMode: (mode: 'split' | 'unified') => void;
  
  // Selections
  selectCommit: (commit: GitCommit) => Promise<void>;
  selectFile: (file: GitFileStatus, staged?: boolean, commitHash?: string) => Promise<void>;
  
  // Git operations
  stageFile: (file: GitFileStatus) => Promise<void>;
  unstageFile: (file: GitFileStatus) => Promise<void>;
  stageAll: () => Promise<void>;
  unstageAll: () => Promise<void>;
  discardChanges: (file: GitFileStatus) => Promise<void>;
  createCommit: (message: string) => Promise<void>;
  
  // Branch & Remote
  checkoutBranch: (branchName: string) => Promise<void>;
  createBranch: (branchName: string, startPoint?: string) => Promise<void>;
  deleteBranch: (branchName: string, force?: boolean) => Promise<void>;
  mergeBranch: (branchName: string, noFastForward?: boolean, message?: string) => Promise<void>;
  fetch: () => Promise<void>;
  pull: () => Promise<void>;
  push: () => Promise<void>;

  // Branch Compare actions
  setCompareModalOpen: (open: boolean, baseBranch?: string, compareBranch?: string) => void;
  setCompareBranches: (baseBranch: string, compareBranch: string) => void;
  swapCompareBranches: () => void;
  loadBranchComparison: (base?: string, compare?: string) => Promise<void>;
  selectCompareFile: (file: GitBranchCompareFile, base?: string, compare?: string) => Promise<void>;

  // Git Flow
  initGitFlow: (config: Partial<GitFlowConfig>) => Promise<void>;
  startGitFlow: (type: GitFlowType, name: string) => Promise<void>;
  finishGitFlow: (type: GitFlowType, branchName: string, tagMessage?: string) => Promise<void>;

  // UI helpers
  setCommandPaletteOpen: (open: boolean) => void;
  setNewBranchModalOpen: (open: boolean) => void;
  setGitFlowModalOpen: (open: boolean) => void;
  setMergeModalOpen: (open: boolean, branchName?: string | null) => void;
  setCompareModalOpen: (open: boolean, baseBranch?: string, compareBranch?: string) => void;
  setCompareBranches: (baseBranch: string, compareBranch: string) => void;
  swapCompareBranches: () => void;
  loadBranchComparison: () => Promise<void>;
  selectCompareFile: (file: GitBranchCompareFile | null) => Promise<void>;
  setConsoleOpen: (open: boolean) => void;
  addLog: (log: GitCommandLog) => void;
  clearError: () => void;
}

export const useGitStore = create<GitState>((set, get) => ({
  repoPath: null,
  repoName: '',
  recentRepos: [],
  isLoading: false,
  isSyncing: false,
  error: null,

  activeView: 'graph',
  status: null,
  commits: [],
  branches: [],

  selectedCommit: null,
  selectedCommitFiles: [],
  selectedFile: null,
  fileDiff: null,
  diffViewMode: 'unified',

  isCommandPaletteOpen: false,
  isNewBranchModalOpen: false,
  isGitFlowModalOpen: false,
  isMergeModalOpen: false,
  targetMergeBranch: null,
  isCompareModalOpen: false,
  compareBaseBranch: '',
  compareSourceBranch: '',
  compareSummary: null,
  selectedCompareFile: null,
  compareFileDiff: null,
  isComparing: false,
  compareError: null,
  gitFlowConfig: null,
  isConsoleOpen: false,
  searchQuery: '',
  logs: [],

  // Branch Compare initial state
  isCompareModalOpen: false,
  compareBaseBranch: 'main',
  compareSourceBranch: 'develop',
  compareSummary: null,
  selectedCompareFile: null,
  compareFileDiff: null,
  isComparing: false,
  compareError: null,

  init: async () => {
    // Listen for Git command logs
    gitClient.onGitCommandLogged(log => {
      get().addLog(log);
    });

    try {
      const recents = await gitClient.getRecentRepositories();
      set({ recentRepos: recents });

      if (recents.length > 0) {
        await get().loadRepo(recents[0].path);
      } else {
        // Try fallback to current directory
        const defaultPath = 'C:\\Projects\\gitflow';
        const isValid = await gitClient.validateRepository(defaultPath).catch(() => false);
        if (isValid) {
          await get().loadRepo(defaultPath);
        }
      }
    } catch (err: any) {
      console.warn('Init error:', err);
    }
  },

  openRepoDialog: async () => {
    try {
      const path = await gitClient.openDirectoryDialog();
      if (path) {
        await get().loadRepo(path);
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to open repository' });
    }
  },

  loadRepo: async (repoPath: string) => {
    set({ isLoading: true, error: null });
    const name = repoPath.split(/[\\/]/).filter(Boolean).pop() || repoPath;

    try {
      const [status, commits, branches, recents, gitFlowConfig] = await Promise.all([
        gitClient.getStatus(repoPath).catch(() => null),
        gitClient.getCommits(repoPath, 150).catch(() => []),
        gitClient.getBranches(repoPath).catch(() => []),
        gitClient.getRecentRepositories().catch(() => []),
        gitClient.getGitFlowConfig(repoPath).catch(() => null)
      ]);

      const initialCommit = commits.length > 0 ? commits[0] : null;

      set({
        repoPath,
        repoName: name,
        status,
        commits,
        branches,
        recentRepos: recents,
        gitFlowConfig,
        selectedCommit: initialCommit,
        isLoading: false
      });

      if (initialCommit) {
        get().selectCommit(initialCommit);
      }
    } catch (err: any) {
      set({ isLoading: false, error: err.message || 'Failed to load repository data' });
    }
  },

  refreshAll: async () => {
    const { repoPath } = get();
    if (!repoPath) return;

    try {
      const [status, commits, branches, gitFlowConfig] = await Promise.all([
        gitClient.getStatus(repoPath),
        gitClient.getCommits(repoPath, 150),
        gitClient.getBranches(repoPath),
        gitClient.getGitFlowConfig(repoPath).catch(() => null)
      ]);

      set({ status, commits, branches, gitFlowConfig });
    } catch (err: any) {
      console.error('Failed to refresh:', err);
    }
  },

  refreshGitFlowConfig: async () => {
    const { repoPath } = get();
    if (!repoPath) return;
    try {
      const gitFlowConfig = await gitClient.getGitFlowConfig(repoPath);
      set({ gitFlowConfig });
    } catch (err: any) {
      console.error('Failed to get GitFlow config:', err);
    }
  },

  refreshStatus: async () => {
    const { repoPath } = get();
    if (!repoPath) return;
    try {
      const status = await gitClient.getStatus(repoPath);
      set({ status });
    } catch (err: any) {
      console.error('Failed to refresh status:', err);
    }
  },

  setActiveView: (activeView) => set({ activeView }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setDiffViewMode: (diffViewMode) => set({ diffViewMode }),

  selectCommit: async (commit) => {
    const { repoPath } = get();
    set({ selectedCommit: commit });
    if (!repoPath) return;

    try {
      const { files } = await gitClient.getCommitDetails(repoPath, commit.hash);
      set({ selectedCommitFiles: files });

      if (files.length > 0) {
        get().selectFile(files[0], false, commit.hash);
      } else {
        set({ selectedFile: null, fileDiff: null });
      }
    } catch (err: any) {
      console.error('Failed to load commit details:', err);
    }
  },

  selectFile: async (file, staged = false, commitHash) => {
    const { repoPath } = get();
    set({ selectedFile: file });
    if (!repoPath) return;

    try {
      const diff = await gitClient.getFileDiff(repoPath, file.path, staged, commitHash);
      set({ fileDiff: diff });
    } catch (err: any) {
      console.error('Failed to load diff:', err);
    }
  },

  stageFile: async (file) => {
    const { repoPath } = get();
    if (!repoPath) return;
    try {
      await gitClient.stageFile(repoPath, file.path);
      await get().refreshStatus();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  unstageFile: async (file) => {
    const { repoPath } = get();
    if (!repoPath) return;
    try {
      await gitClient.unstageFile(repoPath, file.path);
      await get().refreshStatus();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  stageAll: async () => {
    const { repoPath } = get();
    if (!repoPath) return;
    try {
      await gitClient.stageAll(repoPath);
      await get().refreshStatus();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  unstageAll: async () => {
    const { repoPath } = get();
    if (!repoPath) return;
    try {
      await gitClient.unstageAll(repoPath);
      await get().refreshStatus();
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  discardChanges: async (file) => {
    const { repoPath } = get();
    if (!repoPath) return;
    try {
      const isUntracked = file.status === 'untracked';
      await gitClient.discardFileChanges(repoPath, file.path, isUntracked);
      await get().refreshStatus();
      set({ selectedFile: null, fileDiff: null });
    } catch (err: any) {
      set({ error: err.message });
    }
  },

  createCommit: async (message) => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isLoading: true, error: null });
    try {
      await gitClient.createCommit(repoPath, message);
      await get().refreshAll();
      set({ isLoading: false, activeView: 'graph' });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },

  checkoutBranch: async (branchName) => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isLoading: true, error: null });
    try {
      await gitClient.checkoutBranch(repoPath, branchName);
      await get().refreshAll();
      set({ isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },

  createBranch: async (branchName, startPoint) => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isLoading: true, error: null });
    try {
      await gitClient.createBranch(repoPath, branchName, startPoint);
      await get().refreshAll();
      set({ isLoading: false, isNewBranchModalOpen: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },

  fetch: async () => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isSyncing: true, error: null });
    try {
      await gitClient.fetch(repoPath);
      await get().refreshAll();
      set({ isSyncing: false });
    } catch (err: any) {
      set({ isSyncing: false, error: err.message });
    }
  },

  pull: async () => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isSyncing: true, error: null });
    try {
      await gitClient.pull(repoPath);
      await get().refreshAll();
      set({ isSyncing: false });
    } catch (err: any) {
      set({ isSyncing: false, error: err.message });
    }
  },

  push: async () => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isSyncing: true, error: null });
    try {
      await gitClient.push(repoPath);
      await get().refreshAll();
      set({ isSyncing: false });
    } catch (err: any) {
      set({ isSyncing: false, error: err.message });
    }
  },

  deleteBranch: async (branchName, force = false) => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isLoading: true, error: null });
    try {
      await gitClient.deleteBranch(repoPath, branchName, force);
      await get().refreshAll();
      set({ isLoading: false });
    } catch (err: any) {
      set({ isLoading: false, error: err.message });
    }
  },

  mergeBranch: async (branchName, noFastForward = false, message?: string) => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isLoading: true, error: null });
    try {
      await gitClient.mergeBranch(repoPath, branchName, noFastForward, message);
      await get().refreshAll();
      set({ isLoading: false, isMergeModalOpen: false, targetMergeBranch: null });
    } catch (err: any) {
      await get().refreshAll().catch(() => {});
      set({ isLoading: false, error: err.message || 'Merge failed' });
      throw err;
    }
  },

  initGitFlow: async (config) => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isLoading: true, error: null });
    try {
      await gitClient.initGitFlow(repoPath, config);
      await get().refreshAll();
      set({ isLoading: false, isGitFlowModalOpen: false });
    } catch (err: any) {
      await get().refreshAll().catch(() => {});
      set({ isLoading: false, error: err.message || 'Failed to initialize Git Flow' });
      throw err;
    }
  },

  startGitFlow: async (type, name) => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isLoading: true, error: null });
    try {
      await gitClient.startGitFlow(repoPath, type, name);
      await get().refreshAll();
      set({ isLoading: false, isGitFlowModalOpen: false });
    } catch (err: any) {
      await get().refreshAll().catch(() => {});
      set({ isLoading: false, error: err.message || `Failed to start ${type}` });
      throw err;
    }
  },

  finishGitFlow: async (type, branchName, tagMessage) => {
    const { repoPath } = get();
    if (!repoPath) return;
    set({ isLoading: true, error: null });
    try {
      await gitClient.finishGitFlow(repoPath, type, branchName, tagMessage);
      await get().refreshAll();
      set({ isLoading: false, isGitFlowModalOpen: false });
    } catch (err: any) {
      await get().refreshAll().catch(() => {});
      set({ isLoading: false, error: err.message || `Failed to finish ${type} '${branchName}'` });
      throw err;
    }
  },

  setCommandPaletteOpen: (isCommandPaletteOpen) => set({ isCommandPaletteOpen }),
  setNewBranchModalOpen: (isNewBranchModalOpen) => set({ isNewBranchModalOpen }),
  setGitFlowModalOpen: (isGitFlowModalOpen) => set({ isGitFlowModalOpen }),
  setMergeModalOpen: (isMergeModalOpen, targetMergeBranch = null) => 
    set({ isMergeModalOpen, targetMergeBranch }),
  setCompareModalOpen: (open, baseBranch, compareBranch) => {
    const { branches, status } = get();
    const current = status?.currentBranch || (branches[0]?.name ?? 'main');
    const target = baseBranch || (branches.find(b => b.name === 'main' || b.name === 'master')?.name || current);
    const source = compareBranch || (branches.find(b => b.name !== target)?.name || target);

    set({
      isCompareModalOpen: open,
      compareBaseBranch: target,
      compareSourceBranch: source,
      compareSummary: null,
      selectedCompareFile: null,
      compareFileDiff: null,
      compareError: null
    });

    if (open) {
      get().loadBranchComparison();
    }
  },

  setCompareBranches: (baseBranch, compareBranch) => {
    set({ compareBaseBranch: baseBranch, compareSourceBranch: compareBranch });
    get().loadBranchComparison();
  },

  swapCompareBranches: () => {
    const { compareBaseBranch, compareSourceBranch } = get();
    set({
      compareBaseBranch: compareSourceBranch,
      compareSourceBranch: compareBaseBranch
    });
    get().loadBranchComparison();
  },

  loadBranchComparison: async () => {
    const { repoPath, compareBaseBranch, compareSourceBranch } = get();
    if (!repoPath || !compareBaseBranch || !compareSourceBranch) return;

    set({ isComparing: true, compareError: null });
    try {
      const summary = await gitClient.compareBranches(repoPath, compareBaseBranch, compareSourceBranch);
      set({
        compareSummary: summary,
        isComparing: false,
        selectedCompareFile: summary.files.length > 0 ? summary.files[0] : null
      });

      if (summary.files.length > 0) {
        await get().selectCompareFile(summary.files[0]);
      } else {
        set({ compareFileDiff: null });
      }
    } catch (err: any) {
      set({ isComparing: false, compareError: err.message });
    }
  },

  selectCompareFile: async (file) => {
    const { repoPath, compareBaseBranch, compareSourceBranch } = get();
    if (!file || !repoPath) {
      set({ selectedCompareFile: null, compareFileDiff: null });
      return;
    }
    set({ selectedCompareFile: file });
    try {
      const diff = await gitClient.getBranchFileDiff(repoPath, compareBaseBranch, compareSourceBranch, file.path);
      set({ compareFileDiff: diff });
    } catch {
      set({ compareFileDiff: null });
    }
  },

  setConsoleOpen: (isConsoleOpen) => set({ isConsoleOpen }),
  addLog: (log) => set((state) => ({ logs: [log, ...state.logs.slice(0, 99)] })),
  clearError: () => set({ error: null }),

  // Branch Compare actions
  setCompareModalOpen: (isCompareModalOpen, baseBranch, compareBranch) => {
    const { branches, status, compareBaseBranch, compareSourceBranch } = get();
    const current = status?.currentBranch || 'main';
    const local = branches.filter(b => !b.isRemote).map(b => b.name);
    
    const resolvedBase = baseBranch || compareBaseBranch || (local.includes('main') ? 'main' : local[0] || 'main');
    const resolvedCompare = compareBranch || (current !== resolvedBase ? current : compareSourceBranch || local.find(b => b !== resolvedBase) || current);

    set({ 
      isCompareModalOpen, 
      compareBaseBranch: resolvedBase, 
      compareSourceBranch: resolvedCompare,
      compareError: null 
    });

    if (isCompareModalOpen) {
      get().loadBranchComparison(resolvedBase, resolvedCompare);
    }
  },

  setCompareBranches: (compareBaseBranch, compareSourceBranch) => {
    set({ compareBaseBranch, compareSourceBranch });
    get().loadBranchComparison(compareBaseBranch, compareSourceBranch);
  },

  swapCompareBranches: () => {
    const { compareBaseBranch, compareSourceBranch } = get();
    set({ compareBaseBranch: compareSourceBranch, compareSourceBranch: compareBaseBranch });
    get().loadBranchComparison(compareSourceBranch, compareBaseBranch);
  },

  loadBranchComparison: async (base?: string, compare?: string) => {
    const { repoPath, compareBaseBranch, compareSourceBranch } = get();
    if (!repoPath) return;

    const targetBase = base || compareBaseBranch;
    const targetCompare = compare || compareSourceBranch;

    if (!targetBase || !targetCompare) return;

    set({ isComparing: true, compareError: null });
    try {
      const summary = await gitClient.compareBranches(repoPath, targetBase, targetCompare);
      set({ 
        compareSummary: summary, 
        isComparing: false,
        selectedCompareFile: summary.files[0] || null,
        compareFileDiff: null 
      });

      if (summary.files[0]) {
        get().selectCompareFile(summary.files[0], targetBase, targetCompare);
      }
    } catch (err: any) {
      set({ isComparing: false, compareError: err.message || 'Failed to compare branches' });
    }
  },

  selectCompareFile: async (file: GitBranchCompareFile, base?: string, compare?: string) => {
    const { repoPath, compareBaseBranch, compareSourceBranch } = get();
    if (!repoPath) return;

    const targetBase = base || compareBaseBranch;
    const targetCompare = compare || compareSourceBranch;

    set({ selectedCompareFile: file });
    try {
      const diff = await gitClient.getBranchFileDiff(repoPath, targetBase, targetCompare, file.path);
      set({ compareFileDiff: diff });
    } catch (err: any) {
      console.error('Failed to load branch file diff:', err);
    }
  }
}));
