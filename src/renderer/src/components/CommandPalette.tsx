import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  GitBranch, 
  ArrowUpToLine, 
  ArrowDownToLine, 
  RotateCw, 
  Plus, 
  Code, 
  Terminal, 
  FolderGit2, 
  Check, 
  Layers, 
  FileText,
  GitMerge,
  GitFork,
  GitCompare,
  ChevronRight,
  ChevronLeft,
  X
} from 'lucide-react';
import { useGitStore } from '../stores/useGitStore';
import { gitClient } from '../lib/gitClient';

export const CommandPalette: React.FC = () => {
  const {
    isCommandPaletteOpen,
    setCommandPaletteOpen,
    repoPath,
    branches,
    setActiveView,
    setNewBranchModalOpen,
    setMergeModalOpen,
    setCompareModalOpen,
    setGitFlowModalOpen,
    stageAll,
    unstageAll,
    fetch,
    pull,
    push,
    checkoutBranch,
    openRepoDialog,
    tabs,
    activeTabId,
    switchTab,
    closeTab,
    nextTab,
    previousTab
  } = useGitStore();

  const [search, setSearch] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(!isCommandPaletteOpen);
      } else if (e.key === 'Escape' && isCommandPaletteOpen) {
        setCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen, setCommandPaletteOpen]);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setSearch('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isCommandPaletteOpen]);

  if (!isCommandPaletteOpen) return null;

  interface CommandItem {
    id: string;
    title: string;
    category: string;
    icon: React.ReactNode;
    action: () => void;
  }

  const commands: CommandItem[] = [
    {
      id: 'view-graph',
      title: 'View Commit History Graph',
      category: 'Navigation',
      icon: <GitBranch className="w-4 h-4 text-blue-600" />,
      action: () => setActiveView('graph')
    },
    {
      id: 'view-changes',
      title: 'View Working Tree Changes',
      category: 'Navigation',
      icon: <FileText className="w-4 h-4 text-amber-600" />,
      action: () => setActiveView('changes')
    },
    {
      id: 'stage-all',
      title: 'Stage All Changed Files',
      category: 'Working Tree',
      icon: <Plus className="w-4 h-4 text-emerald-600" />,
      action: () => stageAll()
    },
    {
      id: 'unstage-all',
      title: 'Unstage All Files',
      category: 'Working Tree',
      icon: <Plus className="w-4 h-4 text-zinc-500" />,
      action: () => unstageAll()
    },
    {
      id: 'new-branch',
      title: 'Create New Branch...',
      category: 'Branches',
      icon: <Plus className="w-4 h-4 text-blue-600" />,
      action: () => setNewBranchModalOpen(true)
    },
    {
      id: 'merge-branch',
      title: 'Merge Branch into current branch...',
      category: 'Branches',
      icon: <GitMerge className="w-4 h-4 text-purple-600" />,
      action: () => setMergeModalOpen(true)
    },
    {
      id: 'compare-branches',
      title: 'Compare Branches (Diff & Commits)...',
      category: 'Branches',
      icon: <GitCompare className="w-4 h-4 text-purple-600" />,
      action: () => setCompareModalOpen(true)
    },
    {
      id: 'git-flow',
      title: 'Git Flow: Features, Releases & Hotfixes...',
      category: 'Git Flow',
      icon: <GitFork className="w-4 h-4 text-purple-600" />,
      action: () => setGitFlowModalOpen(true)
    },
    {
      id: 'fetch-all',
      title: 'Fetch All Remotes',
      category: 'Sync',
      icon: <RotateCw className="w-4 h-4 text-zinc-500" />,
      action: () => fetch()
    },
    {
      id: 'pull-remote',
      title: 'Pull Changes from Upstream',
      category: 'Sync',
      icon: <ArrowDownToLine className="w-4 h-4 text-sky-600" />,
      action: () => pull()
    },
    {
      id: 'push-remote',
      title: 'Push Commits to Remote',
      category: 'Sync',
      icon: <ArrowUpToLine className="w-4 h-4 text-emerald-600" />,
      action: () => push()
    },
    {
      id: 'open-repo',
      title: 'Open Another Repository...',
      category: 'Repository',
      icon: <FolderGit2 className="w-4 h-4 text-zinc-700" />,
      action: () => openRepoDialog()
    },
    ...(repoPath ? [
      {
        id: 'open-vscode',
        title: 'Open Repository in VS Code',
        category: 'External',
        icon: <Code className="w-4 h-4 text-sky-600" />,
        action: () => gitClient.openInVSCode(repoPath)
      },
      {
        id: 'open-terminal',
        title: 'Open Repository in PowerShell',
        category: 'External',
        icon: <Terminal className="w-4 h-4 text-emerald-600" />,
        action: () => gitClient.openInTerminal(repoPath)
      }
    ] : []),
    ...branches.slice(0, 8).map(b => ({
      id: `checkout-${b.name}`,
      title: `Checkout branch '${b.name}'`,
      category: 'Checkout',
      icon: <GitBranch className="w-4 h-4 text-zinc-600" />,
      action: () => checkoutBranch(b.name)
    })),
    // Tabs & Multiple Projects
    {
      id: 'tab-new',
      title: 'New Tab: Open Local Project...',
      category: 'Tabs',
      icon: <Plus className="w-4 h-4 text-blue-600" />,
      action: () => openRepoDialog()
    },
    ...(tabs.length > 1 ? [
      {
        id: 'tab-next',
        title: 'Next Tab',
        category: 'Tabs',
        icon: <ChevronRight className="w-4 h-4 text-zinc-600" />,
        action: () => nextTab()
      },
      {
        id: 'tab-prev',
        title: 'Previous Tab',
        category: 'Tabs',
        icon: <ChevronLeft className="w-4 h-4 text-zinc-600" />,
        action: () => previousTab()
      },
    ] : []),
    ...(activeTabId ? [
      {
        id: 'tab-close',
        title: 'Close Active Tab',
        category: 'Tabs',
        icon: <X className="w-4 h-4 text-rose-600" />,
        action: () => closeTab(activeTabId)
      }
    ] : []),
    ...tabs.filter(t => t.id !== activeTabId).map(t => ({
      id: `tab-switch-${t.id}`,
      title: `Switch to Tab: ${t.repoName}`,
      category: 'Tabs',
      icon: <FolderGit2 className="w-4 h-4 text-zinc-600" />,
      action: () => switchTab(t.id)
    }))
  ];

  const filteredCommands = commands.filter(c => 
    c.title.toLowerCase().includes(search.toLowerCase()) ||
    c.category.toLowerCase().includes(search.toLowerCase())
  );

  const handleSelect = (cmd: CommandItem) => {
    setCommandPaletteOpen(false);
    cmd.action();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        handleSelect(filteredCommands[selectedIndex]);
      }
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 bg-black/35 backdrop-blur-[4px] flex items-start justify-center pt-24 select-none animate-in fade-in-20 duration-100"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div 
        className="w-full max-w-xl bg-white/95 backdrop-blur-xl border border-black/[0.12] rounded-2xl shadow-macos-modal overflow-hidden animate-in zoom-in-95 duration-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-black/[0.08] bg-[#fbfbfb]">
          <Search className="w-4 h-4 text-zinc-400 mr-3 flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Type a command or search branches..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            className="flex-1 bg-transparent border-none text-sm text-zinc-900 placeholder-zinc-400 focus:outline-none font-medium"
          />
          <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-white text-zinc-500 border border-black/[0.1] font-mono shadow-[0_1px_1px_rgba(0,0,0,0.03)]">
            ESC
          </kbd>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-1.5 space-y-0.5 bg-white/80">
          {filteredCommands.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-400">
              No matching commands found
            </div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={cmd.id}
                  onClick={() => handleSelect(cmd)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs transition-colors text-left group/cmd ${
                    isSelected
                      ? 'bg-[#007aff] text-white font-medium shadow-sm'
                      : 'hover:bg-black/[0.04] text-zinc-800'
                  }`}
                >
                  <div className="flex items-center space-x-3 truncate">
                    <span className={isSelected ? 'text-white brightness-125' : ''}>{cmd.icon}</span>
                    <span className="truncate">{cmd.title}</span>
                  </div>
                  <span className={`text-[10px] uppercase tracking-wider ${isSelected ? 'text-white/80' : 'text-zinc-400'}`}>
                    {cmd.category}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
