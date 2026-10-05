import React, { useState } from 'react';
import { 
  FolderOpen, 
  FolderGit2, 
  Search, 
  ArrowRight, 
  Code, 
  Terminal, 
  Copy, 
  Check, 
  Plus
} from 'lucide-react';
import { useGitStore } from '../stores/useGitStore';
import { gitClient } from '../lib/gitClient';
import logoImg from '../assets/logo.png';

export const NewTabPage: React.FC = () => {
  const {
    tabs,
    recentRepos,
    openRepoDialog,
    openProjectFromNewTab,
    switchTab
  } = useGitStore();

  const [search, setSearch] = useState('');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const handleCopyPath = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(path);
    setCopiedPath(path);
    setTimeout(() => setCopiedPath(null), 1200);
  };

  const handleOpenVSCode = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    gitClient.openInVSCode(path);
  };

  const handleOpenTerminal = (e: React.MouseEvent, path: string) => {
    e.stopPropagation();
    gitClient.openInTerminal(path);
  };

  // Filter recent repositories by name or path
  const filteredRepos = recentRepos.filter(repo => 
    repo.name.toLowerCase().includes(search.toLowerCase()) ||
    repo.path.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex-1 h-full overflow-y-auto bg-[#fbfbfb] flex flex-col items-center py-10 px-6 select-none font-sans animate-in fade-in-50 duration-150">
      <div className="w-full max-w-2xl flex flex-col items-center">
        
        {/* Brand & Greeting Banner */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative mb-3">
            <div className="w-14 h-14 rounded-2xl bg-white border border-black/[0.08] shadow-[0_2px_8px_rgba(0,0,0,0.04)] flex items-center justify-center">
              <img src={logoImg} alt="Octocat" className="w-8 h-8 object-contain rounded-md" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#007aff] text-white flex items-center justify-center shadow-sm">
              <Plus className="w-3 h-3 stroke-[2.5]" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-zinc-900 tracking-tight mb-1">
            New Project Tab
          </h1>
          <p className="text-xs text-zinc-500 max-w-md leading-relaxed">
            Open a local Git repository, pick from recent projects, or switch to an already active workspace.
          </p>
        </div>

        {/* Primary Action Card: Open Local Repository */}
        <div className="w-full mb-8">
          <div 
            onClick={() => openRepoDialog()}
            className="group relative flex items-center justify-between p-4 rounded-xl bg-white border border-black/[0.08] hover:border-black/[0.18] hover:shadow-macos-md cursor-pointer transition-all duration-150"
          >
            <div className="flex items-center space-x-3.5 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-[#007aff]/10 text-[#007aff] border border-[#007aff]/20 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                <FolderOpen className="w-5 h-5 stroke-[1.8]" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-zinc-900 flex items-center space-x-2">
                  <span>Open Local Repository...</span>
                  <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-[4px] bg-black/[0.04] text-zinc-600 border border-black/[0.06]">
                    Browse Folder
                  </span>
                </div>
                <div className="text-xs text-zinc-500 truncate mt-0.5">
                  Select any existing Git repository on your local drive to open in this tab
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-2 flex-shrink-0 ml-3">
              <kbd className="text-[10px] px-2 py-1 rounded bg-white text-zinc-500 border border-black/[0.1] font-mono shadow-[0_1px_1px_rgba(0,0,0,0.04)] hidden sm:inline-block">
                Ctrl+O
              </kbd>
              <div className="w-7 h-7 rounded-full bg-black/[0.05] group-hover:bg-[#007aff] text-zinc-500 group-hover:text-white flex items-center justify-center transition-colors">
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </div>
          </div>
        </div>

        {/* Recent Repositories Section */}
        <div className="w-full flex flex-col">
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-semibold text-zinc-800 tracking-tight">
                Recent Projects
              </span>
              <span className="px-2 py-0.2 rounded-full text-[10px] font-medium bg-black/[0.06] text-zinc-700">
                {recentRepos.length}
              </span>
            </div>

            {/* Quick Search Filter */}
            {recentRepos.length > 3 && (
              <div className="relative">
                <Search className="w-3 h-3 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Filter recent..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="macos-input pl-7 pr-2.5 py-1 text-xs w-44 text-zinc-800 placeholder-zinc-400 transition-colors font-mono"
                />
              </div>
            )}
          </div>

          {recentRepos.length === 0 ? (
            <div className="p-8 text-center bg-white border border-black/[0.08] rounded-xl shadow-macos-xs">
              <FolderGit2 className="w-8 h-8 text-zinc-400 mx-auto mb-2 opacity-60" />
              <p className="text-xs font-medium text-zinc-700 mb-1">No recent repositories found</p>
              <p className="text-[11px] text-zinc-400">Click &quot;Open Local Repository&quot; above to select a project folder.</p>
            </div>
          ) : (
            <div className="flex flex-col space-y-2">
              {filteredRepos.map((repo) => {
                // Check if this project is already open in another tab
                const existingOpenTab = tabs.find(
                  t => !t.isNewTab && t.repoPath.toLowerCase() === repo.path.toLowerCase()
                );
                const isAlreadyOpen = Boolean(existingOpenTab);

                return (
                  <div
                    key={repo.path}
                    onClick={() => {
                      if (isAlreadyOpen && existingOpenTab) {
                        switchTab(existingOpenTab.id);
                      } else {
                        openProjectFromNewTab(repo.path);
                      }
                    }}
                    className={`
                      group relative flex items-center justify-between p-3 rounded-xl bg-white border transition-all cursor-pointer
                      ${isAlreadyOpen 
                        ? 'border-[#007aff]/30 hover:border-[#007aff]/60 hover:shadow-macos-sm bg-[#007aff]/[0.02]' 
                        : 'border-black/[0.08] hover:border-black/[0.16] hover:shadow-macos-sm'
                      }
                    `}
                  >
                    {/* Left: Project Info */}
                    <div className="flex items-center space-x-3 min-w-0 pr-2">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        isAlreadyOpen ? 'bg-[#007aff]/15 text-[#007aff]' : 'bg-black/[0.05] text-zinc-600'
                      }`}>
                        <FolderGit2 className="w-4 h-4 stroke-[1.8]" />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center space-x-2">
                          <span className="text-xs font-semibold text-zinc-900 truncate">
                            {repo.name}
                          </span>
                          
                          {/* If already open, prominent badge! */}
                          {isAlreadyOpen && (
                            <span className="flex items-center space-x-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#007aff]/15 text-[#007aff] border border-[#007aff]/30">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#007aff] animate-pulse" />
                              <span>Open in Tab</span>
                            </span>
                          )}
                        </div>

                        <div className="text-[11px] text-zinc-400 font-mono truncate max-w-md mt-0.5">
                          {repo.path}
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex items-center space-x-1.5 flex-shrink-0">
                      {/* Secondary quick action buttons (VS Code, Terminal, Copy Path) */}
                      <button
                        onClick={(e) => handleCopyPath(e, repo.path)}
                        title="Copy repository path"
                        className="macos-btn p-1.5 text-zinc-500 hover:text-zinc-800"
                      >
                        {copiedPath === repo.path ? (
                          <Check className="w-3.5 h-3.5 text-[#34c759]" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={(e) => handleOpenVSCode(e, repo.path)}
                        title="Open in VS Code"
                        className="macos-btn p-1.5 text-zinc-500 hover:text-zinc-800"
                      >
                        <Code className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={(e) => handleOpenTerminal(e, repo.path)}
                        title="Open in PowerShell"
                        className="macos-btn p-1.5 text-zinc-500 hover:text-zinc-800"
                      >
                        <Terminal className="w-3.5 h-3.5" />
                      </button>

                      {/* Main Action Button */}
                      {isAlreadyOpen ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (existingOpenTab) switchTab(existingOpenTab.id);
                          }}
                          className="macos-btn-primary px-3 py-1 space-x-1 text-xs ml-1"
                        >
                          <span>Switch to Tab</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      ) : (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openProjectFromNewTab(repo.path);
                          }}
                          className="macos-btn px-3 py-1 space-x-1 text-xs font-semibold text-zinc-900 ml-1"
                        >
                          <span>Open</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Keyboard Shortcuts Hint Bar */}
        <div className="mt-10 pt-4 border-t border-black/[0.08] w-full flex items-center justify-center space-x-4 text-[11px] text-zinc-400">
          <div className="flex items-center space-x-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-white text-zinc-600 border border-black/[0.1] font-mono shadow-[0_1px_1px_rgba(0,0,0,0.03)]">Ctrl+T</kbd>
            <span>New Tab</span>
          </div>
          <span>&bull;</span>
          <div className="flex items-center space-x-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-white text-zinc-600 border border-black/[0.1] font-mono shadow-[0_1px_1px_rgba(0,0,0,0.03)]">Ctrl+W</kbd>
            <span>Close Tab</span>
          </div>
          <span>&bull;</span>
          <div className="flex items-center space-x-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-white text-zinc-600 border border-black/[0.1] font-mono shadow-[0_1px_1px_rgba(0,0,0,0.03)]">Ctrl+Tab</kbd>
            <span>Switch Tabs</span>
          </div>
          <span>&bull;</span>
          <div className="flex items-center space-x-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-white text-zinc-600 border border-black/[0.1] font-mono shadow-[0_1px_1px_rgba(0,0,0,0.03)]">Ctrl+K</kbd>
            <span>Commands</span>
          </div>
        </div>

      </div>
    </div>
  );
};
