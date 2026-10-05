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
  ChevronDown, 
  Check, 
  Search,
  GitFork,
  GitMerge,
  GitCompare
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { gitClient } from '../../lib/gitClient';
import { TabBar } from './TabBar';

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
    openTab,
    fetch,
    pull,
    push,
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
    ? (status.stagedFiles?.length || 0) + (status.unstagedFiles?.length || 0) + (status.untrackedFiles?.length || 0)
    : 0;

  return (
    <div className="flex flex-col select-none relative z-50">
      {/* Top Chrome Tab Bar */}
      <TabBar />

      {/* Second Row: Project Navigation & Action Toolbar */}
      {repoPath && (
        <header className="h-10 bg-white border-b border-zinc-200 flex items-center justify-between px-3 text-xs select-none shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          {/* Left: Active Repo Dropdown & View Switcher */}
          <div className="flex items-center space-x-2.5">
            {/* Active Repo Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setIsRepoDropdownOpen(!isRepoDropdownOpen)}
                className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-xs font-medium text-zinc-800 transition-colors"
                title="Switch active repository"
              >
                <FolderGit2 className="w-3.5 h-3.5 text-zinc-600" />
                <span className="max-w-[120px] truncate">{repoName || 'No Repository'}</span>
                {status?.currentBranch && (
                  <span className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-zinc-200/80 text-zinc-700 text-[11px]">
                    <GitBranch className="w-3 h-3 text-zinc-600" />
                    <span className="max-w-[85px] truncate font-mono">{status.currentBranch}</span>
                  </span>
                )}
                <ChevronDown className="w-3 h-3 text-zinc-400 ml-0.5" />
              </button>

              {/* Repo Dropdown Menu */}
              {isRepoDropdownOpen && (
                <div className="absolute left-0 mt-1.5 w-72 rounded-lg bg-white border border-zinc-200 shadow-xl py-1 z-50 animate-in fade-in-50 zoom-in-95">
                  <div className="px-3 py-1.5 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Recent Repositories
                  </div>
                  <div className="max-h-60 overflow-y-auto">
                    {recentRepos.map((repo) => (
                      <button
                        key={repo.path}
                        onClick={() => {
                          openTab(repo.path);
                          setIsRepoDropdownOpen(false);
                        }}
                        className="w-full flex items-center justify-between px-3 py-2 text-xs text-left hover:bg-zinc-50 transition-colors"
                      >
                        <div className="min-w-0 pr-2">
                          <div className="font-medium text-zinc-900 truncate">{repo.name}</div>
                          <div className="text-[10px] text-zinc-400 truncate">{repo.path}</div>
                        </div>
                        {repo.path === repoPath && (
                          <Check className="w-3.5 h-3.5 text-zinc-900 flex-shrink-0" />
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="border-t border-zinc-100 mt-1 pt-1 px-1">
                    <button
                      onClick={() => {
                        setIsRepoDropdownOpen(false);
                        openRepoDialog();
                      }}
                      className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded text-xs text-zinc-700 hover:bg-zinc-100 font-medium transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5 text-zinc-600" />
                      <span>Open Local Repository...</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* View Switcher (History Graph vs Working Changes) */}
            <div className="flex items-center p-0.5 rounded bg-zinc-100 border border-zinc-200">
              <button
                onClick={() => setActiveView('graph')}
                className={`px-2.5 py-0.5 rounded text-xs font-medium transition-all ${
                  activeView === 'graph'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                History Graph
              </button>
              <button
                onClick={() => setActiveView('changes')}
                className={`flex items-center space-x-1 px-2.5 py-0.5 rounded text-xs font-medium transition-all ${
                  activeView === 'changes'
                    ? 'bg-white text-zinc-900 shadow-sm'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <span>Working Changes</span>
                {totalChanges > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                    {totalChanges}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Center: Command Palette Trigger & Git Action Buttons */}
          <div className="flex items-center space-x-2">
            {/* Command Palette Trigger */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              title="Search commands (Ctrl+K)"
              className="flex items-center space-x-2 px-2.5 py-1 rounded bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 text-xs text-zinc-600 transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-zinc-400" />
              <kbd className="text-[10px] px-1.5 py-0.2 rounded bg-white text-zinc-500 border border-zinc-200 font-mono">
                Ctrl+K
              </kbd>
            </button>

            {/* Quick Remote Sync Toolbar */}
            <div className="flex items-center space-x-1 pl-2 border-l border-zinc-200">
              <button
                onClick={() => fetch()}
                disabled={isSyncing}
                title="Fetch from all remotes"
                className="p-1 rounded hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 transition-colors disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-zinc-900' : ''}`} />
              </button>

              <button
                onClick={() => pull()}
                disabled={isSyncing}
                title={`Pull changes ${status?.behind ? `(${status.behind} behind)` : ''}`}
                className="flex items-center space-x-1 px-2 py-1 rounded hover:bg-zinc-100 text-zinc-700 hover:text-zinc-900 transition-colors disabled:opacity-50 text-xs"
              >
                <ArrowDownToLine className="w-3.5 h-3.5 text-blue-600" />
                <span className="hidden lg:inline">Pull</span>
                {Boolean(status?.behind) && (
                  <span className="px-1 rounded bg-blue-50 text-blue-700 text-[10px] font-bold border border-blue-200">
                    {status?.behind}
                  </span>
                )}
              </button>

              <button
                onClick={() => push()}
                disabled={isSyncing}
                title={`Push commits ${status?.ahead ? `(${status.ahead} ahead)` : ''}`}
                className="flex items-center space-x-1 px-2 py-1 rounded hover:bg-zinc-100 text-zinc-700 hover:text-zinc-900 transition-colors disabled:opacity-50 text-xs"
              >
                <ArrowUpToLine className="w-3.5 h-3.5 text-emerald-600" />
                <span className="hidden lg:inline">Push</span>
                {Boolean(status?.ahead) && (
                  <span className="px-1 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                    {status?.ahead}
                  </span>
                )}
              </button>

              <button
                onClick={() => setNewBranchModalOpen(true)}
                title="Create new branch"
                className="p-1 rounded hover:bg-zinc-100 text-zinc-600 hover:text-zinc-900 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-zinc-600" />
              </button>

              <button
                onClick={() => setMergeModalOpen(true)}
                title="Merge branches"
                className="flex items-center space-x-1 px-2 py-1 rounded hover:bg-zinc-100 text-zinc-700 hover:text-zinc-900 transition-colors text-xs"
              >
                <GitMerge className="w-3.5 h-3.5 text-zinc-600" />
                <span className="hidden xl:inline">Merge</span>
              </button>

              <button
                onClick={() => setCompareModalOpen(true)}
                title="Compare branches & inspect diff"
                className="flex items-center space-x-1 px-2 py-1 rounded hover:bg-zinc-100 text-zinc-700 hover:text-zinc-900 transition-colors text-xs"
              >
                <GitCompare className="w-3.5 h-3.5 text-purple-600" />
                <span className="hidden xl:inline">Compare</span>
              </button>

              {/* Git Flow Trigger */}
              <button
                onClick={() => setGitFlowModalOpen(true)}
                title="Git Flow Workflow Actions"
                className="flex items-center space-x-1.5 px-2.5 py-1 rounded bg-zinc-900 hover:bg-zinc-800 text-white font-medium transition-colors text-xs ml-1"
              >
                <GitFork className="w-3.5 h-3.5 text-zinc-200" />
                <span>Git Flow</span>
              </button>
            </div>
          </div>

          {/* Right: External Launchers & Console Toggle */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => gitClient.openInVSCode(repoPath)}
              title="Open repository in VS Code"
              className="p-1.5 rounded hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => gitClient.openInTerminal(repoPath)}
              title="Open PowerShell in repository"
              className="p-1.5 rounded hover:bg-zinc-100 text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <Terminal className="w-3.5 h-3.5" />
            </button>

            {/* Git Command Console Drawer Toggle */}
            <button
              onClick={() => setConsoleOpen(!isConsoleOpen)}
              title="Toggle Git CLI Output Console"
              className={`p-1.5 rounded transition-colors text-xs font-mono flex items-center space-x-1 ${
                isConsoleOpen ? 'bg-zinc-200 text-zinc-900' : 'hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800'
              }`}
            >
              <span className="text-[11px] font-bold">&gt;_</span>
            </button>
          </div>
        </header>
      )}
    </div>
  );
};
