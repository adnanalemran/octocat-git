import React, { useState } from 'react';
import { GitBranch, X, Check, ArrowRight } from 'lucide-react';
import { useGitStore } from '../stores/useGitStore';

export const NewBranchModal: React.FC = () => {
  const { 
    isNewBranchModalOpen, 
    setNewBranchModalOpen, 
    status, 
    branches, 
    createBranch, 
    isLoading 
  } = useGitStore();

  const [branchName, setBranchName] = useState('');
  const [startPoint, setStartPoint] = useState(status?.currentBranch || 'HEAD');
  const [error, setError] = useState<string | null>(null);

  if (!isNewBranchModalOpen) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = branchName.trim().replace(/\s+/g, '-');
    if (!cleanName) {
      setError('Branch name cannot be empty');
      return;
    }

    try {
      await createBranch(cleanName, startPoint);
      setBranchName('');
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to create branch');
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 select-none animate-in fade-in-20"
      onClick={() => setNewBranchModalOpen(false)}
    >
      <div 
        className="w-full max-w-md bg-zinc-900 border border-border rounded-xl shadow-2xl overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-border bg-panel">
          <div className="flex items-center space-x-2">
            <GitBranch className="w-4 h-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-zinc-100">Create New Branch</h3>
          </div>
          <button
            onClick={() => setNewBranchModalOpen(false)}
            className="p-1 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleCreate} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-950/50 border border-rose-800 text-xs text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Branch Name
            </label>
            <input
              type="text"
              autoFocus
              placeholder="e.g. feature/payment-gateway"
              value={branchName}
              onChange={(e) => {
                setBranchName(e.target.value);
                setError(null);
              }}
              className="w-full px-3 py-2 bg-zinc-950 border border-border rounded-lg text-xs text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-indigo-500 transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1.5">
              Create from
            </label>
            <select
              value={startPoint}
              onChange={(e) => setStartPoint(e.target.value)}
              className="w-full px-3 py-2 bg-zinc-950 border border-border rounded-lg text-xs text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="HEAD">Current HEAD ({status?.currentBranch || 'HEAD'})</option>
              {branches.filter(b => !b.isRemote).map((b) => (
                <option key={b.name} value={b.name}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-border">
            <button
              type="button"
              onClick={() => setNewBranchModalOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!branchName.trim() || isLoading}
              className="flex items-center space-x-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-medium text-white shadow-sm disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <span>Create Branch</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
