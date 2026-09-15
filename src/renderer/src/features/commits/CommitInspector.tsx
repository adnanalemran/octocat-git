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
      <div className="h-full flex flex-col items-center justify-center text-zinc-500 text-xs p-6 select-none text-center">
        <GitCommitIcon className="w-10 h-10 text-zinc-600 mb-2 stroke-[1.2]" />
        <p className="font-medium text-zinc-400">No commit selected</p>
        <p className="text-[11px] text-zinc-600 mt-1">Click a commit from the history graph to view details</p>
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
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-emerald-950 text-emerald-400 border border-emerald-800">A</span>;
      case 'deleted':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-rose-950 text-rose-400 border border-rose-800">D</span>;
      case 'modified':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-amber-950 text-amber-400 border border-amber-800">M</span>;
      default:
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-zinc-800 text-zinc-400">M</span>;
    }
  };

  return (
    <div className="h-full flex flex-col bg-panel border-l border-border select-none overflow-hidden">
      {/* Top Header: Commit Metadata */}
      <div className="p-4 border-b border-border space-y-3 bg-panel-subtle/30">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-100 leading-snug break-words">
            {selectedCommit.subject}
          </h2>
          <button
            onClick={handleCopyHash}
            title="Copy commit hash"
            className="flex items-center space-x-1 px-2 py-1 rounded bg-zinc-800/80 hover:bg-zinc-700 text-[11px] font-mono text-zinc-300 transition-colors flex-shrink-0"
          >
            <span>{selectedCommit.shortHash}</span>
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-zinc-400" />}
          </button>
        </div>

        {/* Message body if present */}
        {selectedCommit.body && (
          <p className="text-xs text-zinc-400 whitespace-pre-wrap font-sans bg-zinc-900/60 p-2.5 rounded border border-border">
            {selectedCommit.body}
          </p>
        )}

        {/* Author & Timestamp */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400 pt-1">
          <div className="flex items-center space-x-1.5">
            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-[10px] font-bold text-white uppercase">
              {selectedCommit.author.slice(0, 2)}
            </div>
            <span className="text-zinc-200 font-medium">{selectedCommit.author}</span>
            {selectedCommit.email && <span className="text-zinc-500 text-[11px]">({selectedCommit.email})</span>}
          </div>

          <div className="flex items-center space-x-1 text-zinc-500 text-[11px]">
            <Clock className="w-3 h-3" />
            <span>{selectedCommit.relativeDate}</span>
          </div>
        </div>
      </div>

      {/* Changed Files Selector Bar */}
      <div className="p-2 border-b border-border bg-zinc-900/50">
        <div className="px-2 py-1 text-[11px] font-semibold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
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
                    ? 'bg-indigo-950/60 text-white font-medium border border-indigo-800/60'
                    : 'hover:bg-zinc-800/60 text-zinc-300'
                }`}
              >
                <div className="flex items-center space-x-2 truncate pr-2">
                  {getStatusBadge(file)}
                  <span className="truncate">{fileName}</span>
                  {dirPath && <span className="text-[10px] text-zinc-500 truncate">{dirPath}</span>}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded Diff Viewer */}
      <div className="flex-1 overflow-hidden">
        <DiffViewer />
      </div>
    </div>
  );
};
