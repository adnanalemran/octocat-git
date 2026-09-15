import React, { useState, useRef, useEffect } from 'react';
import { 
  GitBranch, 
  FolderGit2, 
  ArrowDownToLine, 
  ArrowUpToLine, 
  RotateCw, 
  Plus, 
  Terminal, 
  Code, 
  Minus, 
  Square, 
  X, 
  ChevronDown, 
  Check, 
  Search,
  Command,
  GitFork,
  GitMerge,
  GitCompare
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { gitClient, isElectron } from '../../lib/gitClient';

export const TitleBar: React.FC = () => {
  const {
    repoName,
    repoPath,
    recentRepos,
    status,
    activeView,
    isSyncing,
    setActiveView,
    openRepoDialog,
    loadRepo,
    fetch,
    pull,
    push,
    refreshAll,
    setNewBranchModalOpen,
    setGitFlowModalOpen,
    setMergeModalOpen,
    setCompareModalOpen,
    setCommandPaletteOpen,
    isConsoleOpen,
    setConsoleOpen
  } = useGitStore();

  const [isRepoDropdownOpen, setIsRepoDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsRepoDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalChanges = status 
    ? status.stagedFiles.length + status.unstagedFiles.length + status.untrackedFiles.length 
    : 0;

  return (
    <header className="h-11 bg-panel border-b border-border flex items-center justify-between px-3 app-drag-region select-none relative z-50">
      {/* Left: Logo & Repository Switcher */}
      <div className="flex items-center space-x-3 app-no-drag">
        {/* Brand Icon */}
        <div className="flex items-center space-x-2 mr-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center shadow-glow-sm">
            <span className="font-bold text-xs tracking-tighter text-white">GF</span>
          </div>
          <span className="font-semibold text-sm tracking-tight text-zinc-100 hidden sm:inline">GitFlow</span>
        </div>

        {/* Active Repo Dropdown */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsRepoDropdownOpen(!isRepoDropdownOpen)}
            className="flex items-center space-x-2 px-2.5 py-1 rounded-md bg-zinc-800/80 hover:bg-zinc-800 border border-border text-xs font-medium text-zinc-200 transition-colors"
          >
            <FolderGit2 className="w-3.5 h-3.5 text-indigo-400" />
            <span className="max-w-[130px] truncate">{repoName || 'No Repository'}</span>
            {status?.currentBranch && (
              <span className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-zinc-900 text-zinc-400 text-[11px]">
                <GitBranch className="w-3 h-3 text-indigo-400" />
                <span className="max-w-[90px] truncate">{status.currentBranch}</span>
              </span>
            )}
            <ChevronDown className="w-3 h-3 text-zinc-400 ml-1" />
          </button>

          {/* Repo Dropdown Menu */}
          {isRepoDropdownOpen && (
            <div className="absolute left-0 mt-1.5 w-72 rounded-lg bg-zinc-900/95 border border-border shadow-2xl backdrop-blur-xl py-1 z-50 animate-in fade-in-50 zoom-in-95">
              <div className="px-3 py-1.5 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
                Recent Repositories
              </div>
              <div className="max-h-60 overflow-y-auto">
                {recentRepos.map((repo) => (
                  <button
                    key={repo.path}
                    onClick={() => {
                      loadRepo(repo.path);
                      setIsRepoDropdownOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:bg-zinc-800/70 transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-medium text-zinc-200 truncate">{repo.name}</div>
                      <div className="text-[10px] text-zinc-500 truncate">{repo.path}</div>
                    </div>
                    {repo.path === repoPath && (
                      <Check className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                    )}
                  </button>
                ))}
              </div>
              <div className="border-t border-border mt-1 pt-1 px-1">
                <button
                  onClick={() => {
                    setIsRepoDropdownOpen(false);
                    openRepoDialog();
                  }}
                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded text-xs text-indigo-400 hover:bg-indigo-950/40 hover:text-indigo-300 font-medium transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Open Local Repository...</span>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* View Switcher (Graph vs Changes) */}
        <div className="flex items-center p-0.5 rounded-lg bg-zinc-900 border border-border">
          <button
            onClick={() => setActiveView('graph')}
            className={`px-2.5 py-0.5 rounded-md text-xs font-medium transition-all ${
              activeView === 'graph'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            History Graph
          </button>
          <button
            onClick={() => setActiveView('changes')}
            className={`flex items-center space-x-1 px-2.5 py-0.5 rounded-md text-xs font-medium transition-all ${
              activeView === 'changes'
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <span>Working Changes</span>
            {totalChanges > 0 && (
              <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                activeView === 'changes' ? 'bg-indigo-900/80 text-white' : 'bg-amber-500/20 text-amber-300'
              }`}>
                {totalChanges}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Center: Remote Sync & Workflow Action Buttons */}
      <div className="flex items-center space-x-2 app-no-drag">
        {/* Quick Remote Sync Toolbar */}
        <div className="flex items-center space-x-1">
          <button
            onClick={() => fetch()}
            disabled={isSyncing}
            title="Fetch from all remotes"
            className="p-1.5 rounded hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-indigo-400' : ''}`} />
          </button>

          <button
            onClick={() => pull()}
            disabled={isSyncing}
            title={`Pull changes ${status?.behind ? `(${status.behind} behind)` : ''}`}
            className="flex items-center space-x-1 px-2 py-1 rounded hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors disabled:opacity-50 text-xs"
          >
            <ArrowDownToLine className="w-3.5 h-3.5 text-sky-400" />
            <span className="hidden lg:inline">Pull</span>
            {Boolean(status?.behind) && (
              <span className="px-1 rounded bg-sky-950 text-sky-300 text-[10px] font-bold border border-sky-800">
                {status?.behind}
              </span>
            )}
          </button>

          <button
            onClick={() => push()}
            disabled={isSyncing}
            title={`Push commits ${status?.ahead ? `(${status.ahead} ahead)` : ''}`}
            className="flex items-center space-x-1 px-2 py-1 rounded hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors disabled:opacity-50 text-xs"
          >
            <ArrowUpToLine className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden lg:inline">Push</span>
            {Boolean(status?.ahead) && (
              <span className="px-1 rounded bg-emerald-950 text-emerald-300 text-[10px] font-bold border border-emerald-800">
                {status?.ahead}
              </span>
            )}
          </button>

          <button
            onClick={() => setNewBranchModalOpen(true)}
            title="Create new branch"
            className="p-1.5 rounded hover:bg-zinc-800 text-zinc-300 hover:text-white transition-colors"
          >
            <Plus className="w-3.5 h-3.5 text-indigo-400" />
          </button>
        </div>

        {/* Workflow Action Buttons: Merge, Compare, Git Flow */}
        <div className="flex items-center space-x-1.5 pl-2 border-l border-border">
          <button
            onClick={() => setMergeModalOpen(true)}
            title="Merge branches"
            className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-zinc-800/80 hover:bg-zinc-800 border border-border text-zinc-200 hover:text-white transition-colors text-xs font-medium"
          >
            <GitMerge className="w-3.5 h-3.5 text-indigo-400" />
            <span>Merge</span>
          </button>

          <button
            onClick={() => setCompareModalOpen(true)}
            title="Compare branches & inspect diffs"
            className="flex items-center space-x-1 px-2.5 py-1 rounded-md bg-zinc-800/80 hover:bg-zinc-800 border border-border text-zinc-200 hover:text-white transition-colors text-xs font-medium"
          >
            <GitCompare className="w-3.5 h-3.5 text-indigo-400" />
            <span>Compare</span>
          </button>

          <button
            onClick={() => setGitFlowModalOpen(true)}
            title="Git Flow Workflow Actions"
            className="flex items-center space-x-1.5 px-3 py-1 rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-all text-xs shadow-glow-sm"
          >
            <GitFork className="w-3.5 h-3.5 text-indigo-200" />
            <span>Git Flow</span>
          </button>
        </div>
      </div>

      {/* Right: External Launchers, Console Toggle & Window Controls */}
      <div className="flex items-center space-x-1 app-no-drag">
        {repoPath && (
          <>
            <button
              onClick={() => gitClient.openInVSCode(repoPath)}
              title="Open repository in VS Code"
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => gitClient.openInTerminal(repoPath)}
              title="Open PowerShell in repository"
              className="p-1.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            >
              <Terminal className="w-3.5 h-3.5" />
            </button>
          </>
        )}

        {/* Git Command Console Drawer Toggle */}
        <button
          onClick={() => setConsoleOpen(!isConsoleOpen)}
          title="Toggle Git CLI Output Console"
          className={`p-1.5 rounded transition-colors text-xs font-mono flex items-center space-x-1 ${
            isConsoleOpen ? 'bg-indigo-900/60 text-indigo-300' : 'hover:bg-zinc-800 text-zinc-400 hover:text-white'
          }`}
        >
          <span className="text-[11px] font-bold">&gt;_</span>
        </button>

        {/* Native Window Controls */}
        {isElectron && (
          <div className="flex items-center pl-2 ml-1 border-l border-border">
            <button
              onClick={() => gitClient.minimizeWindow()}
              className="w-7 h-7 flex items-center justify-center hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors rounded"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              onClick={() => gitClient.maximizeWindow()}
              className="w-7 h-7 flex items-center justify-center hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors rounded"
            >
              <Square className="w-2.5 h-2.5" />
            </button>
            <button
              onClick={() => gitClient.closeWindow()}
              className="w-7 h-7 flex items-center justify-center hover:bg-rose-600 text-zinc-400 hover:text-white transition-colors rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};
