import React from 'react';
import { 
  User, 
  Clock, 
  Hash, 
  GitCommit as GitCommitIcon, 
  Copy, 
  Check, 
  FileText, 
  Layers,
  GitBranch,
  SidebarClose
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { DiffViewer } from '../diff/DiffViewer';
import { GitFileStatus } from '@shared/types';

export const CommitInspector: React.FC = () => {
  const { 
    selectedCommit, 
    selectedCommitFiles, 
    selectedFile, 
    selectFile,
    checkoutBranch,
    toggleCommitDetails
  } = useGitStore();
  const [copied, setCopied] = React.useState(false);

  if (!selectedCommit) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-400 text-xs p-6 select-none text-center bg-white">
        <div className="w-12 h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
          <GitCommitIcon className="w-6 h-6 text-zinc-300 stroke-[1.5]" />
        </div>
        <p className="font-medium text-zinc-600">No commit selected</p>
        <p className="text-[11px] text-zinc-400 mt-1">Select a commit from the history graph to inspect details</p>
      </div>
    );
  }

  const handleCopyHash = () => {
    navigator.clipboard.writeText(selectedCommit.hash);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (file: GitFileStatus) => {
    switch (file.status) {
      case 'added':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-emerald-100 text-emerald-800 border border-emerald-300">A</span>;
      case 'deleted':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-rose-100 text-rose-800 border border-rose-300">D</span>;
      case 'modified':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-amber-100 text-amber-800 border border-amber-300">M</span>;
      default:
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-zinc-100 text-zinc-700 border border-zinc-200">M</span>;
    }
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-zinc-200/80 select-none overflow-hidden">
      {/* Top Header: Commit Metadata */}
      <div className="p-4 border-b border-zinc-200/80 space-y-3 bg-zinc-50/50 flex-shrink-0">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-sm font-semibold text-zinc-900 leading-snug break-words tracking-tight">
            {selectedCommit.subject}
          </h2>
          <div className="flex items-center space-x-1.5 flex-shrink-0">
            {/* Checkout SHA Button */}
            <button
              onClick={() => {
                if (confirm(`Checkout commit '${selectedCommit.shortHash}'?\n"${selectedCommit.subject}"\n\nThis will put your repository into 'detached HEAD' state.`)) {
                  checkoutBranch(selectedCommit.hash);
                }
              }}
              title={`Checkout commit ${selectedCommit.shortHash} (detached HEAD)`}
              className="inline-flex items-center space-x-1 px-2.5 py-1 text-[11px] font-medium rounded-md border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white hover:border-blue-600 transition-all shadow-2xs active:scale-95"
            >
              <GitBranch className="w-3 h-3" />
              <span>Checkout</span>
            </button>

            {/* Copy Hash Button */}
            <button
              onClick={handleCopyHash}
              title="Copy commit hash"
              className="inline-flex items-center space-x-1.5 px-2 py-1 text-[11px] font-mono rounded-md border border-zinc-200 bg-white hover:bg-zinc-50 hover:border-zinc-300 text-zinc-700 shadow-2xs transition-all active:scale-95"
            >
              <span>{selectedCommit.shortHash}</span>
              {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-zinc-400" />}
            </button>

            {/* Hide Commit Details Panel Button */}
            <button
              onClick={toggleCommitDetails}
              title="Hide commit details panel"
              className="p-1 rounded-md hover:bg-zinc-200/80 text-zinc-400 hover:text-zinc-700 transition-colors flex-shrink-0"
            >
              <SidebarClose className="w-3.5 h-3.5 rotate-180" />
            </button>
          </div>
        </div>

        {/* Message body if present */}
        {selectedCommit.body && (
          <p className="text-xs text-zinc-700 whitespace-pre-wrap font-sans bg-white p-3 rounded-lg border border-zinc-200/80 shadow-2xs">
            {selectedCommit.body}
          </p>
        )}

        {/* Author & Timestamp */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 pt-1">
          <div className="flex items-center space-x-2">
            <div className="w-5 h-5 rounded-full bg-zinc-800 flex items-center justify-center text-[10px] font-bold text-white uppercase shadow-2xs">
              {selectedCommit.author.slice(0, 1)}
            </div>
            <span className="text-zinc-900 font-medium">{selectedCommit.author}</span>
            {selectedCommit.email && <span className="text-zinc-400 text-[11px]">({selectedCommit.email})</span>}
          </div>

          <div className="flex items-center space-x-1 text-zinc-400 text-[11px]">
            <Clock className="w-3 h-3" />
            <span>{selectedCommit.relativeDate}</span>
          </div>
        </div>
      </div>

      {/* Changed Files Selector Bar */}
      <div className="border-b border-zinc-200/80 bg-white flex-shrink-0">
        <div className="px-3 py-1.5 bg-zinc-50/30 border-b border-zinc-100 flex items-center justify-between text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          <span>Changed Files</span>
          <span className="px-1.5 py-0.2 rounded-full bg-zinc-200/60 text-zinc-600 text-[10px] font-mono font-medium">
            {selectedCommitFiles.length}
          </span>
        </div>

        <div className="max-h-36 overflow-y-auto p-1.5 space-y-0.5">
          {selectedCommitFiles.map((file) => {
            const isSelected = selectedFile?.path === file.path;
            const parts = file.path.split('/');
            const fileName = parts.pop();
            const dirPath = parts.join('/');

            return (
              <button
                key={file.path}
                onClick={() => selectFile(file, false, selectedCommit.hash)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs transition-colors text-left ${
                  isSelected
                    ? 'bg-blue-50/90 text-blue-950 font-medium border border-blue-200/70 shadow-2xs'
                    : 'hover:bg-zinc-100/70 text-zinc-800 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-2 truncate pr-2">
                  {getStatusBadge(file)}
                  <span className="truncate font-medium">{fileName}</span>
                  {dirPath && <span className="text-[10px] text-zinc-400 font-mono truncate">{dirPath}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded Diff Viewer */}
      <div className="flex-1 overflow-hidden bg-white">
        <DiffViewer />
      </div>
    </div>
  );
};
