import React, { useState, useMemo, useRef, useEffect } from 'react';
import { 
  GitCompare, 
  X, 
  ArrowLeftRight, 
  Search, 
  FileText, 
  GitCommit as GitCommitIcon, 
  Columns, 
  Rows, 
  Copy, 
  Check, 
  Loader2, 
  AlertCircle, 
  ArrowUp, 
  ArrowDown, 
  FolderGit2,
  FileCode,
  CheckCircle2
} from 'lucide-react';
import { useGitStore } from '../stores/useGitStore';
import { GitBranchCompareFile, GitCommit } from '@shared/types';

export const BranchCompareModal: React.FC = () => {
  const {
    isCompareModalOpen,
    setCompareModalOpen,
    branches,
    compareBaseBranch,
    compareSourceBranch,
    compareSummary,
    selectedCompareFile,
    compareFileDiff,
    isComparing,
    compareError,
    setCompareBranches,
    swapCompareBranches,
    selectCompareFile,
    diffViewMode,
    setDiffViewMode
  } = useGitStore();

  const [activeTab, setActiveTab] = useState<'files' | 'commits'>('files');
  const [fileSearch, setFileSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'modified' | 'added' | 'deleted' | 'renamed'>('all');
  const [copied, setCopied] = useState(false);

  // Resizable panel splitter state
  const [leftPanelWidth, setLeftPanelWidth] = useState(380);
  const isDraggingRef = useRef(false);

  // Available unique local and remote branches
  const availableBranches = useMemo(() => {
    const list = branches.map(b => b.name);
    return Array.from(new Set(list));
  }, [branches]);

  // Handle panel resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const modalEl = document.getElementById('branch-compare-modal-content');
      if (!modalEl) return;
      const rect = modalEl.getBoundingClientRect();
      const newWidth = e.clientX - rect.left;
      if (newWidth >= 280 && newWidth <= 650) {
        setLeftPanelWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      document.body.style.cursor = 'default';
      document.body.style.userSelect = 'auto';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  if (!isCompareModalOpen) return null;

  // Filter changed files
  const filteredFiles = (compareSummary?.files || []).filter(f => {
    const matchesSearch = f.path.toLowerCase().includes(fileSearch.toLowerCase());
    const matchesStatus = statusFilter === 'all' || f.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // All differing commits
  const aheadCommits = compareSummary?.aheadCommits || [];
  const behindCommits = compareSummary?.behindCommits || [];
  const totalCommitsCount = aheadCommits.length + behindCommits.length;

  const handleCopyDiff = () => {
    if (!compareFileDiff) return;
    const text = compareFileDiff.hunks
      .map(h => h.lines.map(l => (l.type === 'add' ? '+' : l.type === 'delete' ? '-' : ' ') + l.content).join('\n'))
      .join('\n');
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'added':
        return <span className="w-4 h-4 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center justify-center">A</span>;
      case 'deleted':
        return <span className="w-4 h-4 rounded bg-rose-100 text-rose-800 text-[10px] font-bold flex items-center justify-center">D</span>;
      case 'modified':
        return <span className="w-4 h-4 rounded bg-amber-100 text-amber-800 text-[10px] font-bold flex items-center justify-center">M</span>;
      case 'renamed':
        return <span className="w-4 h-4 rounded bg-purple-100 text-purple-800 text-[10px] font-bold flex items-center justify-center">R</span>;
      default:
        return <span className="w-4 h-4 rounded bg-zinc-100 text-zinc-800 text-[10px] font-bold flex items-center justify-center">M</span>;
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 select-none animate-in fade-in-20"
      onClick={() => setCompareModalOpen(false)}
    >
      <div 
        id="branch-compare-modal-content"
        className="w-[96vw] max-w-6xl h-[88vh] bg-white border border-zinc-200 rounded-xl shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-95 select-text"
        onClick={(e) => e.stopPropagation()}
      >
        {/* TOP HEADER: Branch Selectors, Swap Direction & Metrics */}
        <div className="px-6 py-3.5 border-b border-zinc-200 bg-[#fafafa] flex flex-col space-y-3 flex-shrink-0 select-none">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-white">
                <GitCompare className="w-4 h-4 text-white" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-zinc-900 flex items-center space-x-2">
                  <span>Branch Comparison & Diff</span>
                  {isComparing && <Loader2 className="w-3.5 h-3.5 text-zinc-400 animate-spin" />}
                </h3>
                <p className="text-[11px] text-zinc-500">
                  Compare commits and code modifications across any two Git branches
                </p>
              </div>
            </div>

            <button
              onClick={() => setCompareModalOpen(false)}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-200/60 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Branch Selectors & Direction Swap Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-lg border border-zinc-200">
            <div className="flex items-center space-x-3 flex-1 min-w-[500px]">
              {/* Target / Base Branch */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Target Branch (Base)
                  </label>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-600 font-mono">
                    Reference
                  </span>
                </div>
                <select
                  value={compareBaseBranch}
                  onChange={(e) => setCompareBranches(e.target.value, compareSourceBranch)}
                  className="w-full px-2.5 py-1.5 bg-white border border-zinc-300 rounded-md text-xs font-mono font-medium text-zinc-900 focus:outline-none focus:border-zinc-500 shadow-xs"
                >
                  {availableBranches.map(b => (
                    <option key={`base-${b}`} value={b}>{b}</option>
                  ))}
                </select>
              </div>

              {/* Swap Direction Button */}
              <div className="pt-4 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => swapCompareBranches()}
                  title="Swap comparison direction"
                  className="p-2 rounded-lg bg-zinc-100 border border-zinc-200 hover:bg-zinc-200 hover:border-zinc-300 text-zinc-700 transition-all flex items-center justify-center group active:scale-95 shadow-xs"
                >
                  <ArrowLeftRight className="w-4 h-4 text-zinc-600 group-hover:text-zinc-900 group-hover:rotate-180 transition-transform duration-300" />
                </button>
              </div>

              {/* Source / Compare Branch */}
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] font-semibold uppercase tracking-wider text-purple-700">
                    Source Branch (Compare)
                  </label>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-purple-50 text-purple-700 font-mono font-semibold border border-purple-200">
                    Changes
                  </span>
                </div>
                <select
                  value={compareSourceBranch}
                  onChange={(e) => setCompareBranches(compareBaseBranch, e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-white border border-purple-300 rounded-md text-xs font-mono font-medium text-zinc-900 focus:outline-none focus:border-purple-600 shadow-xs"
                >
                  {availableBranches.map(b => (
                    <option key={`compare-${b}`} value={b}>{b}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Quick Summary Pill Badges */}
            <div className="flex items-center space-x-2 text-xs font-mono">
              <span 
                title="Commits in source that are not in target"
                className="px-2 py-1 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 flex items-center space-x-1"
              >
                <ArrowUp className="w-3 h-3 text-emerald-600" />
                <span>{compareSummary?.stats.aheadCount || 0} ahead</span>
              </span>

              <span 
                title="Commits in target that are not in source"
                className="px-2 py-1 rounded bg-blue-50 text-blue-800 border border-blue-200 flex items-center space-x-1"
              >
                <ArrowDown className="w-3 h-3 text-blue-600" />
                <span>{compareSummary?.stats.behindCount || 0} behind</span>
              </span>

              <span 
                title="Total modified, added, and deleted files"
                className="px-2 py-1 rounded bg-zinc-100 text-zinc-800 border border-zinc-200"
              >
                {compareSummary?.stats.filesCount || 0} files
              </span>

              {Boolean(compareSummary?.stats.additions || compareSummary?.stats.deletions) && (
                <span className="px-2 py-1 rounded bg-zinc-50 border border-zinc-200 flex items-center space-x-1.5">
                  <span className="text-emerald-700 font-semibold">+{compareSummary?.stats.additions || 0}</span>
                  <span className="text-rose-700 font-semibold">-{compareSummary?.stats.deletions || 0}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Global Compare Error Banner */}
        {compareError && (
          <div className="px-6 py-2 bg-rose-50 border-b border-rose-200 flex items-center space-x-2 text-xs text-rose-800">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{compareError}</span>
          </div>
        )}

        {/* MAIN SPLIT VIEW (Files / Commits list on Left, File Diff on Right) */}
        <div className="flex-1 flex overflow-hidden">
          {/* LEFT PANEL */}
          <div 
            style={{ width: `${leftPanelWidth}px` }} 
            className="h-full border-r border-zinc-200 flex flex-col bg-[#fcfcfc] flex-shrink-0 overflow-hidden"
          >
            {/* Navigation Tabs: Files vs Commits */}
            <div className="flex items-center border-b border-zinc-200 bg-zinc-50/70 px-3 text-xs font-medium select-none flex-shrink-0">
              <button
                onClick={() => setActiveTab('files')}
                className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 transition-colors ${
                  activeTab === 'files'
                    ? 'border-zinc-900 text-zinc-900 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Changed Files</span>
                <span className="px-1.5 py-0.2 rounded-full bg-zinc-200 text-zinc-700 text-[10px]">
                  {compareSummary?.files.length || 0}
                </span>
              </button>

              <button
                onClick={() => setActiveTab('commits')}
                className={`py-2.5 px-3 border-b-2 flex items-center space-x-1.5 transition-colors ${
                  activeTab === 'commits'
                    ? 'border-zinc-900 text-zinc-900 font-semibold'
                    : 'border-transparent text-zinc-500 hover:text-zinc-800'
                }`}
              >
                <GitCommitIcon className="w-3.5 h-3.5" />
                <span>Differing Commits</span>
                <span className="px-1.5 py-0.2 rounded-full bg-zinc-200 text-zinc-700 text-[10px]">
                  {totalCommitsCount}
                </span>
              </button>
            </div>

            {/* TAB CONTENT: CHANGED FILES */}
            {activeTab === 'files' && (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* File Search & Category Filter */}
                <div className="p-2.5 border-b border-zinc-200 bg-white space-y-2 flex-shrink-0 select-none">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-2" />
                    <input
                      type="text"
                      placeholder="Filter files..."
                      value={fileSearch}
                      onChange={(e) => setFileSearch(e.target.value)}
                      className="w-full pl-8 pr-3 py-1.5 bg-zinc-50 border border-zinc-200 rounded text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-400 font-mono"
                    />
                  </div>

                  {/* Status Pills */}
                  <div className="flex items-center space-x-1 text-[10px]">
                    {(['all', 'modified', 'added', 'deleted', 'renamed'] as const).map(status => (
                      <button
                        key={status}
                        onClick={() => setStatusFilter(status)}
                        className={`px-2 py-0.5 rounded capitalize transition-colors ${
                          statusFilter === status
                            ? 'bg-zinc-900 text-white font-semibold'
                            : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>

                {/* File List */}
                <div className="flex-1 overflow-y-auto divide-y divide-zinc-100">
                  {isComparing ? (
                    <div className="p-8 text-center text-xs text-zinc-400 flex flex-col items-center justify-center space-y-2">
                      <Loader2 className="w-5 h-5 text-zinc-400 animate-spin" />
                      <span>Comparing branch changes...</span>
                    </div>
                  ) : filteredFiles.length === 0 ? (
                    <div className="p-8 text-center text-xs text-zinc-400">
                      No files changed between these branches.
                    </div>
                  ) : (
                    filteredFiles.map(file => {
                      const isSelected = selectedCompareFile?.path === file.path;
                      const parts = file.path.split('/');
                      const fileName = parts.pop();
                      const dirPath = parts.join('/');

                      return (
                        <div
                          key={file.path}
                          onClick={() => selectCompareFile(file)}
                          className={`flex items-center justify-between px-3 py-2 text-xs transition-colors cursor-pointer select-none ${
                            isSelected
                              ? 'bg-zinc-200/80 text-zinc-900 font-medium'
                              : 'hover:bg-zinc-100/70 text-zinc-700'
                          }`}
                        >
                          <div className="flex items-center space-x-2.5 truncate min-w-0 pr-2">
                            {getStatusBadge(file.status)}
                            <div className="truncate min-w-0">
                              <p className="font-mono text-xs truncate text-zinc-900 font-medium">{fileName}</p>
                              {dirPath && (
                                <p className="font-mono text-[10px] text-zinc-400 truncate">{dirPath}/</p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center space-x-1.5 flex-shrink-0 font-mono text-[10px]">
                            {file.additions > 0 && (
                              <span className="text-emerald-700 font-semibold">+{file.additions}</span>
                            )}
                            {file.deletions > 0 && (
                              <span className="text-rose-700 font-semibold">-{file.deletions}</span>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            )}

            {/* TAB CONTENT: DIFFERING COMMITS */}
            {activeTab === 'commits' && (
              <div className="flex-1 overflow-y-auto p-2 space-y-3">
                {/* Ahead Commits */}
                <div>
                  <div className="px-2 py-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-emerald-800 bg-emerald-50 rounded border border-emerald-200 mb-1.5">
                    <span className="flex items-center space-x-1">
                      <ArrowUp className="w-3 h-3 text-emerald-600" />
                      <span>Ahead Commits ({aheadCommits.length})</span>
                    </span>
                    <span className="text-[9px] text-emerald-700 font-normal">In Source only</span>
                  </div>

                  {aheadCommits.length === 0 ? (
                    <div className="px-3 py-2 text-[11px] text-zinc-400 italic">No ahead commits</div>
                  ) : (
                    aheadCommits.map(c => (
                      <div key={c.hash} className="p-2 mb-1 rounded bg-white border border-zinc-200 hover:border-zinc-300 text-xs transition-colors">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10px] px-1 rounded bg-zinc-100 text-zinc-700 font-semibold">
                            {c.shortHash}
                          </span>
                          <span className="text-[10px] text-zinc-400">{c.relativeDate}</span>
                        </div>
                        <p className="text-zinc-900 font-medium text-xs line-clamp-1">{c.subject}</p>
                        <p className="text-[10px] text-zinc-400 mt-1">{c.author}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Behind Commits */}
                <div>
                  <div className="px-2 py-1 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-blue-800 bg-blue-50 rounded border border-blue-200 mb-1.5">
                    <span className="flex items-center space-x-1">
                      <ArrowDown className="w-3 h-3 text-blue-600" />
                      <span>Behind Commits ({behindCommits.length})</span>
                    </span>
                    <span className="text-[9px] text-blue-700 font-normal">In Target only</span>
                  </div>

                  {behindCommits.length === 0 ? (
                    <div className="px-3 py-2 text-[11px] text-zinc-400 italic">No behind commits</div>
                  ) : (
                    behindCommits.map(c => (
                      <div key={c.hash} className="p-2 mb-1 rounded bg-white border border-zinc-200 hover:border-zinc-300 text-xs transition-colors">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-mono text-[10px] px-1 rounded bg-zinc-100 text-zinc-700 font-semibold">
                            {c.shortHash}
                          </span>
                          <span className="text-[10px] text-zinc-400">{c.relativeDate}</span>
                        </div>
                        <p className="text-zinc-900 font-medium text-xs line-clamp-1">{c.subject}</p>
                        <p className="text-[10px] text-zinc-400 mt-1">{c.author}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* DRAGGABLE RESIZER HANDLE */}
          <div
            onMouseDown={(e) => {
              e.preventDefault();
              isDraggingRef.current = true;
              document.body.style.cursor = 'col-resize';
              document.body.style.userSelect = 'none';
            }}
            className="w-1 bg-zinc-200 hover:bg-zinc-400 cursor-col-resize transition-colors select-none flex-shrink-0"
            title="Drag to resize panel"
          />

          {/* RIGHT PANEL: DETAILED FILE DIFF */}
          <div className="flex-1 h-full flex flex-col bg-white overflow-hidden">
            {/* Diff Header Bar */}
            <div className="h-10 px-4 bg-[#fafafa] border-b border-zinc-200 flex items-center justify-between select-none flex-shrink-0">
              <div className="flex items-center space-x-2 min-w-0 pr-2">
                <FileCode className="w-4 h-4 text-zinc-600 flex-shrink-0" />
                <span className="font-mono text-xs font-semibold text-zinc-800 truncate">
                  {selectedCompareFile?.path || 'No file selected'}
                </span>
                {selectedCompareFile && (
                  <div className="flex items-center space-x-1.5 text-[11px] font-mono ml-2">
                    <span className="text-emerald-700 font-semibold">+{selectedCompareFile.additions}</span>
                    <span className="text-rose-700 font-semibold">-{selectedCompareFile.deletions}</span>
                  </div>
                )}
              </div>

              {/* Controls: Mode Switch & Copy */}
              <div className="flex items-center space-x-2 flex-shrink-0">
                <div className="flex items-center p-0.5 rounded bg-zinc-100 border border-zinc-200">
                  <button
                    onClick={() => setDiffViewMode('unified')}
                    title="Unified View"
                    className={`p-1 rounded text-xs transition-colors ${
                      diffViewMode === 'unified' ? 'bg-white shadow-xs text-zinc-900 border border-zinc-200' : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    <Rows className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDiffViewMode('split')}
                    title="Split View"
                    className={`p-1 rounded text-xs transition-colors ${
                      diffViewMode === 'split' ? 'bg-white shadow-xs text-zinc-900 border border-zinc-200' : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    <Columns className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  onClick={handleCopyDiff}
                  disabled={!compareFileDiff}
                  title="Copy diff to clipboard"
                  className="p-1.5 rounded hover:bg-zinc-200/60 text-zinc-500 hover:text-zinc-800 transition-colors disabled:opacity-30"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            {/* Diff Content */}
            <div className="flex-1 overflow-auto font-mono text-xs leading-5 bg-white select-text">
              {!selectedCompareFile ? (
                <div className="h-full flex flex-col items-center justify-center text-zinc-400 text-xs p-6 text-center">
                  <FileCode className="w-10 h-10 text-zinc-300 mb-2 stroke-[1.2]" />
                  <p className="font-medium text-zinc-600">Select a file to inspect diff</p>
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Choose from the {filteredFiles.length} changed files on the left panel
                  </p>
                </div>
              ) : !compareFileDiff || compareFileDiff.hunks.length === 0 ? (
                <div className="p-8 text-center text-zinc-400 text-xs">
                  {compareFileDiff?.isBinary ? 'Binary file (diff not displayable)' : 'No textural line differences in this file'}
                </div>
              ) : diffViewMode === 'unified' ? (
                /* UNIFIED DIFF VIEW */
                <div className="min-w-full inline-block">
                  {compareFileDiff.hunks.map((hunk, hIdx) => (
                    <div key={hIdx}>
                      <div className="bg-blue-50/70 text-blue-900 px-3 py-1 text-[11px] font-semibold border-y border-blue-100 select-none">
                        {hunk.header}
                      </div>
                      {hunk.lines.map((line, lIdx) => {
                        const isAdd = line.type === 'add';
                        const isDel = line.type === 'delete';

                        return (
                          <div
                            key={lIdx}
                            className={`flex items-stretch hover:bg-zinc-100/60 ${
                              isAdd
                                ? 'bg-emerald-50/80 text-emerald-950'
                                : isDel
                                ? 'bg-rose-50/80 text-rose-950'
                                : 'text-zinc-800'
                            }`}
                          >
                            <span className="w-10 text-right pr-2 py-0.5 text-[11px] text-zinc-400 select-none border-r border-zinc-200 bg-zinc-50/50 flex-shrink-0">
                              {line.oldLineNumber || ''}
                            </span>
                            <span className="w-10 text-right pr-2 py-0.5 text-[11px] text-zinc-400 select-none border-r border-zinc-200 bg-zinc-50/50 flex-shrink-0">
                              {line.newLineNumber || ''}
                            </span>
                            <span className={`w-5 text-center py-0.5 select-none font-bold flex-shrink-0 ${isAdd ? 'text-emerald-700' : isDel ? 'text-rose-700' : 'text-zinc-400'}`}>
                              {isAdd ? '+' : isDel ? '-' : ' '}
                            </span>
                            <span className="flex-1 px-2 py-0.5 whitespace-pre overflow-x-visible">
                              {line.content}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              ) : (
                /* SPLIT DIFF VIEW */
                <div className="min-w-full inline-block">
                  {compareFileDiff.hunks.map((hunk, hIdx) => (
                    <div key={hIdx}>
                      <div className="bg-blue-50/70 text-blue-900 px-3 py-1 text-[11px] font-semibold border-y border-blue-100 select-none">
                        {hunk.header}
                      </div>
                      {hunk.lines.map((line, lIdx) => {
                        const isAdd = line.type === 'add';
                        const isDel = line.type === 'delete';

                        return (
                          <div key={lIdx} className="grid grid-cols-2 divide-x divide-zinc-200">
                            {/* Left Side (Base/Old) */}
                            <div className={`flex items-stretch ${isDel ? 'bg-rose-50/80 text-rose-950' : isAdd ? 'bg-zinc-50/20' : 'text-zinc-800'}`}>
                              <span className="w-10 text-right pr-2 py-0.5 text-[11px] text-zinc-400 select-none border-r border-zinc-200 bg-zinc-50/50 flex-shrink-0">
                                {line.oldLineNumber || ''}
                              </span>
                              <span className="w-5 text-center py-0.5 select-none font-bold text-rose-700 flex-shrink-0">
                                {isDel ? '-' : ''}
                              </span>
                              <span className="flex-1 px-2 py-0.5 whitespace-pre overflow-x-visible">
                                {isDel ? line.content : !isAdd ? line.content : ''}
                              </span>
                            </div>

                            {/* Right Side (Compare/New) */}
                            <div className={`flex items-stretch ${isAdd ? 'bg-emerald-50/80 text-emerald-950' : isDel ? 'bg-zinc-50/20' : 'text-zinc-800'}`}>
                              <span className="w-10 text-right pr-2 py-0.5 text-[11px] text-zinc-400 select-none border-r border-zinc-200 bg-zinc-50/50 flex-shrink-0">
                                {line.newLineNumber || ''}
                              </span>
                              <span className="w-5 text-center py-0.5 select-none font-bold text-emerald-700 flex-shrink-0">
                                {isAdd ? '+' : ''}
                              </span>
                              <span className="flex-1 px-2 py-0.5 whitespace-pre overflow-x-visible">
                                {isAdd ? line.content : !isDel ? line.content : ''}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
