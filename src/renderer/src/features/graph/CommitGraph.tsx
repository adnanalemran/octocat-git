import React, { useState } from 'react';
import { 
  GitCommit as GitCommitIcon, 
  Search, 
  Copy, 
  Check, 
  GitBranch, 
  Tag, 
  Clock, 
  User, 
  Filter
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { GitCommit } from '@shared/types';

// Palette for branch ribbons in Linear / Vercel style
const LANE_COLORS = [
  '#6366f1', // Indigo
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#f43f5e', // Rose
  '#a855f7', // Purple
  '#14b8a6', // Teal
  '#f97316'  // Orange
];

export const CommitGraph: React.FC = () => {
  const { commits, selectedCommit, selectCommit, searchQuery, setSearchQuery } = useGitStore();
  const [copiedHash, setCopiedHash] = useState<string | null>(null);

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

  const handleCopyHash = (hash: string, e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(hash);
    setCopiedHash(hash);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const LANE_WIDTH = 18;
  const ROW_HEIGHT = 44;

  return (
    <div className="flex-1 h-full flex flex-col bg-background overflow-hidden">
      {/* Graph Toolbar */}
      <div className="h-10 px-4 border-b border-border flex items-center justify-between bg-panel/50 backdrop-blur-md select-none">
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5 text-xs font-semibold text-zinc-300">
            <GitCommitIcon className="w-4 h-4 text-indigo-400" />
            <span>Commits ({filteredCommits.length})</span>
          </div>
        </div>

        {/* Commit Search */}
        <div className="relative w-64">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2" />
          <input
            type="text"
            placeholder="Search commits, authors, hashes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1 bg-zinc-900 border border-border rounded-md text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
      </div>

      {/* Commit List & Topological Graph Table */}
      <div className="flex-1 overflow-y-auto">
        {filteredCommits.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 text-xs">
            <GitCommitIcon className="w-8 h-8 text-zinc-600 mb-2 stroke-[1.5]" />
            <p>No commits found matching the filter</p>
          </div>
        ) : (
          <div className="min-w-[650px]">
            {filteredCommits.map((commit, index) => {
              const isSelected = selectedCommit?.hash === commit.hash;
              const lane = commit.lane || 0;
              const laneColor = LANE_COLORS[lane % LANE_COLORS.length];
              const isMerge = commit.parents.length > 1;

              // Calculate SVG lines to parents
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

                const cY1 = startY + Math.min(Math.abs(endY - startY) * 0.5, 30);
                const cY2 = endY - Math.min(Math.abs(endY - startY) * 0.5, 30);

                return (
                  <path
                    key={`${commit.hash}-${pHash}`}
                    d={`M ${startX} ${startY} C ${startX} ${cY1}, ${endX} ${cY2}, ${endX} ${endY}`}
                    fill="none"
                    stroke={lane === parentLane ? laneColor : parentLaneColor}
                    strokeWidth="2"
                    strokeOpacity="0.75"
                  />
                );
              });

              return (
                <div
                  key={commit.hash}
                  onClick={() => selectCommit(commit)}
                  className={`group relative flex items-center h-[44px] px-3 border-b border-border/40 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-indigo-950/40 text-white'
                      : 'hover:bg-zinc-900/60 text-zinc-300'
                  }`}
                >
                  {/* Active selection bar */}
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-indigo-500 shadow-glow" />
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
                        strokeOpacity="0.4"
                      />

                      {/* Parent curves */}
                      {parentCurves}

                      {/* Commit Node Circle */}
                      <circle
                        cx={14 + lane * LANE_WIDTH}
                        cy={ROW_HEIGHT / 2}
                        r={isMerge ? 5.5 : 4.5}
                        fill={laneColor}
                        stroke="#090a0f"
                        strokeWidth="2"
                      />

                      {/* Pulse ring on selected */}
                      {isSelected && (
                        <circle
                          cx={14 + lane * LANE_WIDTH}
                          cy={ROW_HEIGHT / 2}
                          r="7"
                          fill="none"
                          stroke={laneColor}
                          strokeWidth="1.5"
                          opacity="0.8"
                        />
                      )}
                    </svg>
                  </div>

                  {/* Commit Details Row */}
                  <div className="flex-1 flex items-center justify-between min-w-0 pr-2">
                    {/* Message & Ref Badges */}
                    <div className="flex items-center space-x-2 min-w-0 pr-4">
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

                        let badgeStyle = 'bg-indigo-950/80 text-indigo-300 border-indigo-700/80';
                        if (isTag) {
                          badgeStyle = 'bg-amber-950/60 text-amber-300 border-amber-800/80';
                        } else if (isRemote) {
                          badgeStyle = 'bg-zinc-800 text-zinc-300 border-zinc-700';
                        } else if (isMain) {
                          badgeStyle = 'bg-emerald-950/90 text-emerald-300 border-emerald-700/80 font-bold';
                        } else if (isDevelop) {
                          badgeStyle = 'bg-indigo-950/90 text-indigo-300 border-indigo-700/80 font-bold';
                        } else if (isFeature) {
                          badgeStyle = 'bg-purple-950/90 text-purple-300 border-purple-700/80';
                        } else if (isRelease) {
                          badgeStyle = 'bg-amber-950/90 text-amber-300 border-amber-700/80';
                        } else if (isHotfix) {
                          badgeStyle = 'bg-rose-950/90 text-rose-300 border-rose-700/80 font-semibold';
                        }

                        return (
                          <span
                            key={ref.name}
                            className={`flex items-center space-x-1 px-1.5 py-0.5 rounded text-[10px] font-medium flex-shrink-0 border ${badgeStyle}`}
                          >
                            {isTag ? <Tag className="w-2.5 h-2.5" /> : <GitBranch className="w-2.5 h-2.5" />}
                            <span>{ref.name}</span>
                          </span>
                        );
                      })}

                      <span className="text-xs font-normal truncate group-hover:text-zinc-100">
                        {commit.subject}
                      </span>
                    </div>

                    {/* Author, Time & Hash */}
                    <div className="flex items-center space-x-4 flex-shrink-0 text-xs text-zinc-400">
                      {/* Author */}
                      <span className="hidden md:inline-block max-w-[130px] truncate text-zinc-400 group-hover:text-zinc-300">
                        {commit.author}
                      </span>

                      {/* Relative Date */}
                      <span className="w-20 text-right text-[11px] text-zinc-500 font-normal">
                        {commit.relativeDate}
                      </span>

                      {/* Short Hash with one-click copy */}
                      <button
                        onClick={(e) => handleCopyHash(commit.hash, e)}
                        title="Copy full SHA"
                        className="flex items-center space-x-1 px-1.5 py-0.5 rounded bg-zinc-900/80 hover:bg-zinc-800 border border-border text-[11px] font-mono text-zinc-400 hover:text-zinc-200 transition-colors"
                      >
                        <span>{commit.shortHash}</span>
                        {copiedHash === commit.hash ? (
                          <Check className="w-2.5 h-2.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
