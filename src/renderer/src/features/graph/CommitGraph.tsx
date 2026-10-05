import React, { useState, useEffect } from 'react';
import { 
  GitCommit as GitCommitIcon, 
  Search, 
  Copy, 
  Check, 
  GitBranch, 
  Tag, 
  Clock, 
  User, 
  Filter,
  X,
  Plus,
  GitCompare,
  FileText,
  CornerDownRight,
  LogOut,
  SidebarClose,
  SidebarOpen
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { GitCommit } from '@shared/types';

// Vibrant, harmonious palette for branch ribbons on clean light background
const LANE_COLORS = [
  '#3b82f6', // Blue
  '#10b981', // Emerald
  '#8b5cf6', // Violet
  '#f59e0b', // Amber
  '#ef4444', // Red
  '#06b6d4', // Cyan
  '#6366f1', // Indigo
  '#ec4899', // Pink
  '#14b8a6', // Teal
  '#f97316'  // Orange
];

export const CommitGraph: React.FC = () => {
  const { 
    commits, 
    selectedCommit, 
    selectCommit, 
    searchQuery, 
    setSearchQuery,
    checkoutBranch,
    branches,
    setNewBranchModalOpen,
    setCompareModalOpen,
    isCommitDetailsOpen,
    toggleCommitDetails
  } = useGitStore();

  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    commit: GitCommit;
  } | null>(null);

  useEffect(() => {
    const handleClickOutside = () => setContextMenu(null);
    window.addEventListener('click', handleClickOutside);
    window.addEventListener('contextmenu', handleClickOutside);
    return () => {
      window.removeEventListener('click', handleClickOutside);
      window.removeEventListener('contextmenu', handleClickOutside);
    };
  }, []);

  const currentBranch = branches.find(b => b.isCurrent);
  const currentCommitHash = currentBranch?.commitHash;

  const filteredCommits = commits.filter(c => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      c.subject.toLowerCase().includes(q) ||
      c.author.toLowerCase().includes(q) ||
      c.shortHash.toLowerCase().includes(q) ||
      c.refs.some(r => r.name.toLowerCase().includes(q))
    );
  });

  const handleCopyHash = (hash: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleCheckoutCommit = async (commit: GitCommit, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm(`Checkout commit '${commit.shortHash}'?\n"${commit.subject}"\n\nThis will put your repository into 'detached HEAD' state.`)) {
      await checkoutBranch(commit.hash);
    }
  };

  const LANE_WIDTH = 18;
  const ROW_HEIGHT = 40;

  return (
    <div className="flex-1 h-full flex flex-col bg-white overflow-hidden select-none relative">
      {/* Graph Toolbar */}
      <div className="h-11 px-4 border-b border-zinc-200/80 flex items-center justify-between bg-zinc-50/60 backdrop-blur-xs flex-shrink-0">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-md bg-blue-500/10 text-blue-600 flex items-center justify-center">
            <GitCommitIcon className="w-3.5 h-3.5 stroke-[2.2]" />
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="text-xs font-semibold text-zinc-800">Commits</span>
            <span className="px-2 py-0.5 rounded-full bg-zinc-200/70 text-zinc-600 text-[10px] font-mono font-medium">
              {filteredCommits.length}
            </span>
          </div>
        </div>

        {/* Right Side: Search & Details Panel Toggle */}
        <div className="flex items-center space-x-2">
          {/* Commit Search */}
          <div className="relative w-56 md:w-64">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search commits, authors, hashes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-8 pr-7 py-1 text-xs text-zinc-800 placeholder-zinc-400 font-mono bg-white border border-zinc-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-2xs transition-all"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2 top-2 p-0.5 rounded-full hover:bg-zinc-200 text-zinc-400 hover:text-zinc-700 transition-colors"
                title="Clear search"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Toggle Commit Details (Right Panel) Button */}
          <button
            onClick={toggleCommitDetails}
            title={isCommitDetailsOpen ? "Hide commit details (Right side)" : "Show commit details (Right side)"}
            className={`flex items-center space-x-1.5 px-2.5 py-1 text-xs font-medium rounded-lg border shadow-2xs transition-all active:scale-95 ${
              isCommitDetailsOpen 
                ? 'border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 text-zinc-700' 
                : 'border-blue-500/40 bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold'
            }`}
          >
            {isCommitDetailsOpen ? (
              <>
                <SidebarClose className="w-3.5 h-3.5 text-zinc-500 rotate-180" />
                <span className="hidden sm:inline">Hide Details</span>
              </>
            ) : (
              <>
                <SidebarOpen className="w-3.5 h-3.5 text-blue-600 rotate-180" />
                <span>Show Details</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Modern Table Header */}
      <div className="h-7 px-3 bg-zinc-50/90 border-b border-zinc-200/80 flex items-center text-[10px] font-semibold uppercase tracking-wider text-zinc-400 select-none flex-shrink-0">
        <div className="w-28 flex-shrink-0 pl-3">Graph</div>
        <div className="flex-1 min-w-0 pr-4">Description</div>
        <div className="hidden md:block w-32 truncate">Author</div>
        <div className="w-20 text-right pr-2">Date</div>
        <div className="w-40 text-right pr-2">Actions / SHA</div>
      </div>

      {/* Commit List & Topological Graph Table */}
      <div className="flex-1 overflow-y-auto bg-white">
        {filteredCommits.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-400 text-xs p-6">
            <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
              <GitCommitIcon className="w-6 h-6 text-zinc-400 stroke-[1.8]" />
            </div>
            <p className="font-medium text-zinc-600">No commits found</p>
            <p className="text-[11px] text-zinc-400 mt-1">Try adjusting your search query</p>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="mt-3 px-3 py-1 rounded-md text-xs font-medium bg-zinc-100 hover:bg-zinc-200 text-zinc-700 transition-colors"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="min-w-[720px]">
            {filteredCommits.map((commit, index) => {
              const isSelected = selectedCommit?.hash === commit.hash;
              const isCurrentCommit = commit.hash === currentCommitHash;
              const lane = commit.lane || 0;
              const laneColor = LANE_COLORS[lane % LANE_COLORS.length];
              const isMerge = commit.parents.length > 1;

              // Calculate SVG lines to parents with exact pixel alignment
              const parentCurves = commit.parents.map((pHash) => {
                const parentIndex = commits.findIndex(c => c.hash === pHash);
                if (parentIndex === -1) return null;
                const parentCommit = commits[parentIndex];
                const parentLane = parentCommit.lane || 0;
                const parentLaneColor = LANE_COLORS[parentLane % LANE_COLORS.length];

                const startX = 14 + lane * LANE_WIDTH;
                const startY = ROW_HEIGHT / 2;
                const endX = 14 + parentLane * LANE_WIDTH;
                const endY = (parentIndex - index) * ROW_HEIGHT + ROW_HEIGHT / 2;

                const cY1 = startY + Math.min(Math.abs(endY - startY) * 0.5, 25);
                const cY2 = endY - Math.min(Math.abs(endY - startY) * 0.5, 25);

                return (
                  <path
                    key={`${commit.hash}-${pHash}`}
                    d={`M ${startX} ${startY} C ${startX} ${cY1}, ${endX} ${cY2}, ${endX} ${endY}`}
                    fill="none"
                    stroke={lane === parentLane ? laneColor : parentLaneColor}
                    strokeWidth="2"
                    strokeOpacity="0.8"
                  />
                );
              });

              return (
                <div
                  key={commit.hash}
                  onClick={() => selectCommit(commit)}
                  onContextMenu={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectCommit(commit);
                    setContextMenu({
                      x: Math.min(e.clientX, window.innerWidth - 260),
                      y: Math.min(e.clientY, window.innerHeight - 250),
                      commit
                    });
                  }}
                  style={{ height: `${ROW_HEIGHT}px` }}
                  className={`group relative flex items-center px-3 border-b border-zinc-100 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-blue-50/90 text-blue-950 font-medium'
                      : 'hover:bg-zinc-50/80 text-zinc-800'
                  }`}
                >
                  {/* Active selection bar indicator */}
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-600 rounded-r" />
                  )}

                  {/* SVG Graph Lane Column */}
                  <div className="relative flex-shrink-0 w-28 h-full mr-2 pointer-events-none">
                    <svg className="w-full h-full overflow-visible">
                      {/* Vertical line through lane */}
                      <line
                        x1={14 + lane * LANE_WIDTH}
                        y1={0}
                        x2={14 + lane * LANE_WIDTH}
                        y2={ROW_HEIGHT}
                        stroke={laneColor}
                        strokeWidth="2"
                        strokeOpacity="0.35"
                      />

                      {/* Parent curves */}
                      {parentCurves}

                      {/* Selected Outer Aura */}
                      {isSelected && (
                        <circle
                          cx={14 + lane * LANE_WIDTH}
                          cy={ROW_HEIGHT / 2}
                          r="8"
                          fill={laneColor}
                          opacity="0.2"
                        />
                      )}

                      {/* Commit Node Circle */}
                      <circle
                        cx={14 + lane * LANE_WIDTH}
                        cy={ROW_HEIGHT / 2}
                        r={isMerge ? 5.5 : 4.5}
                        fill={laneColor}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />

                      {/* Inner Ring on selected */}
                      {isSelected && (
                        <circle
                          cx={14 + lane * LANE_WIDTH}
                          cy={ROW_HEIGHT / 2}
                          r="6.5"
                          fill="none"
                          stroke={laneColor}
                          strokeWidth="1.5"
                        />
                      )}
                    </svg>
                  </div>

                  {/* Commit Details Row */}
                  <div className="flex-1 flex items-center justify-between min-w-0 pr-2">
                    {/* Message & Ref Badges */}
                    <div className="flex items-center space-x-1.5 min-w-0 pr-4">
                      {/* Ref Badges (branch/tag) */}
                      {commit.refs.map((ref) => {
                        if (ref.type === 'head') return null;
                        const isTag = ref.type === 'tag';
                        const isRemote = ref.type === 'remote-branch';
                        const isMain = ref.name === 'main' || ref.name === 'master';
                        const isDevelop = ref.name === 'develop';
                        const isFeature = ref.name.startsWith('feature/');
                        const isRelease = ref.name.startsWith('release/');
                        const isHotfix = ref.name.startsWith('hotfix/');

                        let badgeStyle = 'bg-zinc-100 text-zinc-700 border-zinc-200';
                        if (isTag) {
                          badgeStyle = 'bg-amber-100/80 text-amber-900 border-amber-300 font-semibold';
                        } else if (isRemote) {
                          badgeStyle = 'bg-zinc-100 text-zinc-600 border-zinc-200';
                        } else if (isMain) {
                          badgeStyle = 'bg-emerald-50 text-emerald-700 border-emerald-300 font-bold';
                        } else if (isDevelop) {
                          badgeStyle = 'bg-blue-50 text-blue-700 border-blue-300 font-bold';
                        } else if (isFeature) {
                          badgeStyle = 'bg-purple-50 text-purple-700 border-purple-300 font-medium';
                        } else if (isRelease) {
                          badgeStyle = 'bg-amber-50 text-amber-800 border-amber-300 font-medium';
                        } else if (isHotfix) {
                          badgeStyle = 'bg-rose-50 text-rose-700 border-rose-300 font-bold';
                        }

                        return (
                          <span
                            key={ref.name}
                            className={`flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] flex-shrink-0 border shadow-2xs ${badgeStyle}`}
                          >
                            {isTag ? <Tag className="w-2.5 h-2.5" /> : <GitBranch className="w-2.5 h-2.5" />}
                            <span>{ref.name}</span>
                          </span>
                        );
                      })}

                      <span className="text-xs font-normal text-zinc-900 truncate">
                        {commit.subject}
                      </span>
                    </div>

                    {/* Author, Time, Right Action Button & Hash Columns */}
                    <div className="flex items-center space-x-2.5 flex-shrink-0 text-xs">
                      {/* Author Column */}
                      <div className="hidden md:flex items-center space-x-1.5 w-32 flex-shrink-0 truncate">
                        <div className="w-4.5 h-4.5 rounded-full bg-zinc-200 text-zinc-600 flex items-center justify-center text-[9px] font-bold uppercase flex-shrink-0">
                          {commit.author.slice(0, 1)}
                        </div>
                        <span className="truncate text-xs text-zinc-600 group-hover:text-zinc-900 font-medium">
                          {commit.author}
                        </span>
                      </div>

                      {/* Relative Date Column */}
                      <span className="w-20 text-right text-[11px] text-zinc-400 font-normal truncate pr-1">
                        {commit.relativeDate}
                      </span>

                      {/* Right Action: Checkout SHA Button */}
                      <div className="flex items-center space-x-1.5 w-36 justify-end">
                        {isCurrentCommit ? (
                          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300 shadow-2xs">
                            <Check className="w-2.5 h-2.5 stroke-[2.5]" />
                            <span>HEAD</span>
                          </span>
                        ) : (
                          <button
                            onClick={(e) => handleCheckoutCommit(commit, e)}
                            title={`Checkout commit ${commit.shortHash} (detached HEAD)`}
                            className="opacity-0 group-hover:opacity-100 inline-flex items-center space-x-1 px-2 py-0.5 text-[11px] font-medium rounded border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 shadow-2xs transition-all active:scale-95"
                          >
                            <GitBranch className="w-3 h-3" />
                            <span>Checkout</span>
                          </button>
                        )}

                        {/* Short Hash Button with 1-click copy */}
                        <button
                          onClick={(e) => handleCopyHash(commit.hash, e)}
                          title="Click to copy full SHA"
                          className="inline-flex items-center space-x-1 px-1.5 py-0.5 text-[11px] font-mono rounded border border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 text-zinc-600 hover:text-zinc-900 shadow-2xs transition-all active:scale-95 flex-shrink-0"
                        >
                          <span>{commit.shortHash}</span>
                          {copiedHash === commit.hash ? (
                            <Check className="w-3 h-3 text-emerald-600" />
                          ) : (
                            <Copy className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 text-zinc-400 transition-opacity" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Commit Right-Click Context Menu */}
      {contextMenu && (
        <div
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          className="fixed z-50 w-64 bg-white/95 backdrop-blur-md border border-zinc-200/90 rounded-xl shadow-lg p-1 text-xs text-zinc-800 animate-in fade-in-50 zoom-in-95 select-none"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="px-2.5 py-1.5 border-b border-zinc-100 flex items-center justify-between text-[11px] font-mono font-medium text-zinc-500 bg-zinc-50/50 rounded-t-lg">
            <div className="flex items-center space-x-1.5 truncate pr-2">
              <GitCommitIcon className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
              <span className="truncate">{contextMenu.commit.shortHash}</span>
            </div>
            <span className="text-[10px] text-zinc-400 truncate max-w-[80px]">{contextMenu.commit.relativeDate}</span>
          </div>

          <div className="py-1 space-y-0.5">
            {/* 1. Checkout SHA */}
            <button
              onClick={() => {
                const c = contextMenu.commit;
                setContextMenu(null);
                handleCheckoutCommit(c);
              }}
              className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-blue-600 hover:text-white text-left transition-colors text-zinc-800 rounded-md group/item font-medium"
            >
              <GitBranch className="w-3.5 h-3.5 text-blue-600 group-hover/item:text-white" />
              <span>Checkout Commit ({contextMenu.commit.shortHash})</span>
            </button>

            {/* 2. Create Branch from this commit */}
            <button
              onClick={() => {
                setNewBranchModalOpen(true);
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-blue-600 hover:text-white text-left transition-colors text-zinc-800 rounded-md group/item"
            >
              <Plus className="w-3.5 h-3.5 text-purple-600 group-hover/item:text-white" />
              <span>Create Branch from Here...</span>
            </button>

            {/* 3. Compare with current branch */}
            <button
              onClick={() => {
                const current = branches.find(b => b.isCurrent)?.name || 'main';
                setCompareModalOpen(true, current, contextMenu.commit.hash);
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-blue-600 hover:text-white text-left transition-colors text-zinc-800 rounded-md group/item"
            >
              <GitCompare className="w-3.5 h-3.5 text-amber-600 group-hover/item:text-white" />
              <span>Compare with HEAD</span>
            </button>

            <div className="border-t border-zinc-100 my-1" />

            {/* 4. Copy SHA */}
            <button
              onClick={() => {
                navigator.clipboard.writeText(contextMenu.commit.hash);
                setCopiedHash(contextMenu.commit.hash);
                setTimeout(() => setCopiedHash(null), 2000);
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-blue-600 hover:text-white text-left transition-colors text-zinc-700 rounded-md group/item"
            >
              <Copy className="w-3.5 h-3.5 text-zinc-400 group-hover/item:text-white" />
              <span>Copy Full SHA</span>
            </button>

            {/* 5. Copy Commit Message */}
            <button
              onClick={() => {
                navigator.clipboard.writeText(contextMenu.commit.subject);
                setContextMenu(null);
              }}
              className="w-full px-2.5 py-1.5 flex items-center space-x-2 hover:bg-blue-600 hover:text-white text-left transition-colors text-zinc-700 rounded-md group/item"
            >
              <FileText className="w-3.5 h-3.5 text-zinc-400 group-hover/item:text-white" />
              <span>Copy Commit Message</span>
            </button>
          </div>
        </div>
      )}

      {/* Floating Right-Edge Tab to Show Details when collapsed */}
      {!isCommitDetailsOpen && (
        <button
          onClick={toggleCommitDetails}
          title="Show commit details (Right side)"
          className="absolute right-0 top-1/2 -translate-y-1/2 z-20 py-3 px-1.5 rounded-l-lg bg-white border-l border-y border-zinc-200/90 shadow-md text-zinc-600 hover:text-blue-600 hover:bg-blue-50 transition-all flex flex-col items-center space-y-1.5 group cursor-pointer"
        >
          <SidebarOpen className="w-4 h-4 text-blue-600 group-hover:scale-110 transition-transform rotate-180" />
          <span className="text-[10px] [writing-mode:vertical-lr] font-semibold text-zinc-500 group-hover:text-blue-600 tracking-tight">
            Commit Details
          </span>
        </button>
      )}
    </div>
  );
};
