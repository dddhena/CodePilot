import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  Cpu,
  FolderOpen,
  Minus,
  PanelBottom,
  PanelLeft,
  PanelRight,
  Settings,
  Sparkles,
  Square,
  Copy,
  X,
} from 'lucide-react';
import type { WindowState, WorkspaceInfo } from '@shared/types';

interface TopNavBarProps {
  activeWorkspace: WorkspaceInfo | null;
  recentWorkspaces: WorkspaceInfo[];
  windowState: WindowState;
  showLeftSidebar: boolean;
  showBottomPanel: boolean;
  showAiSidebar: boolean;
  onSelectWorkspaceFolder: () => void;
  onSwitchWorkspace: (workspacePath: string) => void;
  onToggleLeftSidebar: () => void;
  onToggleBottomPanel: () => void;
  onToggleAiSidebar: () => void;
  onOpenSettings: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
}

export const TopNavBar: React.FC<TopNavBarProps> = ({
  activeWorkspace,
  recentWorkspaces,
  windowState,
  showLeftSidebar,
  showBottomPanel,
  showAiSidebar,
  onSelectWorkspaceFolder,
  onSwitchWorkspace,
  onToggleLeftSidebar,
  onToggleBottomPanel,
  onToggleAiSidebar,
  onOpenSettings,
  onMinimize,
  onToggleMaximize,
  onClose,
}) => {
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!switcherOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [switcherOpen]);

  return (
    <header className="titlebar-drag h-10 shrink-0 bg-ide-surface border-b border-ide-border flex items-center justify-between px-3 select-none">
      {/* Left: Brand & Project Switcher */}
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-ide-purple to-ide-blue flex items-center justify-center shadow-sm shadow-ide-accent/20">
            <Sparkles className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="text-xs font-semibold tracking-wide text-ide-text">
            CodePilot <span className="text-ide-accent">AI</span>
          </span>
        </div>

        <div className="h-4 w-px bg-ide-border" />

        {/* Project Switcher */}
        <div className="relative titlebar-no-drag" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setSwitcherOpen((prev) => !prev)}
            aria-label="Switch project workspace"
            className="flex items-center gap-2 px-2.5 py-1 rounded-md text-xs bg-ide-elevated hover:bg-ide-border/70 border border-ide-border text-ide-text transition-colors max-w-[260px]"
          >
            <FolderOpen className="w-3.5 h-3.5 text-ide-blue shrink-0" />
            <span className="truncate font-medium">
              {activeWorkspace ? activeWorkspace.name : 'No Project Open'}
            </span>
            <ChevronDown className="w-3 h-3 text-ide-muted shrink-0" />
          </button>

          {switcherOpen && (
            <div className="absolute left-0 mt-1.5 w-72 rounded-lg bg-ide-elevated border border-ide-border shadow-2xl z-50 py-1.5">
              <div className="px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-ide-subtle">
                Project Workspace
              </div>
              <button
                type="button"
                onClick={() => {
                  setSwitcherOpen(false);
                  onSelectWorkspaceFolder();
                }}
                className="w-full px-3 py-2 text-left text-xs text-ide-text hover:bg-ide-accent/15 flex items-center gap-2 transition-colors"
              >
                <FolderOpen className="w-3.5 h-3.5 text-ide-accent" />
                <span>Open Project Folder...</span>
              </button>

              {recentWorkspaces.length > 0 && (
                <>
                  <div className="my-1 border-t border-ide-border" />
                  <div className="px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-ide-subtle">
                    Recent
                  </div>
                  {recentWorkspaces.map((ws) => (
                    <button
                      key={ws.path}
                      type="button"
                      onClick={() => {
                        setSwitcherOpen(false);
                        onSwitchWorkspace(ws.path);
                      }}
                      className="w-full px-3 py-1.5 text-left hover:bg-ide-border/60 transition-colors"
                    >
                      <div className="text-xs font-medium text-ide-text truncate">{ws.name}</div>
                      <div className="text-[11px] text-ide-muted truncate">{ws.path}</div>
                    </button>
                  ))}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Center: Model Status Indicator */}
      <div className="hidden md:flex items-center gap-2 titlebar-no-drag">
        <button
          type="button"
          onClick={onOpenSettings}
          title="AI Provider Settings (configured in Milestone 3)"
          className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] bg-ide-panel border border-ide-border text-ide-muted hover:text-ide-text hover:border-ide-accent/50 transition-colors"
        >
          <Cpu className="w-3 h-3 text-ide-purple" />
          <span>Model: Not Configured</span>
        </button>
      </div>

      {/* Right: Layout Toggles, Settings, Window Controls */}
      <div className="flex items-center gap-1 titlebar-no-drag">
        <button
          type="button"
          onClick={onToggleLeftSidebar}
          title="Toggle Primary Sidebar (Ctrl+B)"
          aria-label="Toggle Primary Sidebar"
          className={`p-1.5 rounded transition-colors ${
            showLeftSidebar
              ? 'text-ide-text bg-ide-elevated'
              : 'text-ide-muted hover:text-ide-text hover:bg-ide-elevated/60'
          }`}
        >
          <PanelLeft className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onToggleBottomPanel}
          title="Toggle Bottom Panel (Ctrl+J)"
          aria-label="Toggle Bottom Panel"
          className={`p-1.5 rounded transition-colors ${
            showBottomPanel
              ? 'text-ide-text bg-ide-elevated'
              : 'text-ide-muted hover:text-ide-text hover:bg-ide-elevated/60'
          }`}
        >
          <PanelBottom className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onToggleAiSidebar}
          title="Toggle AI Agent Sidebar (Ctrl+Shift+A)"
          aria-label="Toggle AI Agent Sidebar"
          className={`p-1.5 rounded transition-colors ${
            showAiSidebar
              ? 'text-ide-accent bg-ide-accent/15'
              : 'text-ide-muted hover:text-ide-text hover:bg-ide-elevated/60'
          }`}
        >
          <PanelRight className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          title="Settings"
          aria-label="Open Settings"
          className="p-1.5 rounded text-ide-muted hover:text-ide-text hover:bg-ide-elevated/60 transition-colors"
        >
          <Settings className="w-3.5 h-3.5" />
        </button>

        <div className="h-4 w-px bg-ide-border mx-1.5" />

        {/* Window Controls */}
        <div className="flex items-center -mr-1">
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimize window"
            className="w-9 h-8 flex items-center justify-center text-ide-muted hover:text-ide-text hover:bg-ide-elevated transition-colors"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMaximize}
            aria-label={windowState.isMaximized ? 'Restore window' : 'Maximize window'}
            className="w-9 h-8 flex items-center justify-center text-ide-muted hover:text-ide-text hover:bg-ide-elevated transition-colors"
          >
            {windowState.isMaximized ? (
              <Copy className="w-3 h-3" />
            ) : (
              <Square className="w-3 h-3" />
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close window"
            className="w-9 h-8 flex items-center justify-center text-ide-muted hover:text-white hover:bg-ide-danger transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
