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
  Trash2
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
        className={`group flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors cursor-pointer ${
          isCurrent
            ? 'bg-zinc-200/80 text-zinc-900 font-semibold'
            : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
        }`}
      >
        <div className="flex items-center space-x-2 truncate min-w-0 pr-1">
          {isCurrent ? (
            <span className="w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-emerald-200 flex-shrink-0 animate-pulse-subtle" />
          ) : (
            <GitBranchIcon className="w-3.5 h-3.5 text-zinc-400 group-hover:text-zinc-600 flex-shrink-0" />
          )}
          <span className="truncate font-mono text-[11px]">{branch.name}</span>
          {branch.name === masterName && (
            <span className="text-[9px] px-1 rounded bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200">PROD</span>
          )}
          {branch.name === developName && (
            <span className="text-[9px] px-1 rounded bg-blue-50 text-blue-700 font-semibold border border-blue-200">DEV</span>
          )}
        </div>

        <div className="flex items-center space-x-1 flex-shrink-0">
          {/* Ahead / Behind Metrics */}
          {Boolean(branch.ahead) && (
            <span className="flex items-center text-[10px] text-emerald-600 font-mono">
              <ArrowUp className="w-2.5 h-2.5" />
              {branch.ahead}
            </span>
          )}
          {Boolean(branch.behind) && (
            <span className="flex items-center text-[10px] text-blue-600 font-mono">
              <ArrowDown className="w-2.5 h-2.5" />
              {branch.behind}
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
              className="p-1 rounded hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900"
            >
              <GitCompare className="w-3 h-3 text-purple-600" />
            </button>
            {!isCurrent && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMergeModalOpen(true, branch.name);
                }}
                title={`Merge '${branch.name}' into active branch`}
                className="p-1 rounded hover:bg-zinc-200 text-zinc-500 hover:text-zinc-900"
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
                className="p-1 rounded hover:bg-rose-100 text-zinc-400 hover:text-rose-600"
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
    <aside className="w-full h-full bg-[#fbfbfb] border-r border-zinc-200 flex flex-col select-none text-zinc-800">
      {/* Top Workspace Switcher */}
      <div className="p-3 border-b border-zinc-200 space-y-1">
        <button
          onClick={() => setActiveView('changes')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
            activeView === 'changes'
              ? 'bg-white text-zinc-900 border border-zinc-200 shadow-xs font-semibold'
              : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            <FileText className="w-3.5 h-3.5 text-amber-600" />
            <span>Working Changes</span>
          </div>
          {totalChanges > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-100 text-amber-800 font-semibold text-[10px]">
              {totalChanges}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveView('graph')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-medium transition-colors ${
            activeView === 'graph'
              ? 'bg-white text-zinc-900 border border-zinc-200 shadow-xs font-semibold'
              : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            <GitBranchIcon className="w-3.5 h-3.5 text-zinc-700" />
            <span>History & Branches</span>
          </div>
        </button>
      </div>

      {/* Git Flow Quick Action Button (Flat, Minimalist, No Gradient) */}
      <div className="px-3 pt-2.5 space-y-1.5">
        <button
          onClick={() => setGitFlowModalOpen(true)}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-white border border-zinc-200 hover:bg-zinc-100 text-xs font-medium text-zinc-800 transition-colors shadow-xs"
        >
          <div className="flex items-center space-x-2">
            <GitFork className="w-3.5 h-3.5 text-zinc-700" />
            <span>Git Flow Actions</span>
          </div>
          <ChevronRight className="w-3 h-3 text-zinc-400" />
        </button>

        <button
          onClick={() => setCompareModalOpen(true)}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded bg-white border border-zinc-200 hover:bg-zinc-100 text-xs font-medium text-zinc-800 transition-colors shadow-xs"
        >
          <div className="flex items-center space-x-2">
            <GitCompare className="w-3.5 h-3.5 text-purple-600" />
            <span>Compare Branches</span>
          </div>
          <ChevronRight className="w-3 h-3 text-zinc-400" />
        </button>
      </div>

      {/* Branch Search Filter */}
      <div className="px-3 pt-2 pb-1">
        <div className="relative">
          <Search className="w-3 h-3 text-zinc-400 absolute left-2.5 top-2" />
          <input
            type="text"
            placeholder="Filter branches..."
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="w-full pl-7 pr-2 py-1 bg-white border border-zinc-200 rounded text-[11px] text-zinc-800 placeholder-zinc-400 focus:outline-none focus:border-zinc-400 font-mono"
          />
        </div>
      </div>

      {/* Categorized Tree Section */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-3">
        {/* 1. CORE BRANCHES (Production & Development) */}
        <div>
          <button
            onClick={() => setCoreOpen(!coreOpen)}
            className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-700 transition-colors"
          >
            <div className="flex items-center space-x-1">
              {coreOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <span>Core Branches</span>
            </div>
            <span className="text-[10px] text-zinc-400 font-normal">({coreBranches.length})</span>
          </button>

          {coreOpen && (
            <div className="mt-1 space-y-0.5">
              {coreBranches.filter(filterFn).map(b => renderBranchItem(b))}
            </div>
          )}
        </div>

        {/* 2. FEATURES (feature/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[10px] font-semibold text-purple-700 uppercase tracking-wider group">
            <button
              onClick={() => setFeaturesOpen(!featuresOpen)}
              className="flex items-center space-x-1 hover:text-purple-900 transition-colors"
            >
              {featuresOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <div className="flex items-center space-x-1">
                <Zap className="w-3 h-3 text-purple-600" />
                <span>Features ({featureBranches.length})</span>
              </div>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new feature"
              className="p-0.5 rounded hover:bg-purple-100 text-purple-600 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {featuresOpen && (
            <div className="mt-1 space-y-0.5">
              {featureBranches.length === 0 ? (
                <div className="px-3 py-1 text-[11px] text-zinc-400 italic">No active features</div>
              ) : (
                featureBranches.filter(filterFn).map(b => renderBranchItem(b))
              )}
            </div>
          )}
        </div>

        {/* 3. RELEASES (release/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[10px] font-semibold text-amber-700 uppercase tracking-wider group">
            <button
              onClick={() => setReleasesOpen(!releasesOpen)}
              className="flex items-center space-x-1 hover:text-amber-900 transition-colors"
            >
              {releasesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <div className="flex items-center space-x-1">
                <Package className="w-3 h-3 text-amber-600" />
                <span>Releases ({releaseBranches.length})</span>
              </div>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new release"
              className="p-0.5 rounded hover:bg-amber-100 text-amber-600 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {releasesOpen && (
            <div className="mt-1 space-y-0.5">
              {releaseBranches.length === 0 ? (
                <div className="px-3 py-1 text-[11px] text-zinc-400 italic">No active releases</div>
              ) : (
                releaseBranches.filter(filterFn).map(b => renderBranchItem(b))
              )}
            </div>
          )}
        </div>

        {/* 4. HOTFIXES (hotfix/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[10px] font-semibold text-rose-700 uppercase tracking-wider group">
            <button
              onClick={() => setHotfixesOpen(!hotfixesOpen)}
              className="flex items-center space-x-1 hover:text-rose-900 transition-colors"
            >
              {hotfixesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <div className="flex items-center space-x-1">
                <Flame className="w-3 h-3 text-rose-600" />
                <span>Hotfixes ({hotfixBranches.length})</span>
              </div>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new hotfix"
              className="p-0.5 rounded hover:bg-rose-100 text-rose-600 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {hotfixesOpen && (
            <div className="mt-1 space-y-0.5">
              {hotfixBranches.length === 0 ? (
                <div className="px-3 py-1 text-[11px] text-zinc-400 italic">No active hotfixes</div>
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
              className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-700 transition-colors"
            >
              <div className="flex items-center space-x-1">
                {otherOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                <span>Other Branches ({otherBranches.length})</span>
              </div>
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
            className="w-full flex items-center justify-between px-2 py-1 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-700 transition-colors"
          >
            <div className="flex items-center space-x-1">
              {remoteOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <span>Remotes ({remoteBranches.length})</span>
            </div>
          </button>

          {remoteOpen && (
            <div className="mt-1 space-y-0.5">
              {remoteBranches.length === 0 ? (
                <div className="px-3 py-1 text-[11px] text-zinc-400 italic">No remotes configured</div>
              ) : (
                remoteBranches.filter(filterFn).map((branch) => (
                  <button
                    key={branch.name}
                    onClick={() => checkoutBranch(branch.name)}
                    className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded text-xs text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 transition-colors text-left"
                  >
                    <Globe className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                    <span className="truncate font-mono text-[11px]">{branch.name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Info with Active Branch Indicator */}
      <div className="p-3 border-t border-zinc-200 bg-[#f4f4f5] text-[11px] text-zinc-600 flex items-center justify-between">
        <div className="flex items-center space-x-1.5 min-w-0 pr-1">
          <span className="w-2 h-2 rounded-full bg-emerald-500 flex-shrink-0" />
          <span className="truncate font-semibold text-zinc-800 font-mono text-[11px]">{status?.currentBranch || 'Ready'}</span>
        </div>
        <button
          onClick={() => setGitFlowModalOpen(true)}
          className="text-[10px] text-zinc-700 hover:text-zinc-900 font-semibold uppercase tracking-wider"
        >
          Git Flow
        </button>
      </div>

      {/* Branch Right-Click Context Menu */}
      {contextMenu && (
        <div
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          className="fixed z-50 w-56 bg-white border border-zinc-200 rounded-lg shadow-xl py-1 text-xs text-zinc-800 animate-in fade-in-50 zoom-in-95 select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with branch name */}
          <div className="px-3 py-1.5 border-b border-zinc-100 flex items-center space-x-1.5 text-[11px] font-mono font-medium text-zinc-500 bg-zinc-50/70">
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
              className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-zinc-100 text-left transition-colors text-zinc-800"
            >
              <GitCompare className="w-3.5 h-3.5 text-purple-600" />
              <span>Compare Branch...</span>
            </button>

            {/* 2. Merge Branch */}
            {!contextMenu.branch.isCurrent && (
              <button
                onClick={() => {
                  setMergeModalOpen(true, contextMenu.branch.name);
                  setContextMenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-zinc-100 text-left transition-colors text-zinc-800"
              >
                <GitMerge className="w-3.5 h-3.5 text-blue-600" />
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
                className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-zinc-100 text-left transition-colors text-zinc-800"
              >
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Checkout '{contextMenu.branch.name}'</span>
              </button>
            )}

            {/* 4. Copy Branch Name */}
            <button
              onClick={() => {
                navigator.clipboard.writeText(contextMenu.branch.name);
                setContextMenu(null);
              }}
              className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-zinc-100 text-left transition-colors text-zinc-700"
            >
              <Copy className="w-3.5 h-3.5 text-zinc-400" />
              <span>Copy Branch Name</span>
            </button>
          </div>

          {/* 5. Delete Branch */}
          {!contextMenu.branch.isCurrent && contextMenu.branch.name !== masterName && contextMenu.branch.name !== developName && (
            <div className="pt-1 border-t border-zinc-100">
              <button
                onClick={() => {
                  const bName = contextMenu.branch.name;
                  setContextMenu(null);
                  if (confirm(`Are you sure you want to delete branch '${bName}'?`)) {
                    deleteBranch(bName);
                  }
                }}
                className="w-full px-3 py-1.5 flex items-center space-x-2 hover:bg-rose-50 text-left transition-colors text-rose-600"
              >
                <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                <span>Delete Branch</span>
              </button>
            </div>
          )}
        </div>
      )}
    </aside>
  );
};
