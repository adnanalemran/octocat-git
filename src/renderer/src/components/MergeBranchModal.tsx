import React, { useState } from 'react';
import { GitMerge, X, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useGitStore } from '../stores/useGitStore';

export const MergeBranchModal: React.FC = () => {
  const {
    isMergeModalOpen,
    setMergeModalOpen,
    targetMergeBranch,
    status,
    branches,
    mergeBranch,
    isLoading
  } = useGitStore();

  const currentBranch = status?.currentBranch || 'HEAD';
  const availableBranches = branches
    .filter(b => b.name !== currentBranch)
    .map(b => b.name);

  const [sourceBranch, setSourceBranch] = useState(targetMergeBranch || availableBranches[0] || '');
  const [noFastForward, setNoFastForward] = useState(true);
  const [error, setError] = useState<string | null>(null);

  if (!isMergeModalOpen) return null;

  const handleMerge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceBranch) return;

    try {
      await mergeBranch(sourceBranch, noFastForward);
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Merge failed');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-md flex items-center justify-center p-4 select-none animate-in fade-in-20"
      onClick={() => setMergeModalOpen(false)}
    >
      <div 
        className="w-full max-w-md bg-zinc-900 border border-border rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-panel">
          <div className="flex items-center space-x-2">
            <GitMerge className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-zinc-100">Merge Branch</h3>
          </div>
          <button
            onClick={() => setMergeModalOpen(false)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleMerge} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-800 text-xs text-rose-300 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Current Target Indicator */}
          <div className="p-3 rounded-lg bg-zinc-950 border border-border flex items-center justify-between text-xs">
            <span className="text-zinc-400">Merge into active branch:</span>
            <span className="font-semibold text-emerald-400 font-mono bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/80">
              {currentBranch}
            </span>
          </div>

          {/* Select Source Branch */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Select Branch to Merge:
            </label>
            <select
              value={sourceBranch || targetMergeBranch || availableBranches[0]}
              onChange={(e) => {
                setSourceBranch(e.target.value);
                setError(null);
              }}
              className="w-full px-3 py-2 bg-zinc-950 border border-border rounded-lg text-xs text-zinc-100 focus:outline-none focus:border-indigo-500 font-mono"
            >
              {availableBranches.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* Option: No Fast-Forward */}
          <label className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={noFastForward}
              onChange={(e) => setNoFastForward(e.target.checked)}
              className="rounded bg-zinc-950 border-border text-indigo-600 focus:ring-0 w-3.5 h-3.5"
            />
            <span>Create a merge commit (<code className="font-mono text-indigo-300 text-[11px]">--no-ff</code>)</span>
          </label>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setMergeModalOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!sourceBranch || isLoading}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-sm disabled:opacity-40"
            >
              <span>Merge</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
