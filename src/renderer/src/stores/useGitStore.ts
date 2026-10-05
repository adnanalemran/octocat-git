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

export interface ProjectTabState {
  id: string;
  repoPath: string;
  repoName: string;
  isNewTab?: boolean;
  activeView: 'graph' | 'changes';
  status: GitStatusSummary | null;
  commits: GitCommit[];
  branches: GitBranch[];
  selectedCommit: GitCommit | null;
  selectedCommitFiles: GitFileStatus[];
  selectedFile: GitFileStatus | null;
  fileDiff: GitFileDiff | null;
  diffViewMode: 'split' | 'unified';
  gitFlowConfig: GitFlowConfig | null;
  searchQuery: string;
  isLoading: boolean;
  isSyncing: boolean;
  error: string | null;
  compareBaseBranch?: string;
  compareSourceBranch?: string;
  compareSummary?: GitBranchDiffSummary | null;
  selectedCompareFile?: GitBranchCompareFile | null;
  compareFileDiff?: GitFileDiff | null;
}

interface GitState {
  // Tabs & Multi-project
  tabs: ProjectTabState[];
  activeTabId: string | null;

  // Active Repository State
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
  gitFlowConfig: GitFlowConfig | null;
  isConsoleOpen: boolean;
  isCommitDetailsOpen: boolean;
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

  // Tab management actions
  openNewTab: () => void;
  openProjectFromNewTab: (repoPath: string) => Promise<void>;
  openTab: (repoPath: string) => Promise<void>;
  closeTab: (tabId: string) => void;
  closeOtherTabs: (tabId: string) => void;
  closeTabsToTheRight: (tabId: string) => void;
  switchTab: (tabId: string) => Promise<void>;
  reorderTabs: (startIndex: number, endIndex: number) => void;
  nextTab: () => void;
  previousTab: () => void;
  switchToTabByIndex: (index: number) => void;

  // Repository actions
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
  setConsoleOpen: (open: boolean) => void;
  setCommitDetailsOpen: (open: boolean) => void;
  toggleCommitDetails: () => void;
  addLog: (log: GitCommandLog) => void;
  clearError: () => void;
}

const persistTabs = (tabs: ProjectTabState[], activeTabId: string | null) => {
  try {
    const data = tabs.filter(t => !t.isNewTab && t.repoPath).map(t => ({ id: t.id, repoPath: t.repoPath, repoName: t.repoName }));
    localStorage.setItem('octocat_open_tabs', JSON.stringify(data));
    const activeTab = tabs.find(t => t.id === activeTabId);
    if (activeTabId && activeTab && !activeTab.isNewTab) {
      localStorage.setItem('octocat_active_tab_id', activeTabId);
    } else {
      localStorage.removeItem('octocat_active_tab_id');
    }
  } catch {}
};

