import React from 'react';
import { Terminal, X, Trash2, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { useGitStore } from '../stores/useGitStore';

export const GitConsoleDrawer: React.FC = () => {
  const { isConsoleOpen, setConsoleOpen, logs } = useGitStore();

  if (!isConsoleOpen) return null;

  return (
    <div className="h-48 border-t border-zinc-200 bg-[#fbfbfb] flex flex-col font-mono text-xs z-40 select-text">
      {/* Drawer Header */}
      <div className="h-8 px-3 bg-[#f5f5f5] border-b border-zinc-200 flex items-center justify-between select-none">
        <div className="flex items-center space-x-2 text-zinc-600">
          <Terminal className="w-3.5 h-3.5 text-zinc-700" />
          <span className="font-semibold text-[11px] text-zinc-800">Git CLI Execution Log</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-white text-zinc-600 border border-zinc-200 font-mono">
            {logs.length} operations
          </span>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => useGitStore.setState({ logs: [] })}
            title="Clear console output"
            className="p-1 rounded hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => setConsoleOpen(false)}
            title="Close log drawer"
            className="p-1 rounded hover:bg-zinc-200 text-zinc-500 hover:text-zinc-800 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Logs Output List */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1.5 leading-relaxed bg-[#fbfbfb]">
        {logs.length === 0 ? (
          <div className="text-zinc-400 text-[11px] italic p-2">
            No git commands executed yet. Operations will stream here in real time.
          </div>
        ) : (
          logs.map((log) => {
            const isSuccess = log.exitCode === 0;

            return (
              <div key={log.id} className="p-2 rounded bg-white border border-zinc-200 text-[11px] shadow-xs">
                {/* Command Line */}
                <div className="flex items-center justify-between text-zinc-800">
                  <div className="flex items-center space-x-2">
                    {isSuccess ? (
                      <CheckCircle2 className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3 h-3 text-rose-600 flex-shrink-0" />
                    )}
                    <span className="text-zinc-900 font-semibold">$ git {log.args.join(' ')}</span>
                  </div>

                  <div className="flex items-center space-x-2 text-zinc-400 text-[10px]">
                    <span className="flex items-center space-x-1">
                      <Clock className="w-2.5 h-2.5" />
                      <span>{log.durationMs}ms</span>
                    </span>
                  </div>
                </div>

                {/* Stderr or Stdout snippet if any */}
                {log.stderr && (
                  <pre className="mt-1.5 text-rose-700 whitespace-pre-wrap pl-3 border-l-2 border-rose-400 font-mono text-[10px] bg-rose-50/50 p-1.5 rounded-r">
                    {log.stderr.trim()}
                  </pre>
                )}
                {log.stdout && log.stdout.trim() && !log.args.includes('log') && (
                  <pre className="mt-1.5 text-zinc-600 whitespace-pre-wrap pl-3 border-l-2 border-zinc-300 font-mono text-[10px] bg-zinc-50/50 p-1.5 rounded-r">
                    {log.stdout.trim().slice(0, 300)}
                    {log.stdout.length > 300 ? '...' : ''}
                  </pre>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
