import React, { useEffect, useState, useRef } from 'react';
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

  // App Section Resizing State
  const [sidebarWidth, setSidebarWidth] = useState(256);
  const [rightPanelWidth, setRightPanelWidth] = useState(520);
  const isDraggingSidebarRef = useRef(false);
  const isDraggingRightRef = useRef(false);

  useEffect(() => {
    init();
  }, [init]);

  // Handle panel drag resizing
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDraggingSidebarRef.current) {
        const newWidth = Math.max(180, Math.min(420, e.clientX));
        setSidebarWidth(newWidth);
      } else if (isDraggingRightRef.current) {
        const newWidth = Math.max(360, Math.min(850, window.innerWidth - e.clientX));
        setRightPanelWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      if (isDraggingSidebarRef.current || isDraggingRightRef.current) {
        isDraggingSidebarRef.current = false;
        isDraggingRightRef.current = false;
        document.body.style.cursor = 'default';
        document.body.style.userSelect = 'auto';
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-white text-zinc-900 overflow-hidden font-sans">
      {/* Frameless / Window Title Bar */}
      <TitleBar />

      {/* Global Error Toast Notification */}
      {error && (
        <div className="bg-rose-50 border-b border-rose-200 px-4 py-2 flex items-center justify-between text-xs text-rose-800 z-50 animate-in slide-in-from-top-2">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span className="font-medium">{error}</span>
          </div>
          <button 
            onClick={clearError}
            className="p-0.5 rounded hover:bg-rose-100 text-rose-700 transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Navigation Sidebar (Resizable) */}
        <div style={{ width: `${sidebarWidth}px` }} className="h-full flex-shrink-0 overflow-hidden">
          <Sidebar />
        </div>

        {/* Sidebar Resizer Handle */}
        <div
          onMouseDown={(e) => {
            e.preventDefault();
            isDraggingSidebarRef.current = true;
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
          }}
          className="w-1 hover:w-1.5 -mr-1 z-10 bg-transparent hover:bg-zinc-400 active:bg-zinc-600 cursor-col-resize transition-all select-none flex-shrink-0"
          title="Drag to resize sidebar"
        />

        {/* Workspace Canvas / Center and Right Panels */}
        {!repoPath ? (
          /* Empty State: No repository open */
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center select-none bg-[#fafafa]">
            <div className="w-14 h-14 rounded-xl bg-white border border-zinc-200 flex items-center justify-center mb-4 text-zinc-800 shadow-sm">
              <FolderOpen className="w-7 h-7 stroke-[1.5]" />
            </div>
            <h2 className="text-base font-semibold text-zinc-900 mb-1">Welcome to Octocat</h2>
            <p className="text-xs text-zinc-500 max-w-sm mb-5 leading-relaxed">
              Open a local Git repository to visualize branches, commit history, and stage changes.
            </p>
            <button
              onClick={() => openRepoDialog()}
              className="flex items-center space-x-2 px-4 py-2 rounded-md bg-zinc-900 hover:bg-zinc-800 text-xs font-medium text-white transition-colors shadow-sm"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Open Repository</span>
            </button>
          </div>
        ) : (
          /* Active Three-Panel Split */
          <div className="flex-1 flex overflow-hidden">
            {/* Center Panel: Commit Graph OR Changes view */}
            <div className="flex-1 h-full overflow-hidden border-r border-zinc-200">
              {activeView === 'graph' ? <CommitGraph /> : <WorkingChangesView />}
            </div>

            {/* Right Panel Resizer Handle */}
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                isDraggingRightRef.current = true;
                document.body.style.cursor = 'col-resize';
                document.body.style.userSelect = 'none';
              }}
              className="w-1 hover:w-1.5 -mr-1 z-10 bg-transparent hover:bg-zinc-400 active:bg-zinc-600 cursor-col-resize transition-all select-none flex-shrink-0"
              title="Drag to resize inspector/diff view"
            />

            {/* Right Panel: Commit Details / Diff Viewer (Resizable) */}
            <div 
              style={{ width: `${rightPanelWidth}px` }} 
              className="h-full overflow-hidden bg-white flex-shrink-0"
            >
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
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-30">
            <div className="flex items-center space-x-2.5 px-4 py-2.5 rounded-md bg-white border border-zinc-200 shadow-md text-xs font-medium text-zinc-800">
              <Loader2 className="w-4 h-4 text-zinc-800 animate-spin" />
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
