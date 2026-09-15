import React, { useState, useEffect } from 'react';
import { 
  X, 
  ArrowLeftRight, 
  GitBranch as GitBranchIcon, 
  GitCommit as GitCommitIcon, 
  FileText, 
  Search, 
  Loader2, 
  Check, 
  ChevronRight, 
  Copy, 
  ExternalLink,
  Plus,
  Minus,
  Columns,
  AlignJustify
} from 'lucide-react';
import { useGitStore } from '../stores/useGitStore';
import { GitBranchCompareFile, GitCommit } from '@shared/types';

export const BranchCompareModal: React.FC = () => {
  const {
    isCompareModalOpen,
    compareBaseBranch,
    compareSourceBranch,
    compareSummary,
    selectedCompareFile,
    compareFileDiff,
    isComparing,
    compareError,
    branches,
    diffViewMode,
    setDiffViewMode,
    setCompareModalOpen,
    setCompareBranches,
    swapCompareBranches,
    selectCompareFile
  } = useGitStore();

  const [activeTab, setActiveTab] = useState<'files' | 'commits'>('files');
  const [fileFilter, setFileFilter] = useState('');
  const [copiedFile, setCopiedFile] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCompareModalOpen) {
        setCompareModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCompareModalOpen, setCompareModalOpen]);

  if (!isCompareModalOpen) return null;

  const localBranches = branches.filter(b => !b.isRemote);
  const branchNames = Array.from(new Set(localBranches.map(b => b.name)));
  if (branches.length > 0 && branchNames.length === 0) {
    branches.forEach(b => branchNames.push(b.name));
  }

  const filteredFiles = (compareSummary?.files || []).filter(f => 
    f.path.toLowerCase().includes(fileFilter.toLowerCase())
  );

  const handleCopyPath = (path: string) => {
    navigator.clipboard.writeText(path);
    setCopiedFile(true);
    setTimeout(() => setCopiedFile(false), 1500);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'added':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-950 text-emerald-400 border border-emerald-800/80">A</span>;
      case 'deleted':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-950 text-rose-400 border border-rose-800/80">D</span>;
      case 'renamed':
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-sky-950 text-sky-400 border border-sky-800/80">R</span>;
      default:
        return <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-950 text-amber-400 border border-amber-800/80">M</span>;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-150">
      <div className="w-[96vw] max-w-6xl h-[88vh] bg-panel border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden text-zinc-100 animate-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="px-5 py-3 border-b border-border bg-panel-subtle flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-950/80 border border-indigo-800/80 flex items-center justify-center text-indigo-400 shadow-sm">
              <ArrowLeftRight className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-100 flex items-center space-x-2">
                <span>Branch-to-Branch Comparison</span>
                <span className="text-[11px] font-normal text-zinc-400 font-mono">
                  ({compareBaseBranch} ← {compareSourceBranch})
                </span>
              </h2>
              <p className="text-xs text-zinc-400">
                Compare differing commits and inspect file-by-file diffs between two branches.
              </p>
            </div>
          </div>

          <button
            onClick={() => setCompareModalOpen(false)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Branch Selectors & Metrics Toolbar */}
        <div className="px-5 py-3 border-b border-border bg-panel flex flex-wrap items-center justify-between gap-3">
          {/* Pickers & Swap Direction */}
          <div className="flex items-center space-x-2">
            {/* Target Branch Picker */}
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider mb-0.5">
                Target (Base) Branch
              </span>
              <div className="relative flex items-center">
                <GitBranchIcon className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 pointer-events-none" />
                <select
                  value={compareBaseBranch}
                  onChange={(e) => setCompareBranches(e.target.value, compareSourceBranch)}
                  className="pl-8 pr-7 py-1.5 bg-zinc-900 border border-border rounded-md text-xs font-mono text-zinc-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {branchNames.map(b => (
                    <option key={`base-${b}`} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Swap Direction Button */}
            <div className="pt-4">
              <button
                onClick={() => swapCompareBranches()}
                title="Swap comparison direction"
                className="p-1.5 rounded-md bg-zinc-800/80 hover:bg-zinc-800 border border-border text-zinc-300 hover:text-white hover:border-indigo-500 transition-all active:scale-95"
              >
                <ArrowLeftRight className="w-4 h-4 text-indigo-400" />
              </button>
            </div>

            {/* Source Branch Picker */}
            <div className="flex flex-col">
              <span className="text-[10px] font-medium text-zinc-400 uppercase tracking-wider mb-0.5">
                Source (Compare) Branch
              </span>
              <div className="relative flex items-center">
                <GitBranchIcon className="w-3.5 h-3.5 text-indigo-400 absolute left-2.5 pointer-events-none" />
                <select
                  value={compareSourceBranch}
                  onChange={(e) => setCompareBranches(compareBaseBranch, e.target.value)}
                  className="pl-8 pr-7 py-1.5 bg-zinc-900 border border-border rounded-md text-xs font-mono text-zinc-200 focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  {branchNames.map(b => (
                    <option key={`src-${b}`} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Quick Metrics Bar */}
          {compareSummary && !isComparing && (
            <div className="flex items-center space-x-2 text-xs">
              <div className="flex items-center space-x-1 px-2 py-1 rounded bg-zinc-900 border border-border">
                <span className="text-zinc-400">Ahead:</span>
                <span className="font-semibold text-emerald-400 font-mono">+{compareSummary.stats.ahead}</span>
              </div>
              <div className="flex items-center space-x-1 px-2 py-1 rounded bg-zinc-900 border border-border">
                <span className="text-zinc-400">Behind:</span>
                <span className="font-semibold text-amber-400 font-mono">-{compareSummary.stats.behind}</span>
              </div>
              <div className="flex items-center space-x-1 px-2 py-1 rounded bg-zinc-900 border border-border">
                <span className="text-zinc-400">Files:</span>
                <span className="font-semibold text-zinc-200 font-mono">{compareSummary.stats.filesChanged}</span>
              </div>
              <div className="flex items-center space-x-1 px-2 py-1 rounded bg-zinc-900 border border-border font-mono text-[11px]">
                <span className="text-emerald-400 font-semibold">+{compareSummary.stats.additions}</span>
                <span className="text-zinc-500">/</span>
                <span className="text-rose-400 font-semibold">-{compareSummary.stats.deletions}</span>
              </div>
            </div>
          )}
        </div>

        {/* Modal Body: Two Columns */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Column: Changed Files / Differing Commits */}
          <div className="w-80 md:w-96 border-r border-border flex flex-col bg-panel-subtle flex-shrink-0">
            {/* Tabs Header */}
            <div className="flex border-b border-border bg-panel">
              <button
                onClick={() => setActiveTab('files')}
                className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${
                  activeTab === 'files'
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-950/20'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Changed Files ({compareSummary?.files.length || 0})
              </button>
              <button
                onClick={() => setActiveTab('commits')}
                className={`flex-1 py-2 text-xs font-medium text-center border-b-2 transition-colors ${
                  activeTab === 'commits'
                    ? 'border-indigo-500 text-indigo-400 bg-indigo-950/20'
                    : 'border-transparent text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Commits ({compareSummary?.aheadCommits.length || 0})
              </button>
            </div>

            {/* Content for Tabs */}
            {isComparing ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-zinc-400">
                <Loader2 className="w-6 h-6 text-indigo-400 animate-spin mb-2" />
                <span className="text-xs">Computing branch diff...</span>
              </div>
            ) : compareError ? (
              <div className="p-4 text-xs text-rose-400 bg-rose-950/30 border border-rose-900/50 m-3 rounded-lg">
                {compareError}
              </div>
            ) : activeTab === 'files' ? (
              /* Files Tab */
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Search Filter */}
                <div className="p-2 border-b border-border bg-panel">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      placeholder="Filter files..."
                      value={fileFilter}
                      onChange={(e) => setFileFilter(e.target.value)}
                      className="w-full pl-8 pr-2 py-1.5 bg-zinc-900 border border-border rounded text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                </div>

                {/* File List */}
                <div className="flex-1 overflow-y-auto divide-y divide-border/40">
                  {filteredFiles.length === 0 ? (
                    <div className="p-6 text-center text-xs text-zinc-500">
                      {compareSummary?.files.length === 0 
                        ? 'No file differences found between branches.'
                        : 'No files match your filter.'}
                    </div>
                  ) : (
                    filteredFiles.map((file) => {
                      const isSelected = selectedCompareFile?.path === file.path;
                      return (
                        <div
                          key={file.path}
                          onClick={() => selectCompareFile(file)}
                          className={`flex items-center justify-between px-3 py-2 text-xs cursor-pointer transition-colors ${
                            isSelected
                              ? 'bg-zinc-800 text-zinc-100 font-medium'
                              : 'text-zinc-300 hover:bg-zinc-800/60'
                          }`}
                        >
                          <div className="flex items-center space-x-2 min-w-0 pr-2">
                            {getStatusBadge(file.status)}
                            <span className="truncate font-mono text-[11px]" title={file.path}>
                              {file.path}
                            </span>
                          </div>
                          <div className="flex items-center space-x-1 font-mono text-[10px] flex-shrink-0">
                            {file.additions > 0 && (
                              <span className="text-emerald-400">+{file.additions}</span>
                            )}
                            {file.deletions > 0 && (
                              <span className="text-rose-400">-{file.deletions}</span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            ) : (
              /* Commits Tab */
              <div className="flex-1 overflow-y-auto divide-y divide-border/40">
                {(!compareSummary?.aheadCommits || compareSummary.aheadCommits.length === 0) ? (
                  <div className="p-6 text-center text-xs text-zinc-500">
                    No commits in {compareSourceBranch} that differ from {compareBaseBranch}.
                  </div>
                ) : (
                  compareSummary.aheadCommits.map((commit) => (
                    <div key={commit.hash} className="p-3 hover:bg-zinc-800/50 transition-colors">
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-mono text-[11px] text-indigo-400 bg-indigo-950/60 px-1.5 py-0.5 rounded border border-indigo-900/60">
                          {commit.shortHash}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          {commit.relativeDate}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-200 font-medium line-clamp-2 mb-1">
                        {commit.subject}
                      </div>
                      <div className="text-[11px] text-zinc-400">
                        {commit.author}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Right Column: File Diff Viewer */}
          <div className="flex-1 flex flex-col bg-panel overflow-hidden">
            {selectedCompareFile ? (
              <>
                {/* Diff Viewer Toolbar */}
                <div className="px-4 py-2 border-b border-border bg-panel-subtle flex items-center justify-between">
                  <div className="flex items-center space-x-2 min-w-0 pr-2">
                    {getStatusBadge(selectedCompareFile.status)}
                    <span className="font-mono text-xs text-zinc-200 truncate" title={selectedCompareFile.path}>
                      {selectedCompareFile.path}
                    </span>
                    <button
                      onClick={() => handleCopyPath(selectedCompareFile.path)}
                      title="Copy file path"
                      className="p-1 rounded hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors"
                    >
                      {copiedFile ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* View Mode Switcher */}
                    <div className="flex items-center bg-zinc-900 p-0.5 rounded border border-border text-xs">
                      <button
                        onClick={() => setDiffViewMode('unified')}
                        className={`flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] ${
                          diffViewMode === 'unified'
                            ? 'bg-zinc-800 text-white font-medium'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <AlignJustify className="w-3 h-3" />
                        <span>Unified</span>
                      </button>
                      <button
                        onClick={() => setDiffViewMode('split')}
                        className={`flex items-center space-x-1 px-2 py-0.5 rounded text-[11px] ${
                          diffViewMode === 'split'
                            ? 'bg-zinc-800 text-white font-medium'
                            : 'text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <Columns className="w-3 h-3" />
                        <span>Split</span>
                      </button>
                    </div>

                    {/* Stats Pill */}
                    <div className="font-mono text-xs px-2 py-1 rounded bg-zinc-900 border border-border flex items-center space-x-1">
                      <span className="text-emerald-400">+{selectedCompareFile.additions}</span>
                      <span className="text-zinc-600">/</span>
                      <span className="text-rose-400">-{selectedCompareFile.deletions}</span>
                    </div>
                  </div>
                </div>

                {/* Diff Viewer Content */}
                <div className="flex-1 overflow-auto font-mono text-[11px] leading-relaxed p-2 bg-[#090a0f]">
                  {!compareFileDiff ? (
                    <div className="h-full flex items-center justify-center text-zinc-500">
                      <Loader2 className="w-4 h-4 animate-spin text-indigo-400 mr-2" />
                      <span>Loading file diff...</span>
                    </div>
                  ) : compareFileDiff.hunks.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-zinc-500">
                      <span>No text changes or binary file modified.</span>
                    </div>
                  ) : (
                    compareFileDiff.hunks.map((hunk, hunkIdx) => (
                      <div key={hunkIdx} className="mb-4 rounded border border-border/60 overflow-hidden bg-panel/60">
                        {/* Hunk Header */}
                        <div className="px-3 py-1 bg-zinc-900/90 text-indigo-300 text-[10px] border-b border-border/60 select-none">
                          {hunk.header}
                        </div>

                        {/* Diff Lines */}
                        <div className="divide-y divide-border/20">
                          {hunk.lines.map((line, lineIdx) => {
                            const isAdd = line.type === 'add';
                            const isDel = line.type === 'delete';
                            return (
                              <div
                                key={lineIdx}
                                className={`flex items-stretch hover:bg-white/[0.02] ${
                                  isAdd
                                    ? 'bg-emerald-950/20 text-emerald-300'
                                    : isDel
                                    ? 'bg-rose-950/20 text-rose-300'
                                    : 'text-zinc-300'
                                }`}
                              >
                                {/* Line Numbers Gutters */}
                                <div className="w-10 text-right pr-2 py-0.5 select-none text-zinc-600 text-[10px] border-r border-border/40 bg-zinc-950/40">
                                  {line.oldLineNumber || ''}
                                </div>
                                <div className="w-10 text-right pr-2 py-0.5 select-none text-zinc-600 text-[10px] border-r border-border/40 bg-zinc-950/40">
                                  {line.newLineNumber || ''}
                                </div>

                                {/* Indicator (+, -) */}
                                <div className="w-6 text-center py-0.5 select-none font-bold">
                                  {isAdd ? '+' : isDel ? '-' : ' '}
                                </div>

                                {/* Line Text */}
                                <div className="flex-1 py-0.5 px-2 overflow-x-auto whitespace-pre">
                                  {line.content}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center p-8 text-center text-zinc-500">
                <FileText className="w-10 h-10 stroke-[1.2] mb-2 text-zinc-600" />
                <p className="text-xs">Select a changed file from the left to preview the detailed diff.</p>
              </div>
            )}
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-2.5 border-t border-border bg-panel-subtle flex items-center justify-between text-xs text-zinc-400">
          <div>
            Showing comparison of branch <strong className="text-zinc-200">{compareSourceBranch}</strong> into <strong className="text-zinc-200">{compareBaseBranch}</strong>
          </div>
          <button
            onClick={() => setCompareModalOpen(false)}
            className="px-4 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 font-medium transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
