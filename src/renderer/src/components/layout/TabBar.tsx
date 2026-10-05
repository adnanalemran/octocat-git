import React, { useState, useRef, useEffect, useCallback } from 'react';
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
    switchTab,
    closeTab,
    closeOtherTabs,
    closeTabsToTheRight,
    reorderTabs,
    openRepoDialog,
    openNewTab,
    openTab,
    nextTab,
    previousTab,
    switchToTabByIndex,
    refreshAll
  } = useGitStore();

  const [contextMenu, setContextMenu] = useState<{
    x: number;
    y: number;
    tabId: string;
    repoPath: string;
  } | null>(null);

  const [draggedTabIndex, setDraggedTabIndex] = useState<number | null>(null);
  const [dragOverTabIndex, setDragOverTabIndex] = useState<number | null>(null);
  const [hoveredTabIndex, setHoveredTabIndex] = useState<number | null>(null);
  const [copiedPath, setCopiedPath] = useState(false);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const tabStripRef = useRef<HTMLDivElement>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);

  // Check scroll availability for navigation chevrons
  const updateScrollButtons = useCallback(() => {
    if (tabStripRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tabStripRef.current;
      setCanScrollLeft(scrollLeft > 2);
      setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 2);
    }
  }, []);

  useEffect(() => {
    updateScrollButtons();
    const el = tabStripRef.current;
    if (!el) return;
    el.addEventListener('scroll', updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);
    return () => {
      el.removeEventListener('scroll', updateScrollButtons);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [tabs.length, updateScrollButtons]);

  // Close context menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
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
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }

      if (e.ctrlKey || e.metaKey) {
        if (e.key.toLowerCase() === 't') {
          e.preventDefault();
          openNewTab();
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
    const x = Math.min(e.clientX, window.innerWidth - 210);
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

  const handleHeaderDoubleClick = (e: React.MouseEvent) => {
    // Only toggle maximize when double-clicking draggable background areas
    const target = e.target as HTMLElement;
    if (
      target.classList.contains('app-drag-region') ||
      target.id === 'tab-drag-area' ||
      target.id === 'brand-drag-area'
    ) {
      gitClient.maximizeWindow();
    }
  };

  const activeIndex = tabs.findIndex(t => t.id === activeTabId);

  return (
    <div 
      onDoubleClick={handleHeaderDoubleClick}
      className="h-[38px] chrome-tab-strip border-b border-zinc-300 flex items-stretch select-none app-drag-region relative z-50 text-xs font-sans"
    >
      {/* Left: App Brand - Draggable Window Header Region */}
      <div 
        id="brand-drag-area"
        className="flex items-center pl-3 pr-2.5 space-x-2 app-drag-region flex-shrink-0 cursor-default select-none"
        title="Octocat - Drag to move window"
      >
        <img src={logoImg} alt="Octocat" className="w-4 h-4 object-contain rounded pointer-events-none" />
        <span className="font-semibold text-xs text-zinc-800 tracking-tight hidden sm:inline pointer-events-none">
          Octocat
        </span>
      </div>

      {/* Scroll Left Button (if tabs overflow) */}
      {canScrollLeft && (
        <button
          onClick={() => scrollTabs('left')}
          className="h-6 w-5 mb-1.5 self-end flex items-center justify-center text-zinc-500 hover:text-zinc-800 hover:bg-zinc-300/60 rounded transition-colors flex-shrink-0 app-no-drag"
          title="Scroll tabs left"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Tabs List (Only as wide as the tabs + plus button!) */}
      <div 
        ref={tabStripRef}
        onWheel={handleWheel}
        className="flex items-end overflow-x-auto no-scrollbar space-x-0 h-full pt-1 app-drag-region flex-shrink max-w-[calc(100vw-220px)]"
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

          // In Chrome, vertical divider between tab[i-1] and tab[i] hides if either is active or hovered
          const hideDivider = 
            index === 0 || 
            isActive || 
            index - 1 === activeIndex ||
            hoveredTabIndex === index || 
            hoveredTabIndex === index - 1;

          return (
            <React.Fragment key={tab.id}>
              {/* Vertical divider line */}
              {index > 0 && (
                <div 
                  className={`w-[1px] h-3.5 self-center flex-shrink-0 transition-opacity duration-150 ${
                    hideDivider ? 'opacity-0' : 'bg-zinc-300/90'
                  }`} 
                />
              )}

              {/* Chrome Tab Container */}
              <div
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={(e) => handleDragOver(e, index)}
                onDrop={(e) => handleDrop(e, index)}
                onDragEnd={handleDragEnd}
                onMouseEnter={() => setHoveredTabIndex(index)}
                onMouseLeave={() => setHoveredTabIndex(null)}
                onClick={() => switchTab(tab.id)}
                onMouseDown={(e) => {
                  // Middle-click closes tab (Chrome standard)
                  if (e.button === 1) {
                    e.preventDefault();
                    closeTab(tab.id);
                  }
                }}
                onContextMenu={(e) => handleContextMenu(e, tab.id, tab.repoPath)}
                title={`${tab.repoName} — ${tab.repoPath}`}
                className={`
                  group chrome-tab app-no-drag relative flex items-center h-[34px] min-w-[120px] max-w-[320px] px-3 cursor-pointer select-none transition-all
                  ${isActive 
                    ? 'chrome-tab-active z-20 font-medium' 
                    : 'text-zinc-600 hover:text-zinc-900 hover:bg-zinc-200/70 rounded-t-[7px] z-10'
                  }
                  ${isDraggingThis ? 'opacity-35 scale-95' : ''}
                  ${isOverThis && !isDraggingThis ? 'border-l-2 border-zinc-800' : ''}
                `}
              >
                {/* Tab Icon: Loader or Plus for New Tab or Git Folder */}
                <div className="mr-2 flex-shrink-0 flex items-center justify-center pointer-events-none">
                  {tab.isLoading ? (
                    <Loader2 className="w-3.5 h-3.5 text-zinc-500 animate-spin" />
                  ) : tab.isNewTab ? (
                    <Plus className="w-3.5 h-3.5 text-blue-600 stroke-[2.5]" />
                  ) : (
                    <FolderGit2 className={`w-3.5 h-3.5 ${isActive ? 'text-zinc-800' : 'text-zinc-500 group-hover:text-zinc-700'}`} />
                  )}
                </div>

                {/* Tab Title (Repo Name) */}
                <div className="flex-1 min-w-0 flex items-center space-x-1.5 overflow-hidden pointer-events-none">
                  <span className={`truncate text-xs tracking-tight ${tab.isNewTab ? 'text-zinc-700 font-medium' : 'font-medium'}`} title={tab.repoName}>
                    {tab.repoName}
                  </span>

                  {/* Branch Badge (if known) */}
                  {!tab.isNewTab && tab.status?.currentBranch && (
                    <span className={`text-[10px] font-mono px-1 py-0.2 rounded truncate max-w-[65px] ${
                      isActive 
                        ? 'bg-zinc-100 text-zinc-700 border border-zinc-200/80' 
                        : 'bg-zinc-200/80 text-zinc-600'
                    }`}>
                      {tab.status.currentBranch}
                    </span>
                  )}

                  {/* Uncommitted changes indicator dot */}
                  {!tab.isNewTab && totalChanges > 0 && (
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
                    ml-1.5 w-4.5 h-4.5 rounded-full flex items-center justify-center transition-colors flex-shrink-0 app-no-drag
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

        {/* New Tab "+" Button */}
        <div className="relative mb-1 ml-1 app-no-drag flex-shrink-0">
          <button
            onClick={() => openNewTab()}
            title="New project tab (Ctrl+T)"
            className="w-7 h-7 flex items-center justify-center rounded-full hover:bg-zinc-300/80 active:bg-zinc-300 text-zinc-600 hover:text-zinc-900 transition-colors"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
          </button>
        </div>
      </div>

      {/* Scroll Right Button (if tabs overflow) */}
      {canScrollRight && (
        <button
          onClick={() => scrollTabs('right')}
          className="h-6 w-5 mb-1.5 self-end flex items-center justify-center text-zinc-500 hover:text-zinc-800 hover:bg-zinc-300/60 rounded transition-colors flex-shrink-0 app-no-drag"
          title="Scroll tabs right"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      )}

      {/* Dedicated Chrome Draggable Window Header Region (Fills all space between tabs and window controls!) */}
      <div 
        id="tab-drag-area"
        className="flex-1 h-full app-drag-region min-w-[24px] cursor-default"
        title="Double-click to toggle maximize"
      />

      {/* Right: Native Window Controls */}
      <div className="flex items-center space-x-0.5 pl-2 pr-1 app-no-drag flex-shrink-0">
        {isElectron && (
          <div className="flex items-center">
            <button
              onClick={() => gitClient.minimizeWindow()}
              title="Minimize"
              className="w-10 h-7 flex items-center justify-center hover:bg-zinc-300/70 text-zinc-600 hover:text-zinc-900 transition-colors rounded"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => gitClient.maximizeWindow()}
              title="Maximize"
              className="w-10 h-7 flex items-center justify-center hover:bg-zinc-300/70 text-zinc-600 hover:text-zinc-900 transition-colors rounded"
            >
              <Square className="w-2.5 h-2.5" />
            </button>
            <button
              onClick={() => gitClient.closeWindow()}
              title="Close"
              className="w-10 h-7 flex items-center justify-center hover:bg-rose-600 hover:text-white text-zinc-600 transition-colors rounded"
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
