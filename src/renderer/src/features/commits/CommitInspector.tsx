import React from 'react';
import { 
  User, 
  Clock, 
  Hash, 
  GitCommit as GitCommitIcon, 
  Copy, 
  Check, 
  FileText, 
  Layers 
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { DiffViewer } from '../diff/DiffViewer';
import { GitFileStatus } from '@shared/types';

export const CommitInspector: React.FC = () => {
  const { 
    selectedCommit, 
    selectedCommitFiles, 
    selectedFile, 
    selectFile 
  } = useGitStore();
  const [copied, setCopied] = React.useState(false);

  if (!selectedCommit) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-400 text-xs p-6 select-none text-center bg-white">
        <GitCommitIcon className="w-10 h-10 text-zinc-300 mb-2 stroke-[1.2]" />
        <p className="font-medium text-zinc-600">No commit selected</p>
        <p className="text-[11px] text-zinc-400 mt-1">Click a commit from the history graph to view details</p>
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
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-amber-100 text-amber-900 border border-amber-300">M</span>;
      default:
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-zinc-100 text-zinc-700 border border-zinc-200">M</span>;
    }
  };

  return (
    <div className="h-full flex flex-col bg-white border-l border-zinc-200 select-none overflow-hidden">
      {/* Top Header: Commit Metadata */}
      <div className="p-4 border-b border-zinc-200 space-y-3 bg-[#fafafa]">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-900 leading-snug break-words">
            {selectedCommit.subject}
          </h2>
          <button
            onClick={handleCopyHash}
            title="Copy commit hash"
            className="flex items-center space-x-1 px-2 py-1 rounded bg-white hover:bg-zinc-100 border border-zinc-200 text-[11px] font-mono text-zinc-700 transition-colors flex-shrink-0"
          >
            <span>{selectedCommit.shortHash}</span>
            {copied ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3 text-zinc-500" />}
          </button>
        </div>

        {/* Message body if present */}
        {selectedCommit.body && (
          <p className="text-xs text-zinc-700 whitespace-pre-wrap font-sans bg-white p-2.5 rounded border border-zinc-200">
            {selectedCommit.body}
          </p>
        )}

        {/* Author & Timestamp */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-500 pt-1">
          <div className="flex items-center space-x-1.5">
            {/* Solid avatar - no gradient */}
            <div className="w-5 h-5 rounded-full bg-zinc-900 flex items-center justify-center text-[10px] font-bold text-white uppercase">
              {selectedCommit.author.slice(0, 2)}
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
      <div className="p-2 border-b border-zinc-200 bg-white">
        <div className="px-2 py-1 text-[11px] font-semibold text-zinc-500 uppercase tracking-wider flex items-center justify-between">
          <span>Changed Files ({selectedCommitFiles.length})</span>
        </div>

        <div className="max-h-36 overflow-y-auto space-y-0.5 mt-1">
          {selectedCommitFiles.map((file) => {
            const isSelected = selectedFile?.path === file.path;
            const parts = file.path.split('/');
            const fileName = parts.pop();
            const dirPath = parts.join('/');

            return (
              <button
                key={file.path}
                onClick={() => selectFile(file, false, selectedCommit.hash)}
                className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs transition-colors text-left ${
                  isSelected
                    ? 'bg-zinc-100 text-zinc-900 font-medium border border-zinc-200'
                    : 'hover:bg-zinc-50 text-zinc-800'
                }`}
              >
                <div className="flex items-center space-x-2 truncate pr-2">
                  {getStatusBadge(file)}
                  <span className="truncate">{fileName}</span>
                  {dirPath && <span className="text-[10px] text-zinc-400 truncate">{dirPath}</span>}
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
