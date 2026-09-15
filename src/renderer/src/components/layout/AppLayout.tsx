import React, { useCallback, useEffect, useRef, useState } from 'react';
import { TitleBar } from './TitleBar';
import { Sidebar } from './Sidebar';
import { CommitGraph } from '../../features/graph/CommitGraph';
import { WorkingChangesView } from '../../features/changes/WorkingChangesView';
import { CommitInspector } from '../../features/commits/CommitInspector';
import { DiffViewer } from '../../features/diff/DiffViewer';
import { GitConsoleDrawer } from '../GitConsoleDrawer';
import { CommandPalette } from '../CommandPalette';
import { NewBranchModal } from '../NewBranchModal';
import { GitFlowModal } from '../GitFlowModal';
import { MergeBranchModal } from '../MergeBranchModal';
import { BranchCompareModal } from '../BranchCompareModal';
import { useGitStore } from '../../stores/useGitStore';
import { AlertCircle, X, FolderOpen, Loader2 } from 'lucide-react';

const SIDEBAR_MIN_WIDTH = 200;
const SIDEBAR_MAX_WIDTH = 480;
const SIDEBAR_DEFAULT_WIDTH = 260;
const SIDEBAR_WIDTH_STORAGE_KEY = 'gitflow:sidebarWidth';

export const AppLayout: React.FC = () => {
  const {
    init,
    repoPath,
    activeView,
    error,
    clearError,
    isLoading,
    openRepoDialog
  } = useGitStore();

  const [sidebarWidth, setSidebarWidth] = useState<number>(() => {
    if (typeof window === 'undefined') return SIDEBAR_DEFAULT_WIDTH;
    const stored = Number(window.localStorage.getItem(SIDEBAR_WIDTH_STORAGE_KEY));
    return Number.isFinite(stored) && stored >= SIDEBAR_MIN_WIDTH && stored <= SIDEBAR_MAX_WIDTH
      ? stored
      : SIDEBAR_DEFAULT_WIDTH;
  });
  const [isResizingSidebar, setIsResizingSidebar] = useState(false);
  const workspaceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    init();
  }, [init]);

  const handleSidebarResizeStart = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizingSidebar(true);
  }, []);

  useEffect(() => {
    if (!isResizingSidebar) return;

    const handleMouseMove = (e: MouseEvent) => {
      const originLeft = workspaceRef.current?.getBoundingClientRect().left ?? 0;
      const next = Math.min(SIDEBAR_MAX_WIDTH, Math.max(SIDEBAR_MIN_WIDTH, e.clientX - originLeft));
      setSidebarWidth(next);
    };
    const handleMouseUp = () => setIsResizingSidebar(false);

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    const previousCursor = document.body.style.cursor;
    const previousUserSelect = document.body.style.userSelect;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = previousCursor;
      document.body.style.userSelect = previousUserSelect;
    };
  }, [isResizingSidebar]);

  useEffect(() => {
    window.localStorage.setItem(SIDEBAR_WIDTH_STORAGE_KEY, String(sidebarWidth));
  }, [sidebarWidth]);

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-zinc-100 overflow-hidden font-sans">
      {/* Frameless / Window Title Bar */}
      <TitleBar />

      {/* Global Error Toast Notification */}
      {error && (
        <div className="bg-rose-950/90 border-b border-rose-800/80 px-4 py-2 flex items-center justify-between text-xs text-rose-200 z-50 animate-in slide-in-from-top-2">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button 
            onClick={clearError}
            className="p-0.5 rounded hover:bg-rose-900 text-rose-300 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Workspace */}
      <div ref={workspaceRef} className="flex-1 flex overflow-hidden relative">
        {/* Left Navigation Sidebar */}
        <Sidebar width={sidebarWidth} />

        {/* Sidebar Resize Handle */}
        <div
          onMouseDown={handleSidebarResizeStart}
          role="separator"
          aria-orientation="vertical"
          title="Drag to resize sidebar"
          className="relative w-0 flex-shrink-0 z-10 cursor-col-resize group"
        >
          <div className="absolute inset-y-0 -left-1.5 w-3" />
          <div
            className={`absolute inset-y-0 left-0 w-px transition-colors ${
              isResizingSidebar ? 'bg-indigo-500' : 'bg-transparent group-hover:bg-indigo-500'
            }`}
          />
        </div>

        {/* Workspace Canvas / Center and Right Panels */}
        {!repoPath ? (
          /* Empty State: No repository open */
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-zinc-950/50">
            <div className="w-16 h-16 rounded-2xl bg-indigo-950/40 border border-indigo-800/40 flex items-center justify-center mb-4 text-indigo-400 shadow-glow">
              <FolderOpen className="w-8 h-8 stroke-[1.5]" />
            </div>
            <h2 className="text-lg font-semibold text-zinc-100 mb-1">Welcome to GitFlow</h2>
            <p className="text-xs text-zinc-400 max-w-sm mb-5">
              Open a local Git repository to visualize branches, commit history, and stage changes.
            </p>
            <button
              onClick={() => openRepoDialog()}
              className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white shadow-glow transition-all"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Open Repository</span>
            </button>
          </div>
        ) : (
          /* Active Three-Panel Split */
          <div className="flex-1 flex overflow-hidden">
            {/* Center Panel: Commit Graph OR Changes view */}
            <div className="flex-1 h-full overflow-hidden border-r border-border">
              {activeView === 'graph' ? <CommitGraph /> : <WorkingChangesView />}
            </div>

            {/* Right Panel: Commit Details / Diff Viewer */}
            <div className="w-[480px] lg:w-[560px] xl:w-[620px] h-full overflow-hidden bg-panel">
              {activeView === 'graph' ? (
                <CommitInspector />
              ) : (
                <div className="h-full flex flex-col">
                  <DiffViewer />
                </div>
              )}
            </div>
          </div>
        )}

        {/* Loading Overlay */}
        {isLoading && (
          <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center z-30">
            <div className="flex items-center space-x-2 px-4 py-2 rounded-lg bg-zinc-900/90 border border-border shadow-xl text-xs text-zinc-200">
              <Loader2 className="w-4 h-4 text-indigo-400 animate-spin" />
              <span>Executing Git operation...</span>
            </div>
          </div>
        )}
      </div>

      {/* Expandable Git Output Terminal Console Drawer */}
      <GitConsoleDrawer />

      {/* Global Modals & Overlays */}
      <CommandPalette />
      <NewBranchModal />
      <GitFlowModal />
      <MergeBranchModal />
      <BranchCompareModal />
    </div>
  );
};
