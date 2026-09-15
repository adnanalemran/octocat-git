import React, { useState } from 'react';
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
  ArrowDown
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { GitBranch } from '@shared/types';

export const Sidebar: React.FC = () => {
  const {
    branches,
    status,
    activeView,
    setActiveView,
    checkoutBranch,
    setNewBranchModalOpen
  } = useGitStore();

  const [localOpen, setLocalOpen] = useState(true);
  const [remoteOpen, setRemoteOpen] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [branchFilter, setBranchFilter] = useState('');

  const localBranches = branches.filter(b => !b.isRemote);
  const remoteBranches = branches.filter(b => b.isRemote);

  const filteredLocal = localBranches.filter(b => b.name.toLowerCase().includes(branchFilter.toLowerCase()));
  const filteredRemote = remoteBranches.filter(b => b.name.toLowerCase().includes(branchFilter.toLowerCase()));

  const totalChanges = status 
    ? status.stagedFiles.length + status.unstagedFiles.length + status.untrackedFiles.length 
    : 0;

  return (
    <aside className="w-64 h-full bg-panel border-r border-border flex flex-col select-none">
      {/* Workspace Quick Nav */}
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
            <span>All Commits & Graph</span>
          </div>
        </button>
      </div>

      {/* Branch Search Filter */}
      <div className="px-3 pt-3 pb-1">
        <div className="relative">
          <Search className="w-3 h-3 text-zinc-500 absolute left-2.5 top-2" />
          <input
            type="text"
            placeholder="Filter branches..."
            value={branchFilter}
            onChange={(e) => setBranchFilter(e.target.value)}
            className="w-full pl-7 pr-2 py-1 bg-zinc-900/90 border border-border rounded text-[11px] text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500"
          />
        </div>
      </div>

      {/* Tree Section */}
      <div className="flex-1 overflow-y-auto px-2 py-2 space-y-3">
        {/* Local Branches */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider group">
            <button
              onClick={() => setLocalOpen(!localOpen)}
              className="flex items-center space-x-1 hover:text-zinc-200 transition-colors"
            >
              {localOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
              <span>Branches ({localBranches.length})</span>
            </button>
            <button
              onClick={() => setNewBranchModalOpen(true)}
              title="Create branch"
              className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-all"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>

          {localOpen && (
            <div className="mt-1 space-y-0.5">
              {filteredLocal.map((branch) => (
                <button
                  key={branch.name}
                  onClick={() => checkoutBranch(branch.name)}
                  title={branch.lastCommitSubject || branch.name}
                  className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-md text-xs transition-colors text-left group ${
                    branch.isCurrent
                      ? 'bg-zinc-800 text-zinc-100 font-medium'
                      : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
                  }`}
                >
                  <div className="flex items-center space-x-2 truncate">
                    {branch.isCurrent ? (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-emerald-400/30 flex-shrink-0" />
                    ) : (
                      <GitBranchIcon className="w-3.5 h-3.5 text-zinc-500 group-hover:text-zinc-300 flex-shrink-0" />
                    )}
                    <span className="truncate">{branch.name}</span>
                  </div>

                  <div className="flex items-center space-x-1 flex-shrink-0">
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
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Remote Branches */}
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
              {filteredRemote.map((branch) => (
                <button
                  key={branch.name}
                  onClick={() => checkoutBranch(branch.name)}
                  className="w-full flex items-center space-x-2 px-2.5 py-1.5 rounded-md text-xs text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200 transition-colors text-left"
                >
                  <Globe className="w-3.5 h-3.5 text-zinc-500 flex-shrink-0" />
                  <span className="truncate">{branch.name}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Tags */}
        <div>
          <button
            onClick={() => setTagsOpen(!tagsOpen)}
            className="w-full flex items-center space-x-1 px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider hover:text-zinc-200 transition-colors"
          >
            {tagsOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            <span>Tags</span>
          </button>
          {tagsOpen && (
            <div className="mt-1 px-2 text-[11px] text-zinc-500 italic">
              No local tags detected
            </div>
          )}
        </div>

        {/* Stashes */}
        <div className="pt-1">
          <div className="flex items-center space-x-2 px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
            <Archive className="w-3 h-3 text-zinc-500" />
            <span>Stashes (0)</span>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="p-3 border-t border-border bg-panel-subtle/50 text-[11px] text-zinc-500 flex items-center justify-between">
        <span className="truncate">{status?.currentBranch || 'Ready'}</span>
        <span className="font-mono text-[10px] text-zinc-600">Git v2.53</span>
      </div>
    </aside>
  );
};
