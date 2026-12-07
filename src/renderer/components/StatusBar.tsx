import React from 'react';
import { Folder, ShieldCheck, ShieldOff } from 'lucide-react';
import type { AppInfo, WorkspaceInfo } from '@shared/types';

interface StatusBarProps {
  ipcConnected: boolean;
  activeWorkspace: WorkspaceInfo | null;
  appInfo: AppInfo | null;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  ipcConnected,
  activeWorkspace,
  appInfo,
}) => {
  return (
    <footer className="h-6 shrink-0 bg-ide-surface border-t border-ide-border px-3 flex items-center justify-between text-[11px] text-ide-muted select-none">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex items-center gap-1.5 shrink-0">
          {ipcConnected ? (
            <>
              <ShieldCheck className="w-3.5 h-3.5 text-ide-success" />
              <span className="text-ide-text">Secure IPC Ready</span>
            </>
          ) : (
            <>
              <ShieldOff className="w-3.5 h-3.5 text-ide-warning" />
              <span>Browser Preview Mode</span>
            </>
          )}
        </div>

        <div className="h-3 w-px bg-ide-border shrink-0" />

        <div className="flex items-center gap-1.5 min-w-0">
          <Folder className="w-3 h-3 text-ide-blue shrink-0" />
          <span className="truncate">
            {activeWorkspace ? activeWorkspace.path : 'No workspace open'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0 font-mono text-[10px]">
        <span>{appInfo ? `Electron ${appInfo.electronVersion}` : 'Electron'}</span>
        <span>{appInfo ? `${appInfo.platform}/${appInfo.arch}` : 'win32'}</span>
        <span className="text-ide-accent">v{appInfo?.version ?? '0.1.0'}</span>
      </div>
    </footer>
  );
};
