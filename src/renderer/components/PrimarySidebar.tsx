import React from 'react';
import {
  Blocks,
  FolderOpen,
  GitBranch,
  Info,
  RefreshCw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import type { AppInfo, WorkspaceInfo } from '@shared/types';
import type { ActivityView } from './ActivityBar';

interface PrimarySidebarProps {
  width: number;
  activeView: ActivityView;
  activeWorkspace: WorkspaceInfo | null;
  recentWorkspaces: WorkspaceInfo[];
  appInfo: AppInfo | null;
  onSelectWorkspaceFolder: () => void;
  onSwitchWorkspace: (workspacePath: string) => void;
  onRefreshAppInfo: () => void;
}

export const PrimarySidebar: React.FC<PrimarySidebarProps> = ({
  width,
  activeView,
  activeWorkspace,
  recentWorkspaces,
  appInfo,
  onSelectWorkspaceFolder,
  onSwitchWorkspace,
  onRefreshAppInfo,
}) => {
  return (
    <aside
      style={{ width }}
      className="shrink-0 bg-ide-surface border-r border-ide-border flex flex-col min-w-0 overflow-hidden"
    >
      <div className="h-9 px-3 border-b border-ide-border-subtle flex items-center justify-between shrink-0">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-ide-muted">
          {activeView === 'explorer' && 'Explorer'}
          {activeView === 'search' && 'Search'}
          {activeView === 'source-control' && 'Source Control'}
          {activeView === 'extensions' && 'Extensions'}
          {activeView === 'settings' && 'Settings & Runtime'}
        </span>
        {activeView === 'settings' && (
          <button
            type="button"
            onClick={onRefreshAppInfo}
            title="Refresh Runtime Info"
            aria-label="Refresh Runtime Info"
            className="p-1 rounded text-ide-muted hover:text-ide-text hover:bg-ide-elevated transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-3 text-xs">
        {activeView === 'explorer' && (
          <div className="space-y-4">
            {!activeWorkspace ? (
              <div className="rounded-lg bg-ide-panel border border-ide-border p-3.5 space-y-3">
                <p className="text-ide-muted leading-relaxed">
                  Open a local folder to authorize a project workspace in CodePilot AI.
                </p>
                <button
                  type="button"
                  onClick={onSelectWorkspaceFolder}
                  className="w-full py-2 px-3 rounded-md bg-gradient-to-r from-ide-accent to-ide-purple hover:opacity-95 text-white font-medium flex items-center justify-center gap-2 transition-opacity"
                >
                  <FolderOpen className="w-4 h-4" />
                  <span>Open Project Folder</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-lg bg-ide-panel border border-ide-border p-3 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-ide-text truncate">
                      {activeWorkspace.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] bg-ide-success/15 text-ide-success border border-ide-success/30">
                      Authorized
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-ide-muted break-all">
                    {activeWorkspace.path}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={onSelectWorkspaceFolder}
                  className="w-full py-1.5 px-3 rounded-md bg-ide-elevated hover:bg-ide-border/70 border border-ide-border text-ide-text font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  <FolderOpen className="w-3.5 h-3.5 text-ide-blue" />
                  <span>Change Project Folder</span>
                </button>

                <div className="rounded-md bg-ide-panel/60 border border-ide-border-subtle p-3 text-[11px] text-ide-muted leading-relaxed">
                  Directory tree browsing, file creation, rename, and deletion arrive in{' '}
                  <span className="text-ide-text font-medium">Milestone 2</span>.
                </div>
              </div>
            )}

            {recentWorkspaces.length > 0 && (
              <div className="space-y-1.5">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-ide-subtle">
                  Recent Workspaces
                </div>
                <div className="space-y-1">
                  {recentWorkspaces.map((ws) => (
                    <button
                      key={ws.path}
                      type="button"
                      onClick={() => onSwitchWorkspace(ws.path)}
                      className={`w-full text-left px-2.5 py-1.5 rounded-md border transition-colors ${
                        activeWorkspace?.path === ws.path
                          ? 'bg-ide-accent/10 border-ide-accent/40 text-ide-text'
                          : 'bg-ide-panel/40 border-transparent hover:border-ide-border text-ide-muted hover:text-ide-text'
                      }`}
                    >
                      <div className="font-medium truncate">{ws.name}</div>
                      <div className="text-[10px] font-mono text-ide-subtle truncate">
                        {ws.path}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {activeView === 'search' && (
          <div className="rounded-lg bg-ide-panel border border-ide-border p-3.5 space-y-2 text-ide-muted">
            <div className="flex items-center gap-2 text-ide-text font-medium">
              <Search className="w-4 h-4 text-ide-blue" />
              <span>Workspace Code Search</span>
            </div>
            <p className="leading-relaxed">
              Cross-file text and symbol search will be wired to the workspace indexer in{' '}
              <span className="text-ide-text font-medium">Milestone 6</span>.
            </p>
          </div>
        )}

        {activeView === 'source-control' && (
          <div className="rounded-lg bg-ide-panel border border-ide-border p-3.5 space-y-2 text-ide-muted">
            <div className="flex items-center gap-2 text-ide-text font-medium">
              <GitBranch className="w-4 h-4 text-ide-purple" />
              <span>Git Source Control</span>
            </div>
            <p className="leading-relaxed">
              Repository status, diff viewing, staging, and commit workflows arrive in{' '}
              <span className="text-ide-text font-medium">Milestone 6</span>.
            </p>
          </div>
        )}

        {activeView === 'extensions' && (
          <div className="rounded-lg bg-ide-panel border border-ide-border p-3.5 space-y-2 text-ide-muted">
            <div className="flex items-center gap-2 text-ide-text font-medium">
              <Blocks className="w-4 h-4 text-ide-accent" />
              <span>Extensions (Future-Ready)</span>
            </div>
            <p className="leading-relaxed">
              Plugin and tool extension points are reserved here for post-core releases.
            </p>
          </div>
        )}

        {activeView === 'settings' && (
          <div className="space-y-3">
            <div className="rounded-lg bg-ide-panel border border-ide-border p-3 space-y-2">
              <div className="flex items-center gap-2 text-ide-text font-medium">
                <ShieldCheck className="w-4 h-4 text-ide-success" />
                <span>IPC & Sandbox Status</span>
              </div>
              <dl className="space-y-1.5 text-[11px]">
                <div className="flex justify-between gap-2">
                  <dt className="text-ide-muted">Context Isolation</dt>
                  <dd className="text-ide-success font-mono">enabled</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ide-muted">Node Integration</dt>
                  <dd className="text-ide-success font-mono">disabled</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-ide-muted">Renderer Sandbox</dt>
                  <dd className="text-ide-success font-mono">enabled</dd>
                </div>
              </dl>
            </div>

            <div className="rounded-lg bg-ide-panel border border-ide-border p-3 space-y-2">
              <div className="flex items-center gap-2 text-ide-text font-medium">
                <Info className="w-4 h-4 text-ide-blue" />
                <span>Runtime Diagnostics</span>
              </div>
              {appInfo ? (
                <dl className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-ide-muted">Version</dt>
                    <dd className="text-ide-text font-mono">v{appInfo.version}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ide-muted">Electron</dt>
                    <dd className="text-ide-text font-mono">{appInfo.electronVersion}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ide-muted">Node.js</dt>
                    <dd className="text-ide-text font-mono">{appInfo.nodeVersion}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ide-muted">Chromium</dt>
                    <dd className="text-ide-text font-mono">{appInfo.chromeVersion}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-ide-muted">Platform</dt>
                    <dd className="text-ide-text font-mono">
                      {appInfo.platform} ({appInfo.arch})
                    </dd>
                  </div>
                </dl>
              ) : (
                <p className="text-[11px] text-ide-muted">
                  Running outside Electron preload bridge. Launch via desktop app to inspect live
                  runtime versions.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
