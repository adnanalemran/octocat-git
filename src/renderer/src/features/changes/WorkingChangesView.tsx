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
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-emerald-100 text-emerald-800 border border-emerald-300">A</span>;
      case 'deleted':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-rose-100 text-rose-800 border border-rose-300">D</span>;
      case 'modified':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-amber-100 text-amber-900 border border-amber-300">M</span>;
      case 'renamed':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-sky-100 text-sky-800 border border-sky-300">R</span>;
      case 'conflicted':
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-purple-100 text-purple-800 border border-purple-300">!</span>;
      default:
        return <span className="w-4 h-4 rounded text-[10px] font-bold flex items-center justify-center bg-zinc-100 text-zinc-700 border border-zinc-200">M</span>;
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
        className={`group flex items-center justify-between px-3 py-1.5 rounded-md cursor-pointer text-xs transition-colors ${
          isSelected
            ? 'bg-zinc-100 text-zinc-900 font-medium'
            : 'hover:bg-zinc-50 text-zinc-800'
        }`}
      >
        <div className="flex items-center space-x-2 min-w-0 pr-2">
          {getStatusBadge(file)}
          <span className="truncate">{fileName}</span>
          {dirPath && <span className="text-[11px] text-zinc-400 truncate">{dirPath}</span>}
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
              className="p-1 rounded hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 transition-colors"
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
                className="p-1 rounded hover:bg-rose-50 text-zinc-400 hover:text-rose-700 transition-colors"
              >
                <RotateCcw className="w-3 h-3 text-rose-600" />
              </button>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  stageFile(file);
                }}
                title="Stage file"
                className="p-1 rounded hover:bg-emerald-50 text-zinc-400 hover:text-emerald-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-600" />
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
              className="flex items-center space-x-1.5 hover:text-zinc-900 transition-colors"
            >
              {stagedOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <span>Staged Changes ({staged.length})</span>
            </button>

            {staged.length > 0 && (
              <button
                onClick={() => unstageAll()}
                className="text-[11px] text-zinc-500 hover:text-zinc-800 font-medium px-2 py-0.5 rounded hover:bg-zinc-100 transition-colors"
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
              className="flex items-center space-x-1.5 hover:text-zinc-900 transition-colors"
            >
              {unstagedOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />}
              <span>Changes ({unstaged.length})</span>
            </button>

            {unstaged.length > 0 && (
              <button
                onClick={() => stageAll()}
                className="text-[11px] text-blue-600 hover:text-blue-700 font-medium px-2 py-0.5 rounded hover:bg-blue-50 transition-colors"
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
