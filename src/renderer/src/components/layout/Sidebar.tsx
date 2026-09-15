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
  Trash2,
  Copy,
  Layers
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { GitBranch } from '@shared/types';

interface SidebarProps {
  width?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ width = 260 }) => {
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
    const handleClose = () => setContextMenu(null);
    window.addEventListener('click', handleClose);
    window.addEventListener('contextmenu', handleClose);
    return () => {
      window.removeEventListener('click', handleClose);
      window.removeEventListener('contextmenu', handleClose);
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

  const renderBranchItem = (branch: GitBranch, colorAccent: string = 'indigo') => {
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
            x: Math.min(e.clientX, window.innerWidth - 220),
            y: Math.min(e.clientY, window.innerHeight - 220),
            branch
          });
        }}
        title={branch.lastCommitSubject || branch.name}
        className={`group flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors cursor-pointer ${
          isCurrent
            ? 'bg-zinc-800 text-zinc-100 font-medium'
            : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
        }`}
      >
        <div className="flex items-center space-x-2 truncate min-w-0 pr-1">
          {isCurrent ? (
            <span className="w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-emerald-400/30 flex-shrink-0 animate-pulse-subtle" />
          ) : (
            <GitBranchIcon className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 flex-shrink-0" />
          )}
          <span className="truncate font-mono text-[11px]">{branch.name}</span>
          {branch.name === masterName && (
            <span className="text-[9px] px-1 rounded bg-emerald-950 text-emerald-400 font-semibold border border-emerald-800/80">PROD</span>
          )}
          {branch.name === developName && (
            <span className="text-[9px] px-1 rounded bg-indigo-950 text-indigo-400 font-semibold border border-indigo-800/80">DEV</span>
          )}
        </div>

        <div className="flex items-center space-x-1 flex-shrink-0">
          {/* Ahead / Behind Metrics */}
          {Boolean(branch.ahead) && (
            <span className="flex items-center text-[10px] text-emerald-400 font-mono">
              <ArrowUp className="w-2.5 h-2.5" />
              {branch.ahead}
            </span>
          )}
          {Boolean(branch.behind) && (
            <span className="flex items-center text-[10px] text-sky-400 font-mono">
              <ArrowDown className="w-2.5 h-2.5" />
              {branch.behind}
            </span>
          )}

          {/* Quick Hover Actions */}
          <div className="opacity-0 group-hover:opacity-100 flex items-center space-x-0.5 ml-1 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCompareModalOpen(true, undefined, branch.name);
              }}
              title={`Compare '${branch.name}' against base branch`}
              className="p-1 rounded hover:bg-zinc-700 text-zinc-400 hover:text-indigo-300"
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
                className="p-1 rounded hover:bg-zinc-700 text-zinc-400 hover:text-zinc-200"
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
                className="p-1 rounded hover:bg-rose-950 text-zinc-400 hover:text-rose-400"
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
    <aside 
      style={{ width: `${width}px`, minWidth: `${width}px`, maxWidth: `${width}px` }} 
      className="h-full bg-panel border-r border-border flex flex-col select-none flex-shrink-0 relative"
    >
      {/* Top Workspace Switcher */}
      <div className="p-3 border-b border-border space-y-1">
        <button
          onClick={() => setActiveView('changes')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
            activeView === 'changes'
              ? 'bg-indigo-950/60 text-indigo-200 border border-indigo-800/60'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <FileText className="w-3.5 h-3.5 text-amber-400" />
            <span>Working Changes</span>
          </div>
          {totalChanges > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-semibold text-[10px]">
              {totalChanges}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveView('graph')}
          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
            activeView === 'graph'
              ? 'bg-indigo-950/60 text-indigo-200 border border-indigo-800/60'
              : 'text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200'
          }`}
        >
          <div className="flex items-center space-x-2">
            <GitBranchIcon className="w-3.5 h-3.5 text-indigo-400" />
            <span>History & Branches</span>
          </div>
        </button>

        <button
          onClick={() => setCompareModalOpen(true)}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs font-medium text-zinc-400 hover:bg-zinc-800/60 hover:text-zinc-200 transition-colors"
        >
          <div className="flex items-center space-x-2">
            <GitCompare className="w-3.5 h-3.5 text-indigo-400" />
            <span>Compare Branches</span>
          </div>
        </button>
      </div>

      {/* Git Flow Quick Action Banner */}
      <div className="px-3 pt-2.5">
        <button
          onClick={() => setGitFlowModalOpen(true)}
          className="w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-950/70 to-purple-950/70 border border-indigo-800/60 hover:border-indigo-700 text-xs font-medium text-indigo-200 transition-all shadow-sm group"
        >
          <div className="flex items-center space-x-2">
            <GitFork className="w-3.5 h-3.5 text-indigo-400 group-hover:rotate-12 transition-transform" />
            <span>Git Flow Actions</span>
          </div>
          <ChevronRight className="w-3 h-3 text-indigo-400" />
        </button>
      </div>

      {/* Branch Search Filter */}
      <div className="px-3 pt-2 pb-1">
        <div className="relative">
          <Search className="w-3 h-3 text-zinc-500 absolute left-2.5 top-2" />
          <input
            type="text"
            placeholder="Filter branches..."
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="w-full pl-7 pr-2 py-1 bg-zinc-900/90 border border-border rounded text-[11px] text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
          />
        </div>
      </div>

      {/* Categorized Tree Section */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-3">
        {/* 1. CORE BRANCHES (Production & Development) */}
        <div>
          <button
            onClick={() => setCoreOpen(!coreOpen)}
            className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-200 transition-colors"
          >
            <div className="flex items-center space-x-1">
              {coreOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <span>Core Branches</span>
            </div>
            <span className="text-[10px] text-zinc-500 font-normal">({coreBranches.length})</span>
          </button>

          {coreOpen && (
            <div className="mt-1 space-y-0.5">
              {coreBranches.filter(filterFn).map(b => renderBranchItem(b))}
            </div>
          )}
        </div>

        {/* 2. FEATURES (feature/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-purple-400 uppercase tracking-wider group">
            <button
              onClick={() => setFeaturesOpen(!featuresOpen)}
              className="flex items-center space-x-1 hover:text-purple-300 transition-colors"
            >
              {featuresOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <div className="flex items-center space-x-1">
                <Zap className="w-3 h-3 text-purple-400" />
                <span>Features ({featureBranches.length})</span>
              </div>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new feature"
              className="p-0.5 rounded hover:bg-purple-950 text-purple-400 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {featuresOpen && (
            <div className="mt-1 space-y-0.5">
              {featureBranches.length === 0 ? (
                <div className="px-3 py-1.5 text-[11px] text-zinc-600 italic">No active features</div>
              ) : (
                featureBranches.filter(filterFn).map(b => renderBranchItem(b, 'purple'))
              )}
            </div>
          )}
        </div>

        {/* 3. RELEASES (release/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-amber-400 uppercase tracking-wider group">
            <button
              onClick={() => setReleasesOpen(!releasesOpen)}
              className="flex items-center space-x-1 hover:text-amber-300 transition-colors"
            >
              {releasesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <div className="flex items-center space-x-1">
                <Package className="w-3 h-3 text-amber-400" />
                <span>Releases ({releaseBranches.length})</span>
              </div>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new release"
              className="p-0.5 rounded hover:bg-amber-950 text-amber-400 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {releasesOpen && (
            <div className="mt-1 space-y-0.5">
              {releaseBranches.length === 0 ? (
                <div className="px-3 py-1.5 text-[11px] text-zinc-600 italic">No active releases</div>
              ) : (
                releaseBranches.filter(filterFn).map(b => renderBranchItem(b, 'amber'))
              )}
            </div>
          )}
        </div>

        {/* 4. HOTFIXES (hotfix/*) */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-rose-400 uppercase tracking-wider group">
            <button
              onClick={() => setHotfixesOpen(!hotfixesOpen)}
              className="flex items-center space-x-1 hover:text-rose-300 transition-colors"
            >
              {hotfixesOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <div className="flex items-center space-x-1">
                <Flame className="w-3 h-3 text-rose-400" />
                <span>Hotfixes ({hotfixBranches.length})</span>
              </div>
            </button>

            <button
              onClick={() => setGitFlowModalOpen(true)}
              title="Start new hotfix"
              className="p-0.5 rounded hover:bg-rose-950 text-rose-400 transition-colors"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {hotfixesOpen && (
            <div className="mt-1 space-y-0.5">
              {hotfixBranches.length === 0 ? (
                <div className="px-3 py-1.5 text-[11px] text-zinc-600 italic">No active hotfixes</div>
              ) : (
                hotfixBranches.filter(filterFn).map(b => renderBranchItem(b, 'rose'))
              )}
            </div>
          )}
        </div>

        {/* 5. OTHER BRANCHES */}
        {otherBranches.length > 0 && (
          <div>
            <button
              onClick={() => setOtherOpen(!otherOpen)}
              className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-200 transition-colors"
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
            className="w-full flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-200 transition-colors"
          >
            <div className="flex items-center space-x-1">
              {remoteOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <span>Remotes ({remoteBranches.length})</span>
            </div>
          </button>

          {remoteOpen && (
            <div className="mt-1 space-y-0.5">
              {remoteBranches.length === 0 ? (
                <div className="px-3 py-1.5 text-[11px] text-zinc-600 italic">No remotes configured</div>
              ) : (
                remoteBranches.filter(filterFn).map((branch) => (
                  <button
                    key={branch.name}
                    onClick={() => checkoutBranch(branch.name)}
                    className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 transition-colors text-left"
                  >
                    <Globe className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                    <span className="truncate font-mono text-[11px]">{branch.name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Info with Active Branch Indicator */}
      <div className="p-3 border-t border-border bg-panel-subtle/50 text-[11px] text-zinc-400 flex items-center justify-between">
        <div className="flex items-center space-x-1.5 min-w-0 pr-1">
          <span className="w-2 h-2 rounded-full bg-emerald-400 flex-shrink-0" />
          <span className="truncate font-medium text-zinc-200 font-mono text-[11px]">{status?.currentBranch || 'Ready'}</span>
        </div>
        <button
          onClick={() => setGitFlowModalOpen(true)}
          className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold uppercase tracking-wider"
        >
          Git Flow
        </button>
      </div>
    </aside>
  );
};
