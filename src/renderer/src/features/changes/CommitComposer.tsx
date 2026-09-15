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
    <div className="p-3 bg-[#fafafa] border-t border-zinc-200 select-none">
      <div className="flex items-center justify-between mb-2">
        <span className="text-[11px] font-semibold text-zinc-500 uppercase tracking-wider">
          Commit Message
        </span>
        <span className="text-[10px] text-zinc-400">
          <kbd className="px-1 py-0.5 rounded bg-white border border-zinc-200 text-zinc-600 font-mono">Ctrl+Enter</kbd> to commit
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
          className="w-full px-3 py-1.5 bg-white border border-zinc-200 rounded-md text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-400 transition-colors"
        />

        {/* Commit Description */}
        <textarea
          rows={2}
          placeholder="Optional description / details..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full px-3 py-1.5 bg-white border border-zinc-200 rounded-md text-xs text-zinc-900 placeholder-zinc-400 focus:outline-none focus:border-zinc-400 transition-colors resize-none"
        />
      </div>

      {/* Buttons */}
      <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-200">
        <div className="text-[11px] text-zinc-500">
          {stagedCount === 0 ? (
            <span className="text-amber-700 flex items-center space-x-1">
              <AlertCircle className="w-3 h-3 text-amber-600" />
              <span>Stage files to commit</span>
            </span>
          ) : (
            <span className="text-emerald-700 flex items-center space-x-1">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
              <span>{stagedCount} file{stagedCount > 1 ? 's' : ''} ready to commit</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => handleCommit(true)}
            disabled={!message.trim() || stagedCount === 0 || isLoading}
            className="px-2.5 py-1.5 rounded-md bg-white hover:bg-zinc-100 border border-zinc-200 text-xs font-medium text-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Commit & Push
          </button>

          <button
            onClick={() => handleCommit(false)}
            disabled={!message.trim() || stagedCount === 0 || isLoading}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-3 h-3" />
            <span>Commit</span>
          </button>
        </div>
      </div>
    </div>
  );
};
