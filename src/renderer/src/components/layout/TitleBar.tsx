import React from 'react';
import { 
  GitBranch, 
  FolderGit2, 
  ArrowDownToLine, 
  ArrowUpToLine, 
  RotateCw, 
  Plus, 
  Terminal, 
  Code, 
  Search,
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
    tabs,
    activeTabId,
    status,
    activeView,
    isSyncing,
    setActiveView,
    fetch,
    pull,
    push,
    setNewBranchModalOpen,
    setMergeModalOpen,
    setCompareModalOpen,
    setCommandPaletteOpen,
    isConsoleOpen,
    setConsoleOpen
  } = useGitStore();

  const activeTab = tabs.find(t => t.id === activeTabId);
  const showToolbar = Boolean(repoPath && !activeTab?.isNewTab);

  const totalChanges = status 
    ? (status.stagedFiles?.length || 0) + (status.unstagedFiles?.length || 0) + (status.untrackedFiles?.length || 0)
    : 0;

  return (
    <div className="flex flex-col select-none relative z-50">
      {/* Top Chrome Tab Bar */}
      <TabBar />

      {/* Second Row: Project Navigation & Action Toolbar */}
      {showToolbar && (
        <header className="h-10 bg-white border-b border-black/[0.08] flex items-center justify-between px-3 text-xs select-none shadow-[0_1px_2px_rgba(0,0,0,0.02)]">
          {/* Left: Full Repository Folder Name & View Switcher */}
          <div className="flex items-center space-x-2.5">
            {/* Full Repository Folder Display */}
            <div 
              className="flex items-center space-x-2 px-2.5 py-1 rounded-[6px] bg-black/[0.03] border border-black/[0.08] text-xs text-zinc-800 shadow-[0_1px_1px_rgba(0,0,0,0.02)]"
              title={repoPath || repoName}
            >
              <FolderGit2 className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0" />
              <span className="font-semibold text-zinc-900 tracking-tight whitespace-nowrap">
                {repoName}
              </span>
              {status?.currentBranch && (
                <span className="flex items-center space-x-1 px-1.5 py-0.5 rounded-[4px] bg-black/[0.05] text-zinc-700 text-[11px] font-mono whitespace-nowrap border border-black/[0.04]">
                  <GitBranch className="w-3 h-3 text-zinc-500" />
                  <span>{status.currentBranch}</span>
                </span>
              )}
            </div>

            {/* macOS Segmented View Switcher (History Graph vs Working Changes) */}
            <div className="macos-segmented">
              <button
                onClick={() => setActiveView('graph')}
                className={`macos-segmented-item ${
                  activeView === 'graph' ? 'active' : ''
                }`}
              >
                History Graph
              </button>
              <button
                onClick={() => setActiveView('changes')}
                className={`macos-segmented-item flex items-center space-x-1.5 ${
                  activeView === 'changes' ? 'active' : ''
                }`}
              >
                <span>Working Changes</span>
                {totalChanges > 0 && (
                  <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                    activeView === 'changes'
                      ? 'bg-[#ff9500] text-white'
                      : 'bg-[#ff9500]/15 text-[#b25000]'
                  }`}>
                    {totalChanges}
                  </span>
                )}
              </button>
            </div>
          </div>

          {/* Center: Command Palette Trigger & Git Action Buttons */}
          <div className="flex items-center space-x-2">
            {/* Command Palette Trigger (macOS Spotlight Style) */}
            <button
              onClick={() => setCommandPaletteOpen(true)}
              title="Search commands (Ctrl+K)"
              className="flex items-center space-x-2 px-2.5 py-1 rounded-[6px] bg-black/[0.03] hover:bg-black/[0.06] border border-black/[0.08] text-xs text-zinc-600 transition-all shadow-[0_1px_1px_rgba(0,0,0,0.02)]"
            >
              <Search className="w-3.5 h-3.5 text-zinc-400" />
              <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white text-zinc-500 border border-black/[0.1] font-mono shadow-[0_1px_1px_rgba(0,0,0,0.04)]">
                Ctrl+K
              </kbd>
            </button>

            {/* Quick Remote Sync Toolbar */}
            <div className="flex items-center space-x-1 pl-2 border-l border-black/[0.08]">
              <button
                onClick={() => fetch()}
                disabled={isSyncing}
                title="Fetch from all remotes"
                className="macos-btn p-1.5 disabled:opacity-50"
              >
                <RotateCw className={`w-3.5 h-3.5 text-zinc-600 ${isSyncing ? 'animate-spin text-zinc-900' : ''}`} />
              </button>

              <button
                onClick={() => pull()}
                disabled={isSyncing}
                title={`Pull changes ${status?.behind ? `(${status.behind} behind)` : ''}`}
                className="macos-btn px-2.5 py-1 space-x-1.5 text-zinc-800 disabled:opacity-50"
              >
                <ArrowDownToLine className="w-3.5 h-3.5 text-[#007aff]" />
                <span className="hidden lg:inline font-medium">Pull</span>
                {Boolean(status?.behind) && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#007aff]/15 text-[#007aff] text-[10px] font-bold border border-[#007aff]/30">
                    {status?.behind}
                  </span>
                )}
              </button>

              <button
                onClick={() => push()}
                disabled={isSyncing}
                title={`Push commits ${status?.ahead ? `(${status.ahead} ahead)` : ''}`}
                className="macos-btn px-2.5 py-1 space-x-1.5 text-zinc-800 disabled:opacity-50"
              >
                <ArrowUpToLine className="w-3.5 h-3.5 text-[#34c759]" />
                <span className="hidden lg:inline font-medium">Push</span>
                {Boolean(status?.ahead) && (
                  <span className="px-1.5 py-0.2 rounded-full bg-[#34c759]/15 text-[#248a3d] text-[10px] font-bold border border-[#34c759]/30">
                    {status?.ahead}
                  </span>
                )}
              </button>

              <button
                onClick={() => setNewBranchModalOpen(true)}
                title="Create new branch"
                className="macos-btn p-1.5 text-zinc-700"
              >
                <Plus className="w-3.5 h-3.5 text-zinc-700 stroke-[2.2]" />
              </button>

              <button
                onClick={() => setMergeModalOpen(true)}
                title="Merge branches"
                className="macos-btn px-2.5 py-1 space-x-1.5 text-zinc-800"
              >
                <GitMerge className="w-3.5 h-3.5 text-zinc-600" />
                <span className="hidden xl:inline font-medium">Merge</span>
              </button>

              <button
                onClick={() => setCompareModalOpen(true)}
                title="Compare branches & inspect diff"
                className="macos-btn px-2.5 py-1 space-x-1.5 text-zinc-800"
              >
                <GitCompare className="w-3.5 h-3.5 text-[#af52de]" />
                <span className="hidden xl:inline font-medium">Compare</span>
              </button>
            </div>
          </div>

          {/* Right: External Launchers & Console Toggle */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => repoPath && gitClient.openInVSCode(repoPath)}
              title="Open repository in VS Code"
              className="p-1.5 rounded-[6px] hover:bg-black/[0.05] text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => repoPath && gitClient.openInTerminal(repoPath)}
              title="Open PowerShell in repository"
              className="p-1.5 rounded-[6px] hover:bg-black/[0.05] text-zinc-500 hover:text-zinc-900 transition-colors"
            >
              <Terminal className="w-3.5 h-3.5" />
            </button>

            {/* Git Command Console Drawer Toggle */}
            <button
              onClick={() => setConsoleOpen(!isConsoleOpen)}
              title="Toggle Git CLI Output Console"
              className={`px-2 py-1 rounded-[6px] transition-all text-xs font-mono flex items-center space-x-1 border ${
                isConsoleOpen 
                  ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm' 
                  : 'bg-white hover:bg-black/[0.04] text-zinc-600 hover:text-zinc-900 border-black/[0.1] shadow-[0_1px_1px_rgba(0,0,0,0.03)]'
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
