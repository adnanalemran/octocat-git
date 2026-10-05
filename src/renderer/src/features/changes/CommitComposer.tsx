import React, { useState, useEffect } from 'react';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';

export const CommitComposer: React.FC = () => {
  const { status, createCommit, isLoading, push } = useGitStore();
  const [message, setMessage] = useState('');
  const [description, setDescription] = useState('');

  const stagedCount = status?.stagedFiles.length || 0;

  const handleCommit = async (shouldPush: boolean = false) => {
    if (!message.trim() || stagedCount === 0 || isLoading) return;

    const fullMessage = description.trim() 
      ? `${message.trim()}\n\n${description.trim()}`
      : message.trim();

    await createCommit(fullMessage);
    setMessage('');
    setDescription('');

    if (shouldPush) {
      await push();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      handleCommit(false);
    }
  };

  return (
    <div className="p-3 bg-[#fbfbfb] border-t border-black/[0.08] select-none">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          Commit Message
        </span>
        <span className="text-[10px] text-zinc-400">
          <kbd className="px-1.5 py-0.5 rounded bg-white border border-black/[0.1] text-zinc-600 font-mono shadow-[0_1px_1px_rgba(0,0,0,0.03)]">Ctrl+Enter</kbd> to commit
        </span>
      </div>

      <div className="space-y-2">
        {/* Commit Title */}
        <input
          type="text"
          placeholder="Summary (e.g. feat: add payment flow)"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
              e.preventDefault();
              handleCommit(false);
            }
          }}
          className="macos-input w-full px-3 py-1.5 text-xs text-zinc-900 placeholder-zinc-400 font-mono"
        />

        {/* Commit Description */}
        <textarea
          rows={2}
          placeholder="Optional description / details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={handleKeyDown}
          className="macos-input w-full px-3 py-1.5 text-xs text-zinc-900 placeholder-zinc-400 font-mono resize-none"
        />
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-black/[0.06]">
        <div className="text-[11px] text-zinc-500">
          {stagedCount === 0 ? (
            <span className="text-[#c77700] flex items-center space-x-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-[#ff9500]" />
              <span>Stage files to commit</span>
            </span>
          ) : (
            <span className="text-[#248a3d] flex items-center space-x-1.5 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#34c759]" />
              <span>{stagedCount} file{stagedCount > 1 ? 's' : ''} ready to commit</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleCommit(true)}
            disabled={!message.trim() || stagedCount === 0 || isLoading}
            className="macos-btn px-3 py-1.5"
          >
            Commit & Push
          </button>

          <button
            onClick={() => handleCommit(false)}
            disabled={!message.trim() || stagedCount === 0 || isLoading}
            className="macos-btn-primary px-3.5 py-1.5 space-x-1.5"
          >
            <Send className="w-3 h-3 stroke-[2.2]" />
            <span>Commit</span>
          </button>
        </div>
      </div>
    </div>
  );
};
