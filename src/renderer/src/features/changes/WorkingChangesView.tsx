import React, { useState } from 'react';
import { 
  Plus, 
  Minus, 
  RotateCcw, 
  File, 
  Folder, 
  Check, 
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { GitFileStatus } from '@shared/types';
import { CommitComposer } from './CommitComposer';

export const WorkingChangesView: React.FC = () => {
  const {
    status,
    selectedFile,
    selectFile,
    stageFile,
    unstageFile,
    stageAll,
    unstageAll,
    discardChanges
  } = useGitStore();

  const [stagedOpen, setStagedOpen] = useState(true);
  const [unstagedOpen, setUnstagedOpen] = useState(true);

  const staged = status?.stagedFiles || [];
  const unstaged = [...(status?.unstagedFiles || []), ...(status?.untrackedFiles || [])];

  const getStatusBadge = (file: GitFileStatus) => {
    switch (file.status) {
      case 'added':
      case 'untracked':
        return <span className="w-4 h-4 rounded-[4px] text-[10px] font-bold flex items-center justify-center bg-[#34c759]/15 text-[#1e6f32] border border-[#34c759]/30">A</span>;
      case 'deleted':
        return <span className="w-4 h-4 rounded-[4px] text-[10px] font-bold flex items-center justify-center bg-[#ff3b30]/15 text-[#a8140c] border border-[#ff3b30]/30">D</span>;
      case 'modified':
        return <span className="w-4 h-4 rounded-[4px] text-[10px] font-bold flex items-center justify-center bg-[#ff9500]/15 text-[#9a4b00] border border-[#ff9500]/30">M</span>;
      case 'renamed':
        return <span className="w-4 h-4 rounded-[4px] text-[10px] font-bold flex items-center justify-center bg-[#007aff]/15 text-[#0060c7] border border-[#007aff]/30">R</span>;
      case 'conflicted':
        return <span className="w-4 h-4 rounded-[4px] text-[10px] font-bold flex items-center justify-center bg-[#af52de]/15 text-[#6c2896] border border-[#af52de]/30">!</span>;
      default:
        return <span className="w-4 h-4 rounded-[4px] text-[10px] font-bold flex items-center justify-center bg-black/[0.05] text-zinc-700 border border-black/[0.08]">M</span>;
    }
  };

  const renderFileRow = (file: GitFileStatus, isStaged: boolean) => {
    const isSelected = selectedFile?.path === file.path && selectedFile?.isStaged === isStaged;
    const parts = file.path.split('/');
    const fileName = parts.pop();
    const dirPath = parts.join('/');

    return (
      <div
        key={`${file.path}-${isStaged}`}
        onClick={() => selectFile(file, isStaged)}
        className={`group flex items-center justify-between px-2.5 py-1.5 rounded-[6px] cursor-pointer text-xs transition-colors ${
          isSelected
            ? 'bg-[#007aff]/10 text-zinc-950 font-medium'
            : 'hover:bg-black/[0.03] text-zinc-800'
        }`}
      >
        <div className="flex items-center space-x-2 min-w-0 pr-2">
          {getStatusBadge(file)}
          <span className="truncate font-medium">{fileName}</span>
          {dirPath && <span className="text-[11px] text-zinc-400 font-mono truncate">{dirPath}</span>}
        </div>

        {/* Action icons on hover */}
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {isStaged ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                unstageFile(file);
              }}
              title="Unstage file"
              className="macos-btn p-1 text-zinc-600 hover:text-zinc-900"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          ) : (
            <>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Discard changes in ${fileName}? This cannot be undone.`)) {
                    discardChanges(file);
                  }
                }}
                title="Discard changes"
                className="macos-btn p-1 hover:bg-[#ff3b30]/15 text-zinc-400 hover:text-[#ff3b30]"
              >
                <RotateCcw className="w-3 h-3 text-[#ff3b30]" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  stageFile(file);
                }}
                title="Stage file"
                className="macos-btn p-1 hover:bg-[#34c759]/15 text-zinc-400 hover:text-[#34c759]"
              >
                <Plus className="w-3.5 h-3.5 text-[#34c759]" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex-1 h-full flex flex-col bg-white overflow-hidden">
      {/* Changes list area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* STAGED SECTION */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-zinc-700 select-none">
            <button
              onClick={() => setStagedOpen(!stagedOpen)}
              className="flex items-center space-x-1.5 hover:text-zinc-950 transition-colors"
            >
              {stagedOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <span>Staged Changes ({staged.length})</span>
            </button>

            {staged.length > 0 && (
              <button
                onClick={() => unstageAll()}
                className="macos-btn px-2 py-0.5 text-[11px]"
              >
                Unstage All
              </button>
            )}
          </div>

          {stagedOpen && (
            <div className="mt-1 space-y-0.5">
              {staged.length === 0 ? (
                <div className="px-3 py-2 text-[11px] text-zinc-400 italic">
                  No staged files
                </div>
              ) : (
                staged.map((f) => renderFileRow(f, true))
              )}
            </div>
          )}
        </div>

        {/* UNSTAGED / UNTRACKED SECTION */}
        <div>
          <div className="flex items-center justify-between px-2 py-1 text-xs font-semibold text-zinc-700 select-none">
            <button
              onClick={() => setUnstagedOpen(!unstagedOpen)}
              className="flex items-center space-x-1.5 hover:text-zinc-950 transition-colors"
            >
              {unstagedOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <span>Changes ({unstaged.length})</span>
            </button>

            {unstaged.length > 0 && (
              <button
                onClick={() => stageAll()}
                className="macos-btn px-2 py-0.5 text-[11px] text-[#007aff] font-medium"
              >
                Stage All
              </button>
            )}
          </div>

          {unstagedOpen && (
            <div className="mt-1 space-y-0.5">
              {unstaged.length === 0 ? (
                <div className="px-3 py-2 text-[11px] text-zinc-400 italic">
                  Working tree clean
                </div>
              ) : (
                unstaged.map((f) => renderFileRow(f, false))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Integrated Commit Composer */}
      <CommitComposer />
    </div>
  );
};
