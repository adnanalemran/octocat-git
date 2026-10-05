import React, { useState, useEffect } from 'react';
import { 
  GitBranch as GitBranchIcon, 
  ChevronRight, 
  ChevronDown, 
  Plus, 
  Tag, 
  Archive, 
  Globe, 
  FileText, 
  Search, 
  Check, 
  ArrowUp, 
  ArrowDown,
  GitFork,
  Zap,
  Package,
  Flame,
  GitMerge,
  GitCompare,
  Copy,
  Trash2,
  X
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { GitBranch } from '@shared/types';

export const Sidebar: React.FC = () => {
  const {
    branches,
    status,
    activeView,
    gitFlowConfig,
    setActiveView,
    checkoutBranch,
    setNewBranchModalOpen,
    setGitFlowModalOpen,
    setMergeModalOpen,
    setCompareModalOpen,
    deleteBranch
  } = useGitStore();

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    branch: GitBranch;
  } | null>(null);

  useEffect(() => {
    const handleOutsideClick = () => setContextMenu(null);
    window.addEventListener('click', handleOutsideClick);
    window.addEventListener('contextmenu', handleOutsideClick);
    return () => {
      window.removeEventListener('click', handleOutsideClick);
      window.removeEventListener('contextmenu', handleOutsideClick);
    };
  }, []);

  const [coreOpen, setCoreOpen] = useState(true);
  const [featuresOpen, setFeaturesOpen] = useState(true);
  const [releasesOpen, setReleasesOpen] = useState(true);
  const [hotfixesOpen, setHotfixesOpen] = useState(true);
  const [otherOpen, setOtherOpen] = useState(true);
  const [remoteOpen, setRemoteOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [branchFilter, setBranchFilter] = useState('');

  const masterName = gitFlowConfig?.masterBranch || 'main';
  const developName = gitFlowConfig?.developBranch || 'develop';
  const featurePrefix = gitFlowConfig?.featurePrefix || 'feature/';
  const releasePrefix = gitFlowConfig?.releasePrefix || 'release/';
  const hotfixPrefix = gitFlowConfig?.hotfixPrefix || 'hotfix/';

  const localBranches = branches.filter(b => !b.isRemote);
  const remoteBranches = branches.filter(b => b.isRemote);

  // Categorize local branches SourceTree-style
  const coreBranches = localBranches.filter(b => b.name === masterName || b.name === developName || b.name === 'master' || b.name === 'main');
  const featureBranches = localBranches.filter(b => b.name.startsWith(featurePrefix));
  const releaseBranches = localBranches.filter(b => b.name.startsWith(releasePrefix));
  const hotfixBranches = localBranches.filter(b => b.name.startsWith(hotfixPrefix));
  const otherBranches = localBranches.filter(b => 
    !coreBranches.some(cb => cb.name === b.name) &&
    !b.name.startsWith(featurePrefix) &&
    !b.name.startsWith(releasePrefix) &&
    !b.name.startsWith(hotfixPrefix)
  );

  const filterFn = (b: GitBranch) => b.name.toLowerCase().includes(branchFilter.toLowerCase());

  const totalChanges = status 
    ? status.stagedFiles.length + status.unstagedFiles.length + status.untrackedFiles.length 
    : 0;

  const renderBranchItem = (branch: GitBranch) => {
    const isCurrent = branch.isCurrent;
    const isCore = branch.name === masterName || branch.name === developName || branch.name === 'main' || branch.name === 'master';

    return (
      <div
        key={branch.name}
        onClick={() => checkoutBranch(branch.name)}
        onContextMenu={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setContextMenu({
            x: Math.min(e.clientX, window.innerWidth - 230),
            y: Math.min(e.clientY, window.innerHeight - 230),
            branch
          });
        }}
        title={branch.lastCommitSubject || branch.name}
        className={`group flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-all cursor-pointer ${
          isCurrent
            ? 'bg-blue-50/90 text-blue-900 font-medium border border-blue-200/70 shadow-2xs'
            : 'text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900 border border-transparent'
        }`}
      >
        <div className="flex items-center space-x-2 truncate min-w-0 pr-1">
          {isCurrent ? (
            <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-500/25 flex-shrink-0 animate-pulse-subtle" />
          ) : (
            <GitBranchIcon className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-600 flex-shrink-0" />
          )}
          <span className="truncate font-mono text-[11px]">{branch.name}</span>
          {branch.name === masterName && (
            <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-emerald-100 text-emerald-800 border border-emerald-300/60">PROD</span>
          )}
          {branch.name === developName && (
            <span className="text-[9px] px-1.5 py-0.2 rounded font-bold bg-blue-100 text-blue-800 border border-blue-300/60">DEV</span>
          )}
        </div>

        <div className="flex items-center space-x-1 flex-shrink-0">
          {/* Ahead / Behind Metrics */}
          {Boolean(branch.ahead) && (
            <span className="flex items-center space-x-0.5 text-[10px] text-emerald-600 bg-emerald-50 px-1 py-0.2 rounded font-mono font-medium">
              <ArrowUp className="w-2.5 h-2.5 stroke-[2.5]" />
              <span>{branch.ahead}</span>
            </span>
          )}
          {Boolean(branch.behind) && (
            <span className="flex items-center space-x-0.5 text-[10px] text-blue-600 bg-blue-50 px-1 py-0.2 rounded font-mono font-medium">
              <ArrowDown className="w-2.5 h-2.5 stroke-[2.5]" />
              <span>{branch.behind}</span>
            </span>
          )}

          {/* Quick Hover Actions */}
          <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-0.5 ml-1 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                const targetBase = branch.name === masterName ? developName : masterName;
                setCompareModalOpen(true, targetBase, branch.name);
              }}
              title={`Compare '${branch.name}' against '${branch.name === masterName ? developName : masterName}'`}
              className="p-1 rounded-md hover:bg-zinc-200/80 text-zinc-500 hover:text-purple-600 transition-colors"
            >
              <GitCompare className="w-3 h-3" />
            </button>
            {!isCurrent && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMergeModalOpen(true, branch.name);
                }}
                title={`Merge '${branch.name}' into active branch`}
                className="p-1 rounded-md hover:bg-zinc-200/80 text-zinc-500 hover:text-blue-600 transition-colors"
              >
                <GitMerge className="w-3 h-3" />
              </button>
            )}
            {!isCurrent && !isCore && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Delete branch '${branch.name}'?`)) {
                    deleteBranch(branch.name);
                  }
                }}
                title={`Delete branch '${branch.name}'`}
                className="p-1 rounded-md hover:bg-red-100 text-zinc-400 hover:text-red-600 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <aside className="w-full h-full bg-[#f8f9fa] border-r border-zinc-200/80 flex flex-col select-none text-zinc-800">
      {/* Top Workspace Switcher */}
      <div className="p-2.5 border-b border-zinc-200/80 space-y-1">
        <button
          onClick={() => setActiveView('changes')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            activeView === 'changes'
              ? 'bg-white text-zinc-900 border border-zinc-200/90 shadow-xs font-semibold'
              : 'text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900 border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <div className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
              activeView === 'changes' ? 'bg-amber-500/15 text-amber-600' : 'bg-zinc-200/70 text-zinc-500'
            }`}>
              <FileText className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <span className="tracking-tight">Working Changes</span>
          </div>
          {totalChanges > 0 && (
            <span className="px-2 py-0.5 rounded-full bg-amber-500 text-white font-semibold text-[10px] shadow-xs">
              {totalChanges}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveView('graph')}
          className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
            activeView === 'graph'
              ? 'bg-white text-zinc-900 border border-zinc-200/90 shadow-xs font-semibold'
              : 'text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900 border border-transparent'
          }`}
        >
          <div className="flex items-center space-x-2.5">
            <div className={`w-6 h-6 rounded-md flex items-center justify-center transition-colors ${
              activeView === 'graph' ? 'bg-blue-500/15 text-blue-600' : 'bg-zinc-200/70 text-zinc-500'
            }`}>
              <GitBranchIcon className="w-3.5 h-3.5 stroke-[2.2]" />
            </div>
            <span className="tracking-tight">History & Branches</span>
          </div>
        </button>
      </div>

      {/* Quick Actions Bar */}
      <div className="px-2.5 pt-2 pb-1 grid grid-cols-2 gap-1.5">
        <button
          onClick={() => setGitFlowModalOpen(true)}
          className="flex items-center justify-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200/80 bg-white hover:bg-zinc-50 hover:border-zinc-300 text-xs font-medium text-zinc-700 shadow-2xs transition-all active:scale-[0.98]"
          title="Open Git Flow workflow assistant"
        >
          <GitFork className="w-3.5 h-3.5 text-blue-600" />
          <span>Git Flow</span>
        </button>

        <button
          onClick={() => setCompareModalOpen(true)}
          className="flex items-center justify-center space-x-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-200/80 bg-white hover:bg-zinc-50 hover:border-zinc-300 text-xs font-medium text-zinc-700 shadow-2xs transition-all active:scale-[0.98]"
          title="Compare branches diff and commits"
        >
          <GitCompare className="w-3.5 h-3.5 text-purple-600" />
          <span>Compare</span>
        </button>
      </div>

      {/* Branch Search Filter */}
      <div className="px-2.5 py-1.5">
        <div className="relative flex items-center">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Filter branches..."
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="w-full pl-8 pr-7 py-1.5 text-xs text-zinc-800 placeholder-zinc-400 font-mono bg-white/90 border border-zinc-200/90 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-2xs transition-all"
          />
          {branchFilter && (
            <button
              onClick={() => setBranchFilter('')}
              className="absolute right-2 p-0.5 rounded-full hover:bg-zinc-200 text-zinc-400 hover:text-zinc-700 transition-colors"
              title="Clear filter"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Categorized Tree Section */}
      <div className="flex-1 overflow-y-auto px-2.5 py-2 space-y-3">
        {/* 1. CORE BRANCHES (Production & Development) */}
        <div>
          <button
            onClick={() => setCoreOpen(!coreOpen)}
            className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider hover:text-zinc-800 transition-colors"
          >
            <div className="flex items-center space-x-1.5">
              {coreOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              <span>Core Branches</span>
            </div>
            <span className="px-1.5 py-0.2 rounded-full bg-zinc-200/60 text-zinc-600 text-[10px] font-mono font-medium">
              {coreBranches.length}
            </span>
          </button>

          {coreOpen && (
            <div className="mt-1 space-y-0.5">
              {coreBranches.filter(filterFn).map(b => renderBranchItem(b))}
            </div>
          )}
        </div>

        {/* 2. FEATURES (feature/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider group">
            <button
              onClick={() => setFeaturesOpen(!featuresOpen)}
              className="flex items-center space-x-1.5 hover:text-zinc-800 transition-colors"
            >
              {featuresOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <Zap className="w-3 h-3 text-purple-600" />
              <span>Features</span>
              <span className="px-1.5 py-0.2 rounded-full bg-purple-100 text-purple-700 text-[10px] font-mono font-medium ml-1">
                {featureBranches.length}
              </span>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new feature branch"
              className="p-1 rounded-md hover:bg-zinc-200 text-zinc-400 hover:text-purple-600 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {featuresOpen && (
            <div className="mt-1 space-y-0.5">
              {featureBranches.length === 0 ? (
                <div className="px-3 py-1.5 text-[11px] text-zinc-400 italic">No active features</div>
              ) : (
                featureBranches.filter(filterFn).map(b => renderBranchItem(b))
              )}
            </div>
          )}
        </div>

        {/* 3. RELEASES (release/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider group">
            <button
              onClick={() => setReleasesOpen(!releasesOpen)}
              className="flex items-center space-x-1.5 hover:text-zinc-800 transition-colors"
            >
              {releasesOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <Package className="w-3 h-3 text-amber-600" />
              <span>Releases</span>
              <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[10px] font-mono font-medium ml-1">
                {releaseBranches.length}
              </span>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new release branch"
              className="p-1 rounded-md hover:bg-zinc-200 text-zinc-400 hover:text-amber-600 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {releasesOpen && (
            <div className="mt-1 space-y-0.5">
              {releaseBranches.length === 0 ? (
                <div className="px-3 py-1.5 text-[11px] text-zinc-400 italic">No active releases</div>
              ) : (
                releaseBranches.filter(filterFn).map(b => renderBranchItem(b))
              )}
            </div>
          )}
        </div>

        {/* 4. HOTFIXES (hotfix/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider group">
            <button
              onClick={() => setHotfixesOpen(!hotfixesOpen)}
              className="flex items-center space-x-1.5 hover:text-zinc-800 transition-colors"
            >
              {hotfixesOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <Flame className="w-3 h-3 text-rose-600" />
              <span>Hotfixes</span>
              <span className="px-1.5 py-0.2 rounded-full bg-rose-100 text-rose-700 text-[10px] font-mono font-medium ml-1">
                {hotfixBranches.length}
              </span>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new hotfix branch"
              className="p-1 rounded-md hover:bg-zinc-200 text-zinc-400 hover:text-rose-600 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {hotfixesOpen && (
            <div className="mt-1 space-y-0.5">
              {hotfixBranches.length === 0 ? (
                <div className="px-3 py-1.5 text-[11px] text-zinc-400 italic">No active hotfixes</div>
              ) : (
                hotfixBranches.filter(filterFn).map(b => renderBranchItem(b))
              )}
            </div>
          )}
        </div>

        {/* 5. OTHER BRANCHES */}
        {otherBranches.length > 0 && (
          <div>
            <button
              onClick={() => setOtherOpen(!otherOpen)}
              className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider hover:text-zinc-800 transition-colors"
            >
              <div className="flex items-center space-x-1.5">
                {otherOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
                <GitBranchIcon className="w-3 h-3 text-zinc-500" />
                <span>Other Branches</span>
              </div>
              <span className="px-1.5 py-0.2 rounded-full bg-zinc-200/60 text-zinc-600 text-[10px] font-mono font-medium">
                {otherBranches.length}
              </span>
            </button>

            {otherOpen && (
              <div className="mt-1 space-y-0.5">
                {otherBranches.filter(filterFn).map(b => renderBranchItem(b))}
              </div>
            )}
          </div>
        )}

        {/* 6. REMOTES */}
        <div>
          <button
            onClick={() => setRemoteOpen(!remoteOpen)}
            className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider hover:text-zinc-800 transition-colors"
          >
            <div className="flex items-center space-x-1.5">
              {remoteOpen ? <ChevronDown className="w-3 h-3 text-zinc-400" /> : <ChevronRight className="w-3 h-3 text-zinc-400" />}
              <Globe className="w-3 h-3 text-sky-500" />
              <span>Remotes</span>
            </div>
            <span className="px-1.5 py-0.2 rounded-full bg-zinc-200/60 text-zinc-600 text-[10px] font-mono font-medium">
              {remoteBranches.length}
            </span>
          </button>

          {remoteOpen && (
            <div className="mt-1 space-y-0.5">
              {remoteBranches.length === 0 ? (
                <div className="px-3 py-1.5 text-[11px] text-zinc-400 italic">No remotes configured</div>
              ) : (
                remoteBranches.filter(filterFn).map((branch) => (
                  <button
                    key={branch.name}
                    onClick={() => checkoutBranch(branch.name)}
                    className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-lg text-xs text-zinc-600 hover:bg-zinc-200/50 hover:text-zinc-900 transition-colors text-left group"
                  >
                    <Globe className="w-3.5 h-3.5 text-zinc-400 group-hover:text-sky-600 flex-shrink-0" />
                    <span className="truncate font-mono text-[11px]">{branch.name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Info with Active Branch Indicator */}
      <div className="p-2.5 px-3 border-t border-zinc-200/80 bg-white/70 backdrop-blur-xs text-[11px] text-zinc-600 flex items-center justify-between shadow-xs">
        <div className="flex items-center space-x-2 min-w-0">
          <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20 flex-shrink-0 animate-pulse-subtle" />
          <span className="truncate font-medium text-zinc-800 font-mono text-[11px]">{status?.currentBranch || 'Ready'}</span>
        </div>
        <span className="text-[10px] text-zinc-400 font-mono bg-zinc-100 px-1.5 py-0.5 rounded border border-zinc-200/60">Git Flow</span>
      </div>

      {/* Branch Right-Click Context Menu */}
      {contextMenu && (
        <div
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          className="fixed z-50 w-56 bg-white/95 backdrop-blur-md border border-black/[0.1] rounded-xl shadow-macos-modal p-1 text-xs text-zinc-800 animate-in fade-in-50 zoom-in-95 select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with branch name */}
          <div className="px-2.5 py-1.5 border-b border-black/[0.06] flex items-center space-x-1.5 text-[11px] font-mono font-medium text-zinc-500 bg-black/[0.02] rounded-t-lg">
            <GitBranchIcon className="w-3 h-3 text-zinc-400" />
            <span className="truncate">{contextMenu.branch.name}</span>
          </div>

          <div className="py-1">
            {/* 1. Compare Branches */}
            <button
              onClick={() => {
                const targetBase = contextMenu.branch.name === masterName ? developName : masterName;
                setCompareModalOpen(true, targetBase, contextMenu.branch.name);
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-[#007aff] hover:text-white text-left transition-colors text-zinc-800 rounded-md group/item"
            >
              <GitCompare className="w-3.5 h-3.5 text-[#af52de] group-hover/item:text-white" />
              <span>Compare Branch...</span>
            </button>

            {/* 2. Merge Branch */}
            {!contextMenu.branch.isCurrent && (
              <button
                onClick={() => {
                  setMergeModalOpen(true, contextMenu.branch.name);
                  setContextMenu(null);
                }}
                className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-[#007aff] hover:text-white text-left transition-colors text-zinc-800 rounded-md group/item"
              >
                <GitMerge className="w-3.5 h-3.5 text-[#007aff] group-hover/item:text-white" />
                <span>Merge into '{status?.currentBranch || 'current'}'...</span>
              </button>
            )}

            {/* 3. Checkout Branch */}
            {!contextMenu.branch.isCurrent && (
              <button
                onClick={() => {
                  checkoutBranch(contextMenu.branch.name);
                  setContextMenu(null);
                }}
                className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-[#007aff] hover:text-white text-left transition-colors text-zinc-800 rounded-md group/item"
              >
                <Check className="w-3.5 h-3.5 text-[#34c759] group-hover/item:text-white" />
                <span>Checkout '{contextMenu.branch.name}'</span>
              </button>
            )}

            {/* 4. Copy Branch Name */}
            <button
              onClick={() => {
                navigator.clipboard.writeText(contextMenu.branch.name);
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-[#007aff] hover:text-white text-left transition-colors text-zinc-700 rounded-md group/item"
            >
              <Copy className="w-3.5 h-3.5 text-zinc-400 group-hover/item:text-white" />
              <span>Copy Branch Name</span>
            </button>
          </div>

          {/* 5. Delete Branch */}
          {!contextMenu.branch.isCurrent && contextMenu.branch.name !== masterName && contextMenu.branch.name !== developName && (
            <div className="pt-1 border-t border-black/[0.06]">
              <button
                onClick={() => {
                  const bName = contextMenu.branch.name;
                  setContextMenu(null);
                  if (confirm(`Are you sure you want to delete branch '${bName}'?`)) {
                    deleteBranch(bName);
                  }
                }}
                className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-[#ff3b30] hover:text-white text-left transition-colors text-[#ff3b30] rounded-md group/item"
              >
                <Trash2 className="w-3.5 h-3.5 text-[#ff3b30] group-hover/item:text-white" />
                <span>Delete Branch</span>
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
