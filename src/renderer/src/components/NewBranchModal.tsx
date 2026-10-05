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
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[4px] flex items-center justify-center p-4 select-none animate-in fade-in-20"
      onClick={() => setNewBranchModalOpen(false)}
    >
      <div 
        className="w-full max-w-md bg-white border border-black/[0.12] rounded-2xl shadow-macos-modal overflow-hidden animate-in zoom-in-95"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-black/[0.08] bg-[#fbfbfb]">
          <div className="flex items-center space-x-2">
            <GitBranch className="w-4 h-4 text-zinc-700" />
            <h3 className="text-sm font-semibold text-zinc-900 tracking-tight">Create New Branch</h3>
          </div>
          <button
            onClick={() => setNewBranchModalOpen(false)}
            className="macos-btn p-1 text-zinc-400 hover:text-zinc-700"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleCreate} className="p-5 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-[#ff3b30]/10 border border-[#ff3b30]/20 text-xs text-[#a8140c]">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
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
              className="macos-input w-full px-3 py-2 text-xs font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-zinc-700 mb-1.5">
              Create from
            </label>
            <select
              value={startPoint}
              onChange={(e) => setStartPoint(e.target.value)}
              className="macos-input w-full px-3 py-2 text-xs font-mono"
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
          <div className="flex items-center justify-end space-x-2 pt-3 border-t border-black/[0.08]">
            <button
              type="button"
              onClick={() => setNewBranchModalOpen(false)}
              className="macos-btn px-3 py-1.5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!branchName.trim() || isLoading}
              className="macos-btn-primary px-4 py-1.5 space-x-1.5"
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
