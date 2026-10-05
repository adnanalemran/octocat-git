import React from 'react';
import { 
  GitFileDiff, 
  GitDiffLine 
} from '@shared/types';
import { 
  FileCode, 
  Copy, 
  Check, 
  Columns, 
  Rows, 
  FileCheck2 
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';

export const DiffViewer: React.FC = () => {
  const { fileDiff, diffViewMode, setDiffViewMode, selectedFile } = useGitStore();
  const [copied, setCopied] = React.useState(false);

  if (!fileDiff && !selectedFile) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-zinc-400 text-xs select-none p-6 text-center bg-white">
        <FileCode className="w-10 h-10 text-zinc-300 mb-2 stroke-[1.2]" />
        <p className="font-medium text-zinc-600">No file selected</p>
        <p className="text-[11px] text-zinc-400 mt-1">Select a file from changes or commit history to view diff</p>
      </div>
    );
  }

  const handleCopy = () => {
    if (!fileDiff) return;
    const allText = fileDiff.hunks
      .map(h => h.lines.map(l => (l.type === 'add' ? '+' : l.type === 'delete' ? '-' : ' ') + l.content).join('\n'))
      .join('\n');
    navigator.clipboard.writeText(allText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="h-full flex flex-col bg-white select-text overflow-hidden">
      {/* Diff Header */}
      <div className="h-10 px-3 bg-[#fbfbfb] border-b border-black/[0.08] flex items-center justify-between select-none">
        <div className="flex items-center space-x-2 min-w-0 pr-2">
          <FileCode className="w-3.5 h-3.5 text-zinc-600 flex-shrink-0" />
          <span className="font-mono text-xs font-semibold text-zinc-800 truncate">
            {fileDiff?.filePath || selectedFile?.path}
          </span>
          {fileDiff && (
            <div className="flex items-center space-x-1.5 text-[11px] font-mono ml-2">
              <span className="text-[#248a3d] font-bold">+{fileDiff.additions}</span>
              <span className="text-[#cf222e] font-bold">-{fileDiff.deletions}</span>
            </div>
          )}
        </div>

        {/* Diff Mode Controls */}
        <div className="flex items-center space-x-2 flex-shrink-0">
          <div className="macos-segmented">
            <button
              onClick={() => setDiffViewMode('unified')}
              title="Unified View"
              className={`macos-segmented-item !py-1 !px-2 ${
                diffViewMode === 'unified' ? 'active' : ''
              }`}
            >
              <Rows className="w-3 h-3" />
            </button>
            <button
              onClick={() => setDiffViewMode('split')}
              title="Split View"
              className={`macos-segmented-item !py-1 !px-2 ${
                diffViewMode === 'split' ? 'active' : ''
              }`}
            >
              <Columns className="w-3 h-3" />
            </button>
          </div>

          <button
            onClick={handleCopy}
            title="Copy diff to clipboard"
            className="macos-btn p-1.5 text-zinc-600 hover:text-zinc-900"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#34c759]" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Diff Content Body */}
      <div className="flex-1 overflow-auto font-mono text-xs leading-5 bg-white">
        {!fileDiff || fileDiff.hunks.length === 0 ? (
          <div className="p-6 text-center text-zinc-400 text-xs">
            {fileDiff?.isBinary ? 'Binary file (diff not displayable)' : 'No textual changes in this file'}
          </div>
        ) : diffViewMode === 'unified' ? (
          /* UNIFIED DIFF VIEW */
          <div className="min-w-full inline-block">
            {fileDiff.hunks.map((hunk, hIdx) => (
              <div key={hIdx}>
                {/* Hunk Header */}
                <div className="bg-[#007aff]/10 text-[#007aff] px-3 py-1 text-[11px] font-semibold border-y border-[#007aff]/20 select-none font-mono">
                  {hunk.header}
                </div>

                {hunk.lines.map((line, lIdx) => {
                  const isAdd = line.type === 'add';
                  const isDel = line.type === 'delete';

                  return (
                    <div
                      key={lIdx}
                      className={`flex items-stretch hover:bg-black/[0.04] ${
                        isAdd
                          ? 'bg-[#34c759]/12 text-[#116329]'
                          : isDel
                          ? 'bg-[#ff3b30]/12 text-[#a8140c]'
                          : 'text-zinc-800'
                      }`}
                    >
                      {/* Old Line Number */}
                      <span className="w-10 text-right pr-2 py-0.5 text-[11px] text-zinc-400 select-none border-r border-black/[0.06] bg-black/[0.02] flex-shrink-0">
                        {line.oldLineNumber || ''}
                      </span>
                      {/* New Line Number */}
                      <span className="w-10 text-right pr-2 py-0.5 text-[11px] text-zinc-400 select-none border-r border-black/[0.06] bg-black/[0.02] flex-shrink-0">
                        {line.newLineNumber || ''}
                      </span>
                      {/* Diff Sign */}
                      <span className={`w-5 text-center py-0.5 select-none font-bold flex-shrink-0 ${isAdd ? 'text-[#34c759]' : isDel ? 'text-[#ff3b30]' : 'text-zinc-400'}`}>
                        {isAdd ? '+' : isDel ? '-' : ' '}
                      </span>
                      {/* Code Content */}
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
            {fileDiff.hunks.map((hunk, hIdx) => (
              <div key={hIdx}>
                <div className="bg-blue-50/70 text-blue-900 px-3 py-1 text-[11px] font-semibold border-y border-blue-100 select-none">
                  {hunk.header}
                </div>
                {hunk.lines.map((line, lIdx) => {
                  const isAdd = line.type === 'add';
                  const isDel = line.type === 'delete';

                  return (
                    <div key={lIdx} className="grid grid-cols-2 divide-x divide-zinc-200">
                      {/* Left Side (Old) */}
                      <div className={`flex items-stretch ${isDel ? 'bg-rose-50/80 text-rose-950' : isAdd ? 'bg-zinc-50/30' : 'text-zinc-800'}`}>
                        <span className="w-10 text-right pr-2 py-0.5 text-[11px] text-zinc-400 select-none border-r border-zinc-200 bg-zinc-50/50 flex-shrink-0">
                          {line.oldLineNumber || ''}
                        </span>
                        <span className="flex-1 px-2 py-0.5 whitespace-pre truncate">
                          {!isAdd ? line.content : ''}
                        </span>
                      </div>

                      {/* Right Side (New) */}
                      <div className={`flex items-stretch ${isAdd ? 'bg-emerald-50/80 text-emerald-950' : isDel ? 'bg-zinc-50/30' : 'text-zinc-800'}`}>
                        <span className="w-10 text-right pr-2 py-0.5 text-[11px] text-zinc-400 select-none border-r border-zinc-200 bg-zinc-50/50 flex-shrink-0">
                          {line.newLineNumber || ''}
                        </span>
                        <span className="flex-1 px-2 py-0.5 whitespace-pre truncate">
                          {!isDel ? line.content : ''}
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
  );
};
