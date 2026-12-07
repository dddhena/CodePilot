import React from 'react';
import { Code2, FolderOpen, Keyboard, Layers, Shield, Terminal } from 'lucide-react';
import type { WorkspaceInfo } from '@shared/types';

interface EditorWorkspaceProps {
  activeWorkspace: WorkspaceInfo | null;
  onSelectWorkspaceFolder: () => void;
  onToggleBottomPanel: () => void;
  onOpenSettings: () => void;
}

export const EditorWorkspace: React.FC<EditorWorkspaceProps> = ({
  activeWorkspace,
  onSelectWorkspaceFolder,
  onToggleBottomPanel,
  onOpenSettings,
}) => {
  return (
    <main className="flex-1 min-w-0 min-h-0 bg-ide-bg flex flex-col overflow-hidden">
      {/* Editor Tab Strip Placeholder */}
      <div className="h-9 bg-ide-panel border-b border-ide-border flex items-center px-3 justify-between shrink-0">
        <div className="flex items-center gap-2 text-xs text-ide-text font-medium">
          <Code2 className="w-3.5 h-3.5 text-ide-accent" />
          <span>Welcome — CodePilot AI</span>
        </div>
        <span className="text-[11px] text-ide-subtle">
          Monaco Editor integration scheduled for Milestone 2
        </span>
      </div>

      {/* Central Welcome Canvas */}
      <div className="flex-1 overflow-y-auto flex items-center justify-center p-6">
        <div className="max-w-2xl w-full space-y-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-ide-accent/10 border border-ide-accent/30 text-[11px] font-medium text-ide-accent">
              <Layers className="w-3 h-3" />
              <span>Milestone 1: Desktop Foundation</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-ide-text">
              Welcome to CodePilot AI
            </h1>
            <p className="text-sm text-ide-muted leading-relaxed">
              A Windows-first AI-powered desktop IDE built on Electron, React, TypeScript, and
              strict process isolation.
            </p>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={onSelectWorkspaceFolder}
              className="text-left p-4 rounded-xl bg-ide-surface hover:bg-ide-elevated border border-ide-border hover:border-ide-accent/50 transition-all group"
            >
              <FolderOpen className="w-5 h-5 text-ide-blue mb-2.5 group-hover:scale-105 transition-transform" />
              <div className="text-xs font-semibold text-ide-text">Open Project Folder</div>
              <div className="text-[11px] text-ide-muted mt-1">
                {activeWorkspace ? activeWorkspace.name : 'Select a local directory'}
              </div>
            </button>

            <button
              type="button"
              onClick={onToggleBottomPanel}
              className="text-left p-4 rounded-xl bg-ide-surface hover:bg-ide-elevated border border-ide-border hover:border-ide-purple/50 transition-all group"
            >
              <Terminal className="w-5 h-5 text-ide-purple mb-2.5 group-hover:scale-105 transition-transform" />
              <div className="text-xs font-semibold text-ide-text">Inspect Activity & Panel</div>
              <div className="text-[11px] text-ide-muted mt-1">
                View IPC logs & panel tabs
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="text-left p-4 rounded-xl bg-ide-surface hover:bg-ide-elevated border border-ide-border hover:border-ide-success/50 transition-all group"
            >
              <Shield className="w-5 h-5 text-ide-success mb-2.5 group-hover:scale-105 transition-transform" />
              <div className="text-xs font-semibold text-ide-text">Security & Runtime</div>
              <div className="text-[11px] text-ide-muted mt-1">
                Verify sandbox & Electron info
              </div>
            </button>
          </div>

          {/* Active Workspace / Shortcut Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-ide-surface border border-ide-border p-4 space-y-2">
              <div className="text-xs font-semibold text-ide-text">Authorized Workspace</div>
              {activeWorkspace ? (
                <div className="space-y-1">
                  <div className="text-xs text-ide-accent font-medium">{activeWorkspace.name}</div>
                  <div className="text-[11px] font-mono text-ide-muted break-all">
                    {activeWorkspace.path}
                  </div>
                </div>
              ) : (
                <p className="text-[11px] text-ide-muted">
                  No folder authorized yet. Open a folder to bind workspace path sandboxing.
                </p>
              )}
            </div>

            <div className="rounded-xl bg-ide-surface border border-ide-border p-4 space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ide-text">
                <Keyboard className="w-3.5 h-3.5 text-ide-muted" />
                <span>Keyboard Shortcuts</span>
              </div>
              <ul className="space-y-1.5 text-[11px] text-ide-muted">
                <li className="flex items-center justify-between">
                  <span>Toggle Primary Sidebar</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-ide-panel border border-ide-border font-mono text-[10px] text-ide-text">
                    Ctrl+B
                  </kbd>
                </li>
                <li className="flex items-center justify-between">
                  <span>Toggle Bottom Panel</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-ide-panel border border-ide-border font-mono text-[10px] text-ide-text">
                    Ctrl+J
                  </kbd>
                </li>
                <li className="flex items-center justify-between">
                  <span>Toggle AI Agent Sidebar</span>
                  <kbd className="px-1.5 py-0.5 rounded bg-ide-panel border border-ide-border font-mono text-[10px] text-ide-text">
                    Ctrl+Shift+A
                  </kbd>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
};
