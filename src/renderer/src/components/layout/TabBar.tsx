import React, { useState, useRef, useEffect } from 'react';
import { 
  FolderGit2, 
  GitBranch, 
  Plus, 
  X, 
  Minus, 
  Square, 
  Loader2, 
  Code, 
  Terminal, 
  Copy, 
  RotateCw,
  FolderOpen,
  Check,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useGitStore } from '../../stores/useGitStore';
import { gitClient, isElectron } from '../../lib/gitClient';
import logoImg from '../../assets/logo.png';

export const TabBar: React.FC = () => {
  const {
    tabs,
    activeTabId,
    recentRepos,
    switchTab,
    closeTab,
    closeOtherTabs,
    closeTabsToTheRight,
    reorderTabs,
    openRepoDialog,
    openTab,
    nextTab,
    previousTab,
    switchToTabByIndex,
    refreshAll
  } = useGitStore();

  const [isAddMenuOpen, setIsAddMenuOpen] = useState(false);
  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    tabId: string;
    repoPath: string;
  } | null>(null);

  const [draggedTabIndex, setDraggedTabIndex] = useState<number | null>(null);
  const [dragOverTabIndex, setDragOverTabIndex] = useState<number | null>(null);
  const [copiedPath, setCopiedPath] = useState(false);

  const addMenuRef = useRef<HTMLDivElement>(null);
  const tabStripRef = useRef<HTMLDivElement>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);

  // Close menus on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (addMenuRef.current && !addMenuRef.current.contains(e.target as Node)) {
        setIsAddMenuOpen(false);
      }
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setContextMenu(null);
      }
    };
    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Global Chrome keyboard shortcuts: Ctrl+T, Ctrl+W, Ctrl+Tab, Ctrl+1..9
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input or textarea
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.ctrlKey || e.metaKey) {
        if (e.key.toLowerCase() === 't') {
          e.preventDefault();
          openRepoDialog();
        } else if (e.key.toLowerCase() === 'w') {
          e.preventDefault();
          if (activeTabId) {
            closeTab(activeTabId);
          }
        } else if (e.key === 'Tab' || e.key === 'PageDown') {
          e.preventDefault();
          if (e.shiftKey) {
            previousTab();
          } else {
            nextTab();
          }
        } else if (e.key === 'PageUp') {
          e.preventDefault();
          previousTab();
        } else if (/^[1-9]$/.test(e.key)) {
          e.preventDefault();
          const num = parseInt(e.key, 10);
          if (num === 9) {
            switchToTabByIndex(tabs.length - 1);
          } else {
            switchToTabByIndex(num - 1);
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTabId, tabs.length, openRepoDialog, closeTab, nextTab, previousTab, switchToTabByIndex]);

  // Horizontal mouse wheel scrolling for tab strip
  const handleWheel = (e: React.WheelEvent) => {
    if (tabStripRef.current) {
      if (e.deltaY !== 0) {
        tabStripRef.current.scrollLeft += e.deltaY;
      }
    }
  };

  const scrollTabs = (direction: 'left' | 'right') => {
    if (tabStripRef.current) {
      const scrollAmount = 180;
      tabStripRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Drag and Drop Tab Reordering
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
    e.dataTransfer.effectAllowed = 'move';
    setDraggedTabIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverTabIndex !== index) {
      setDragOverTabIndex(index);
    }
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const sourceIndex = draggedTabIndex ?? parseInt(e.dataTransfer.getData('text/plain'), 10);
    if (!isNaN(sourceIndex) && sourceIndex !== dropIndex) {
      reorderTabs(sourceIndex, dropIndex);
    }
    setDraggedTabIndex(null);
    setDragOverTabIndex(null);
  };

  const handleDragEnd = () => {
    setDraggedTabIndex(null);
    setDragOverTabIndex(null);
  };

  // Tab Context Menu Handler
  const handleContextMenu = (e: React.MouseEvent, tabId: string, repoPath: string) => {
    e.preventDefault();
    e.stopPropagation();
    const x = Math.min(e.clientX, window.innerWidth - 200);
    const y = Math.min(e.clientY, window.innerHeight - 250);
    setContextMenu({ x, y, tabId, repoPath });
  };

  const handleCopyPath = (path: string) => {
    navigator.clipboard.writeText(path);
    setCopiedPath(true);
    setTimeout(() => {
      setCopiedPath(false);
      setContextMenu(null);
    }, 800);
  };

  return (
    <div className="h-[38px] chrome-tab-strip border-b border-zinc-300 flex items-stretch justify-between select-none app-drag-region relative z-50 text-xs font-sans">
      {/* Left: App Brand */}
      <div className="flex items-center pl-3 pr-2.5 space-x-2 app-no-drag flex-shrink-0">
        <img src={logoImg} alt="Octocat" className="w-4 h-4 object-contain rounded" />
        <span className="font-semibold text-xs text-zinc-800 tracking-tight hidden md:inline">
          Octocat
        </span>
      </div>

      {/* Center: Chrome Tabs Strip */}
      <div className="flex-1 flex items-end overflow-hidden app-no-drag relative min-w-0 pr-1">
        {/* Scroll Left Button if overflow */}
        <button
          onClick={() => scrollTabs('left')}
          className="h-6 w-5 mb-1.5 flex items-center justify-center text-zinc-500 hover:text-zinc-800 hover:bg-zinc-300/60 rounded transition-colors flex-shrink-0"
          title="Scroll tabs left"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {/* Scrollable Tabs Container */}
        <div 
          ref={tabStripRef}
          onWheel={handleWheel}
          className="flex-1 flex items-end overflow-x-auto no-scrollbar space-x-0 h-full pt-1"
        >
          {tabs.map((tab, index) => {
            const isActive = tab.id === activeTabId;
            const totalChanges = tab.status 
              ? (tab.status.stagedFiles?.length || 0) + 
                (tab.status.unstagedFiles?.length || 0) + 
                (tab.status.untrackedFiles?.length || 0)
              : 0;
            const isDraggingThis = draggedTabIndex === index;
            const isOverThis = dragOverTabIndex === index;

            return (
              <React.Fragment key={tab.id}>
                {/* Inactive tab divider line (hidden if this or previous tab is active) */}
                {index > 0 && !isActive && tabs[index - 1].id !== activeTabId && (
                  <div className="w-[1px] h-3.5 bg-zinc-300/80 self-center flex-shrink-0" />
                )}

                {/* Chrome Tab Container */}
                <div
                  draggable
                  onDragStart={(e) => handleDragStart(e, index)}
                  onDragOver={(e) => handleDragOver(e, index)}
                  onDrop={(e) => handleDrop(e, index)}
                  onDragEnd={handleDragEnd}
                  onClick={() => switchTab(tab.id)}
                  onMouseDown={(e) => {
                    // Middle-click closes tab (Chrome standard)
                    if (e.button === 1) {
                      e.preventDefault();
                      closeTab(tab.id);
                    }
                  }}
                  onContextMenu={(e) => handleContextMenu(e, tab.id, tab.repoPath)}
                  title={`${tab.repoName} (${tab.repoPath})`}
                  className={`
                    group chrome-tab relative flex items-center h-[34px] min-w-[120px] max-w-[210px] flex-1 px-3 cursor-pointer select-none transition-all
                    ${isActive 
                      ? 'chrome-tab-active z-20 font-medium' 
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70 rounded-t-[7px] z-10'
                    }
                    ${isDraggingThis ? 'opacity-40' : ''}
                    ${isOverThis && !isDraggingThis ? 'border-l-2 border-zinc-800' : ''}
                  `}
                >
                  {/* Tab Icon: Loader or Git Folder */}
                  <div className="mr-2 flex-shrink-0 flex items-center justify-center">
                    {tab.isLoading ? (
                      <Loader2 className="w-3.5 h-3.5 text-zinc-500 animate-spin" />
                    ) : (
                      <FolderGit2 className={`w-3.5 h-3.5 ${isActive ? 'text-zinc-800' : 'text-zinc-500 group-hover:text-zinc-700'}`} />
                    )}
                  </div>

                  {/* Tab Title (Repo Name) */}
                  <div className="flex-1 min-w-0 flex items-center space-x-1.5 overflow-hidden">
                    <span className="truncate text-xs tracking-tight">
                      {tab.repoName}
                    </span>

                    {/* Branch Badge (if known) */}
                    {tab.status?.currentBranch && (
                      <span className={`text-[10px] font-mono px-1 py-0.2 rounded truncate max-w-[65px] ${
                        isActive 
                          ? 'bg-zinc-100 text-zinc-700 border border-zinc-200/80' 
                          : 'bg-zinc-200/80 text-zinc-600'
                      }`}>
                        {tab.status.currentBranch}
                      </span>
                    )}

                    {/* Uncommitted changes indicator dot */}
                    {totalChanges > 0 && (
                      <span 
                        title={`${totalChanges} uncommitted changes`}
                        className="w-1.5 h-1.5 rounded-full bg-amber-500 flex-shrink-0"
                      />
                    )}
                  </div>

                  {/* Close Tab Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      closeTab(tab.id);
                    }}
                    title="Close tab (Ctrl+W)"
                    className={`
                      ml-1.5 w-4.5 h-4.5 rounded-full flex items-center justify-center transition-colors flex-shrink-0
                      ${isActive 
                        ? 'text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/80' 
                        : 'opacity-0 group-hover:opacity-100 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-300/80'
                      }
                    `}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              </React.Fragment>
            );
          })}
        </div>

        {/* Scroll Right Button if overflow */}
        <button
          onClick={() => scrollTabs('right')}
          className="h-6 w-5 mb-1.5 flex items-center justify-center text-zinc-500 hover:text-zinc-800 hover:bg-zinc-300/60 rounded transition-colors flex-shrink-0"
          title="Scroll tabs right"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {/* New Tab "+" Button & Quick Open Menu */}
        <div className="relative mb-1 ml-0.5" ref={addMenuRef}>
          <button
            onClick={() => setIsAddMenuOpen(!isAddMenuOpen)}
            title="Open new project tab (Ctrl+T)"
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-zinc-300/80 active:bg-zinc-300 text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
          </button>

          {/* New Tab Dropdown Menu */}
          {isAddMenuOpen && (
            <div className="absolute left-0 mt-1.5 w-72 rounded-lg bg-white border border-zinc-200 shadow-xl py-1.5 z-50 animate-in fade-in-50 zoom-in-95">
              <button
                onClick={() => {
                  setIsAddMenuOpen(false);
                  openRepoDialog();
                }}
                className="w-full flex items-center justify-between px-3 py-2 text-xs text-zinc-800 hover:bg-zinc-100 font-medium transition-colors"
              >
                <div className="flex items-center space-x-2">
                  <FolderOpen className="w-4 h-4 text-zinc-600" />
                  <span>Open Local Repository...</span>
                </div>
                <kbd className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-500 border border-zinc-200 font-mono">
                  Ctrl+T
                </kbd>
              </button>

              {recentRepos.length > 0 && (
                <>
                  <div className="border-t border-zinc-100 my-1 pt-1 px-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Recent Repositories
                  </div>
                  <div className="max-h-56 overflow-y-auto">
                    {recentRepos.map((repo) => {
                      const isAlreadyOpen = tabs.some(
                        t => t.repoPath.toLowerCase() === repo.path.toLowerCase()
                      );

                      return (
                        <button
                          key={repo.path}
                          onClick={() => {
                            setIsAddMenuOpen(false);
                            openTab(repo.path);
                          }}
                          className="w-full flex items-center justify-between px-3 py-1.5 text-xs text-left hover:bg-zinc-50 transition-colors"
                        >
                          <div className="min-w-0 pr-2">
                            <div className="font-medium text-zinc-900 truncate">{repo.name}</div>
                            <div className="text-[10px] text-zinc-400 truncate">{repo.path}</div>
                          </div>
                          {isAlreadyOpen && (
                            <span className="text-[10px] font-medium text-zinc-400 bg-zinc-100 px-1.5 py-0.5 rounded flex-shrink-0">
                              Open
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right: Window Controls */}
      <div className="flex items-center space-x-1 pl-2 pr-1 app-no-drag flex-shrink-0">
        {isElectron && (
          <div className="flex items-center">
            <button
              onClick={() => gitClient.minimizeWindow()}
              title="Minimize"
              className="w-9 h-7 flex items-center justify-center hover:bg-zinc-300/70 text-zinc-600 hover:text-zinc-900 transition-colors rounded"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => gitClient.maximizeWindow()}
              title="Maximize"
              className="w-9 h-7 flex items-center justify-center hover:bg-zinc-300/70 text-zinc-600 hover:text-zinc-900 transition-colors rounded"
            >
              <Square className="w-2.5 h-2.5" />
            </button>
            <button
              onClick={() => gitClient.closeWindow()}
              title="Close"
              className="w-9 h-7 flex items-center justify-center hover:bg-rose-600 hover:text-white text-zinc-600 transition-colors rounded"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Custom Tab Context Menu (Right Click) */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          style={{ top: contextMenu.y, left: contextMenu.x }}
          className="fixed w-52 rounded-lg bg-white border border-zinc-200 shadow-xl py-1 z-50 animate-in fade-in-50 zoom-in-95 text-xs text-zinc-700"
        >
          <button
            onClick={() => {
              closeTab(contextMenu.tabId);
              setContextMenu(null);
            }}
            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-100 transition-colors text-left"
          >
            <span>Close Tab</span>
            <span className="text-[10px] text-zinc-400 font-mono">Ctrl+W</span>
          </button>
          <button
            onClick={() => {
              closeOtherTabs(contextMenu.tabId);
              setContextMenu(null);
            }}
            className="w-full flex items-center px-3 py-1.5 hover:bg-zinc-100 transition-colors text-left"
          >
            <span>Close Other Tabs</span>
          </button>
          <button
            onClick={() => {
              closeTabsToTheRight(contextMenu.tabId);
              setContextMenu(null);
            }}
            className="w-full flex items-center px-3 py-1.5 hover:bg-zinc-100 transition-colors text-left"
          >
            <span>Close Tabs to the Right</span>
          </button>

          <div className="border-t border-zinc-100 my-1" />

          <button
            onClick={() => {
              refreshAll();
              setContextMenu(null);
            }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 hover:bg-zinc-100 transition-colors text-left"
          >
            <RotateCw className="w-3.5 h-3.5 text-zinc-500" />
            <span>Reload Repository</span>
          </button>

          <button
            onClick={() => handleCopyPath(contextMenu.repoPath)}
            className="w-full flex items-center justify-between px-3 py-1.5 hover:bg-zinc-100 transition-colors text-left"
          >
            <div className="flex items-center space-x-2">
              {copiedPath ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5 text-zinc-500" />
              )}
              <span>{copiedPath ? 'Copied!' : 'Copy Path'}</span>
            </div>
          </button>

          <div className="border-t border-zinc-100 my-1" />

          <button
            onClick={() => {
              gitClient.openInVSCode(contextMenu.repoPath);
              setContextMenu(null);
            }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 hover:bg-zinc-100 transition-colors text-left"
          >
            <Code className="w-3.5 h-3.5 text-zinc-500" />
            <span>Open in VS Code</span>
          </button>
          <button
            onClick={() => {
              gitClient.openInTerminal(contextMenu.repoPath);
              setContextMenu(null);
            }}
            className="w-full flex items-center space-x-2 px-3 py-1.5 hover:bg-zinc-100 transition-colors text-left"
          >
            <Terminal className="w-3.5 h-3.5 text-zinc-500" />
            <span>Open in PowerShell</span>
          </button>
        </div>
      )}
    </div>
  );
};