export const useGitStore = create<GitState>((set, get) => ({
  tabs: [],
  activeTabId: null,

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
  gitFlowConfig: null,
  isConsoleOpen: false,
  isCommitDetailsOpen: true,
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
      const recents = await gitClient.getRecentRepositories().catch(() => []);
      set({ recentRepos: recents });

      // Check saved tabs from localStorage
      let savedTabs: { id: string; repoPath: string; repoName: string }[] = [];
      let savedActiveId: string | null = null;
      try {
        const raw = localStorage.getItem('octocat_open_tabs');
        if (raw) savedTabs = JSON.parse(raw);
        savedActiveId = localStorage.getItem('octocat_active_tab_id');
      } catch {}

      if (savedTabs && savedTabs.length > 0) {
        // Validate saved repository paths
        const validTabs: { id: string; repoPath: string; repoName: string }[] = [];
        for (const t of savedTabs) {
          const isValid = await gitClient.validateRepository(t.repoPath).catch(() => false);
          if (isValid) {
            validTabs.push(t);
          }
        }

        if (validTabs.length > 0) {
          const activeTabCandidate = validTabs.find(t => t.id === savedActiveId) || validTabs[0];
          const initialTabs: ProjectTabState[] = validTabs.map(t => ({
            id: t.id,
            repoPath: t.repoPath,
            repoName: t.repoName,
            activeView: 'graph',
            status: null,
            commits: [],
            branches: [],
            selectedCommit: null,
            selectedCommitFiles: [],
            selectedFile: null,
            fileDiff: null,
            diffViewMode: 'unified',
            gitFlowConfig: null,
            searchQuery: '',
            isLoading: t.id === activeTabCandidate.id,
            isSyncing: false,
            error: null
          }));

          set({
            tabs: initialTabs,
            activeTabId: activeTabCandidate.id,
            repoPath: activeTabCandidate.repoPath,
            repoName: activeTabCandidate.repoName
          });

          await get().loadRepo(activeTabCandidate.repoPath);
          return;
        }
      }

      // Fallback: If no saved tabs, load first recent repo or default
      if (recents.length > 0) {
        await get().loadRepo(recents[0].path);
      } else {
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
        const { tabs, activeTabId } = get();
        const current = tabs.find(t => t.id === activeTabId);
        if (current?.isNewTab) {
          await get().openProjectFromNewTab(path);
        } else {
          await get().openTab(path);
        }
      }
    } catch (err: any) {
      set({ error: err.message || 'Failed to open repository' });
    }
  },

  openNewTab: () => {
    const { tabs, activeTabId } = get();
    // If active tab is already an empty New Tab, just keep it active
    const activeTab = tabs.find(t => t.id === activeTabId);
    if (activeTab?.isNewTab) return;

    // Snapshot current active tab state
    let updatedTabs = tabs;
    if (activeTabId) {
      const currentActive = get();
      updatedTabs = tabs.map(t => {
        if (t.id === activeTabId) {
          return {
            ...t,
            activeView: currentActive.activeView,
            status: currentActive.status,
            commits: currentActive.commits,
            branches: currentActive.branches,
            selectedCommit: currentActive.selectedCommit,
            selectedCommitFiles: currentActive.selectedCommitFiles,
            selectedFile: currentActive.selectedFile,
            fileDiff: currentActive.fileDiff,
            diffViewMode: currentActive.diffViewMode,
            gitFlowConfig: currentActive.gitFlowConfig,
            searchQuery: currentActive.searchQuery,
          };
        }
        return t;
      });
    }

    const newTabId = 'new-tab-' + Date.now();
    const newTabEntry: ProjectTabState = {
      id: newTabId,
      repoPath: '',
      repoName: 'New Tab',
      isNewTab: true,
      activeView: 'graph',
      status: null,
      commits: [],
      branches: [],
      selectedCommit: null,
      selectedCommitFiles: [],
      selectedFile: null,
      fileDiff: null,
      diffViewMode: 'unified',
      gitFlowConfig: null,
      searchQuery: '',
      isLoading: false,
      isSyncing: false,
      error: null
    };

    set({
      tabs: [...updatedTabs, newTabEntry],
      activeTabId: newTabId,
      repoPath: null,
      repoName: 'New Tab',
      status: null,
      commits: [],
      branches: [],
      selectedCommit: null,
      selectedCommitFiles: [],
      selectedFile: null,
      fileDiff: null,
      gitFlowConfig: null,
      error: null
    });
  },

  openProjectFromNewTab: async (repoPath: string) => {
    const normalizedPath = repoPath.trim();
    const { tabs, activeTabId } = get();

    // Check if this project is already open in another tab
    const existing = tabs.find(
      t => !t.isNewTab && t.repoPath.toLowerCase() === normalizedPath.toLowerCase()
    );

    if (existing) {
      // If current tab is an empty New Tab, close it
      const current = tabs.find(t => t.id === activeTabId);
      if (current?.isNewTab) {
        set({ tabs: tabs.filter(t => t.id !== activeTabId) });
      }
      // Switch directly to the already-open tab!
      await get().switchTab(existing.id);
    } else {
      // Replace active New Tab with the newly selected repository
      const current = tabs.find(t => t.id === activeTabId);
      if (current?.isNewTab) {
        set({ tabs: tabs.filter(t => t.id !== activeTabId) });
      }
      await get().loadRepo(normalizedPath);
    }
  },

  openTab: async (repoPath: string) => {
    const normalizedPath = repoPath.trim();
    const existing = get().tabs.find(
      t => !t.isNewTab && t.repoPath.toLowerCase() === normalizedPath.toLowerCase()
    );

    if (existing) {
      await get().switchTab(existing.id);
    } else {
      await get().loadRepo(normalizedPath);
    }
  },

  closeTab: (tabId: string) => {
    const { tabs, activeTabId } = get();
    const tabIndex = tabs.findIndex(t => t.id === tabId);
    if (tabIndex === -1) return;

    const remainingTabs = tabs.filter(t => t.id !== tabId);

    if (activeTabId === tabId) {
      if (remainingTabs.length > 0) {
        const nextIndex = Math.min(tabIndex, remainingTabs.length - 1);
        const nextTab = remainingTabs[nextIndex];
        set({ tabs: remainingTabs });
        persistTabs(remainingTabs, nextTab.id);
        get().switchTab(nextTab.id);
      } else {
        // Closed last tab: return to clean empty state
        set({
          tabs: [],
          activeTabId: null,
          repoPath: null,
          repoName: '',
          status: null,
          commits: [],
          branches: [],
          selectedCommit: null,
          selectedCommitFiles: [],
          selectedFile: null,
          fileDiff: null,
          gitFlowConfig: null,
          error: null
        });
        persistTabs([], null);
      }
    } else {
      set({ tabs: remainingTabs });
      persistTabs(remainingTabs, activeTabId);
    }
  },

  closeOtherTabs: (tabId: string) => {
    const { tabs } = get();
    const keepTab = tabs.find(t => t.id === tabId);
    if (!keepTab) return;

    set({ tabs: [keepTab] });
    persistTabs([keepTab], keepTab.id);
    get().switchTab(tabId);
  },

  closeTabsToTheRight: (tabId: string) => {
    const { tabs, activeTabId } = get();
    const index = tabs.findIndex(t => t.id === tabId);
    if (index === -1) return;

    const remainingTabs = tabs.slice(0, index + 1);
    const activeRemains = remainingTabs.some(t => t.id === activeTabId);
    const newActiveId = activeRemains ? activeTabId! : tabId;

    set({ tabs: remainingTabs });
    persistTabs(remainingTabs, newActiveId);

    if (!activeRemains) {
      get().switchTab(tabId);
    }
  },

  switchTab: async (tabId: string) => {
    const { tabs, activeTabId } = get();
    if (activeTabId === tabId) return;

    // 1. Snapshot current active tab state
    const currentActive = get();
    const updatedTabs = tabs.map(tab => {
      if (tab.id === activeTabId) {
        return {
          ...tab,
          activeView: currentActive.activeView,
          status: currentActive.status,
          commits: currentActive.commits,
          branches: currentActive.branches,
          selectedCommit: currentActive.selectedCommit,
          selectedCommitFiles: currentActive.selectedCommitFiles,
          selectedFile: currentActive.selectedFile,
          fileDiff: currentActive.fileDiff,
          diffViewMode: currentActive.diffViewMode,
          gitFlowConfig: currentActive.gitFlowConfig,
          searchQuery: currentActive.searchQuery,
          compareBaseBranch: currentActive.compareBaseBranch,
          compareSourceBranch: currentActive.compareSourceBranch,
          compareSummary: currentActive.compareSummary,
          selectedCompareFile: currentActive.selectedCompareFile,
          compareFileDiff: currentActive.compareFileDiff
        };
      }
      return tab;
    });

    // 2. Locate target tab
    const targetTab = updatedTabs.find(t => t.id === tabId);
    if (!targetTab) return;

    if (targetTab.isNewTab) {
      set({
        tabs: updatedTabs,
        activeTabId: tabId,
        repoPath: null,
        repoName: 'New Tab',
        status: null,
        commits: [],
        branches: [],
        selectedCommit: null,
        selectedCommitFiles: [],
        selectedFile: null,
        fileDiff: null,
        gitFlowConfig: null,
        error: null
      });
      persistTabs(updatedTabs, tabId);
      return;
    }

    // 3. Switch active state
    set({
      tabs: updatedTabs,
      activeTabId: tabId,
      repoPath: targetTab.repoPath,
      repoName: targetTab.repoName,
      activeView: targetTab.activeView || 'graph',
      status: targetTab.status,
      commits: targetTab.commits || [],
      branches: targetTab.branches || [],
      selectedCommit: targetTab.selectedCommit || null,
      selectedCommitFiles: targetTab.selectedCommitFiles || [],
      selectedFile: targetTab.selectedFile || null,
      fileDiff: targetTab.fileDiff || null,
      diffViewMode: targetTab.diffViewMode || 'unified',
      gitFlowConfig: targetTab.gitFlowConfig || null,
      searchQuery: targetTab.searchQuery || '',
      compareBaseBranch: targetTab.compareBaseBranch || 'main',
      compareSourceBranch: targetTab.compareSourceBranch || 'develop',
      compareSummary: targetTab.compareSummary || null,
      selectedCompareFile: targetTab.selectedCompareFile || null,
      compareFileDiff: targetTab.compareFileDiff || null,
      error: null
    });

    persistTabs(updatedTabs, tabId);

    // 4. If target tab has no commits loaded yet, perform full refresh
    if (!targetTab.commits || targetTab.commits.length === 0) {
      await get().refreshAll();
    } else {
      get().refreshStatus().catch(() => {});
    }
  },

  reorderTabs: (startIndex: number, endIndex: number) => {
    const { tabs, activeTabId } = get();
    if (
      startIndex === endIndex || 
      startIndex < 0 || 
      endIndex < 0 || 
      startIndex >= tabs.length || 
      endIndex >= tabs.length
    ) {
      return;
    }

    const reordered = [...tabs];
    const [removed] = reordered.splice(startIndex, 1);
    reordered.splice(endIndex, 0, removed);

    set({ tabs: reordered });
    persistTabs(reordered, activeTabId);
  },

  nextTab: () => {
    const { tabs, activeTabId } = get();
    if (tabs.length <= 1) return;
    const currentIndex = tabs.findIndex(t => t.id === activeTabId);
    const nextIndex = (currentIndex + 1) % tabs.length;
    get().switchTab(tabs[nextIndex].id);
  },

  previousTab: () => {
    const { tabs, activeTabId } = get();
    if (tabs.length <= 1) return;
    const currentIndex = tabs.findIndex(t => t.id === activeTabId);
    const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
    get().switchTab(tabs[prevIndex].id);
  },

  switchToTabByIndex: (index: number) => {
    const { tabs } = get();
    if (index >= 0 && index < tabs.length) {
      get().switchTab(tabs[index].id);
    }
  },

  loadRepo: async (repoPath: string) => {
    const normalizedPath = repoPath.trim();
    const name = normalizedPath.split(/[\\/]/).filter(Boolean).pop() || normalizedPath;
    const tabId = normalizedPath.toLowerCase();

    const { tabs, activeTabId } = get();

    // Snapshot previous active tab before loading
    let currentTabs = tabs;
    if (activeTabId && activeTabId !== tabId) {
      currentTabs = tabs.map(t => {
        if (t.id === activeTabId) {
          return {
            ...t,
            activeView: get().activeView,
            status: get().status,
            commits: get().commits,
            branches: get().branches,
            selectedCommit: get().selectedCommit,
            selectedCommitFiles: get().selectedCommitFiles,
            selectedFile: get().selectedFile,
            fileDiff: get().fileDiff,
            diffViewMode: get().diffViewMode,
            gitFlowConfig: get().gitFlowConfig,
            searchQuery: get().searchQuery,
            compareBaseBranch: get().compareBaseBranch,
            compareSourceBranch: get().compareSourceBranch,
            compareSummary: get().compareSummary,
            selectedCompareFile: get().selectedCompareFile,
            compareFileDiff: get().compareFileDiff
          };
        }
        return t;
      });
    }

    const existingIndex = currentTabs.findIndex(
      t => t.id === tabId || t.repoPath.toLowerCase() === normalizedPath.toLowerCase()
    );

    const targetTabId = existingIndex >= 0 ? currentTabs[existingIndex].id : tabId;

    let initialTabs: ProjectTabState[];
    if (existingIndex >= 0) {
      initialTabs = currentTabs.map((t, idx) => 
        idx === existingIndex ? { ...t, isLoading: true, error: null } : t
      );
    } else {
      initialTabs = [
        ...currentTabs,
        {
          id: tabId,
          repoPath: normalizedPath,
          repoName: name,
          activeView: 'graph',
          status: null,
          commits: [],
          branches: [],
          selectedCommit: null,
          selectedCommitFiles: [],
          selectedFile: null,
          fileDiff: null,
          diffViewMode: 'unified',
          gitFlowConfig: null,
          searchQuery: '',
          isLoading: true,
          isSyncing: false,
          error: null,
          compareBaseBranch: 'main',
          compareSourceBranch: 'develop',
          compareSummary: null,
          selectedCompareFile: null,
          compareFileDiff: null
        }
      ];
    }

    set({
      tabs: initialTabs,
      activeTabId: targetTabId,
      repoPath: normalizedPath,
      repoName: name,
      isLoading: true,
      error: null
    });

    try {
      const [status, commits, branches, recents, gitFlowConfig] = await Promise.all([
        gitClient.getStatus(normalizedPath).catch(() => null),
        gitClient.getCommits(normalizedPath, 150).catch(() => []),
        gitClient.getBranches(normalizedPath).catch(() => []),
        gitClient.getRecentRepositories().catch(() => []),
        gitClient.getGitFlowConfig(normalizedPath).catch(() => null)
      ]);

      const initialCommit = commits.length > 0 ? commits[0] : null;

      const finalTabs = get().tabs.map(t => {
        if (t.id === targetTabId) {
          return {
            ...t,
            repoName: name,
            status,
            commits,
            branches,
            gitFlowConfig,
            selectedCommit: initialCommit,
            isLoading: false,
            error: null
          };
        }
        return t;
      });

      set({
        tabs: finalTabs,
        status,
        commits,
        branches,
        recentRepos: recents,
        gitFlowConfig,
        selectedCommit: initialCommit,
        isLoading: false
      });

      persistTabs(finalTabs, targetTabId);

      if (initialCommit) {
        get().selectCommit(initialCommit);
      }
    } catch (err: any) {
      set({ 
        isLoading: false, 
        error: err.message || 'Failed to load repository data',
        tabs: get().tabs.map(t => t.id === targetTabId ? { ...t, isLoading: false, error: err.message } : t)
      });
    }
  },

  refreshAll: async () => {
    const { repoPath, activeTabId } = get();
    if (!repoPath) return;

    try {
      const [status, commits, branches, gitFlowConfig] = await Promise.all([
        gitClient.getStatus(repoPath),
        gitClient.getCommits(repoPath, 150),
        gitClient.getBranches(repoPath),
        gitClient.getGitFlowConfig(repoPath).catch(() => null)
      ]);

      set(state => ({
        status,
        commits,
        branches,
        gitFlowConfig,
        tabs: state.tabs.map(t => 
          t.id === activeTabId 
            ? { ...t, status, commits, branches, gitFlowConfig } 
            : t
        )
      }));
    } catch (err: any) {
      console.error('Failed to refresh:', err);
    }
  },

  refreshGitFlowConfig: async () => {
    const { repoPath, activeTabId } = get();
    if (!repoPath) return;
    try {
      const gitFlowConfig = await gitClient.getGitFlowConfig(repoPath);
      set(state => ({
        gitFlowConfig,
        tabs: state.tabs.map(t => t.id === activeTabId ? { ...t, gitFlowConfig } : t)
      }));
    } catch (err: any) {
      console.error('Failed to get GitFlow config:', err);
    }
  },

  refreshStatus: async () => {
    const { repoPath, activeTabId } = get();
    if (!repoPath) return;
    try {
      const status = await gitClient.getStatus(repoPath);
      set(state => ({
        status,
        tabs: state.tabs.map(t => t.id === activeTabId ? { ...t, status } : t)
      }));
    } catch (err: any) {
      console.error('Failed to refresh status:', err);
    }
  },

  setActiveView: (activeView) => {
    set(state => ({
      activeView,
      tabs: state.tabs.map(t => t.id === state.activeTabId ? { ...t, activeView } : t)
    }));
  },

  setSearchQuery: (searchQuery) => {
    set(state => ({
      searchQuery,
      tabs: state.tabs.map(t => t.id === state.activeTabId ? { ...t, searchQuery } : t)
    }));
  },

  setDiffViewMode: (diffViewMode) => {
    set(state => ({
      diffViewMode,
      tabs: state.tabs.map(t => t.id === state.activeTabId ? { ...t, diffViewMode } : t)
    }));
  },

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

  setConsoleOpen: (isConsoleOpen) => set({ isConsoleOpen }),
  setCommitDetailsOpen: (isCommitDetailsOpen) => set({ isCommitDetailsOpen }),
  toggleCommitDetails: () => set((state) => ({ isCommitDetailsOpen: !state.isCommitDetailsOpen })),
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
