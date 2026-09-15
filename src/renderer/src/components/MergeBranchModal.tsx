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
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4 select-none animate-in fade-in-20"
      onClick={() => setMergeModalOpen(false)}
    >
      <div 
        className="w-full max-w-md bg-white border border-zinc-200 rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 bg-[#fafafa]">
          <div className="flex items-center space-x-2">
            <GitMerge className="w-4 h-4 text-zinc-700" />
            <h3 className="text-sm font-semibold text-zinc-900">Merge Branch</h3>
          </div>
          <button
            onClick={() => setMergeModalOpen(false)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleMerge} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Current Target Indicator */}
          <div className="p-3 rounded-lg bg-zinc-50 border border-zinc-200 flex items-center justify-between text-xs">
            <span className="text-zinc-600">Merge into active branch:</span>
            <span className="font-semibold text-emerald-800 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              {currentBranch}
            </span>
          </div>

          {/* Select Source Branch */}
          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Select Branch to Merge:
            </label>
            <select
              value={sourceBranch || targetMergeBranch || availableBranches[0]}
              onChange={(e) => {
                setSourceBranch(e.target.value);
                setError(null);
              }}
              className="w-full px-3 py-2 bg-white border border-zinc-300 rounded-lg text-xs text-zinc-900 focus:outline-none focus:border-zinc-500 font-mono"
            >
              {availableBranches.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* Option: No Fast-Forward */}
          <label className="flex items-center space-x-2 text-xs text-zinc-700 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={noFastForward}
              onChange={(e) => setNoFastForward(e.target.checked)}
              className="rounded bg-white border-zinc-300 text-zinc-900 focus:ring-0 w-3.5 h-3.5"
            />
            <span>Create a merge commit (<code className="font-mono text-zinc-800 text-[11px]">--no-ff</code>)</span>
          </label>

          {/* Actions */}
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-zinc-200">
            <button
              type="button"
              onClick={() => setMergeModalOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!sourceBranch || isLoading}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 text-xs font-semibold text-white shadow-sm disabled:opacity-40"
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
