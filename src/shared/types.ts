export interface AppInfo {
  name: string;
  version: string;
  electronVersion: string;
  nodeVersion: string;
  chromeVersion: string;
  platform: NodeJS.Platform;
  arch: string;
  isPackaged: boolean;
}

export interface WindowState {
  isMaximized: boolean;
  isFullScreen: boolean;
}

export interface WorkspaceInfo {
  path: string;
  name: string;
}

export type ActivitySource = 'system' | 'ipc' | 'window' | 'workspace';
export type ActivityLevel = 'info' | 'warn' | 'error';

export interface ActivityLogEntry {
  id: string;
  timestamp: string;
  source: ActivitySource;
  level: ActivityLevel;
  message: string;
}

export type IpcResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; code: string };

export interface CodePilotApi {
  app: {
    getInfo: () => Promise<IpcResult<AppInfo>>;
  };
  window: {
    getState: () => Promise<IpcResult<WindowState>>;
    minimize: () => Promise<IpcResult<void>>;
    toggleMaximize: () => Promise<IpcResult<WindowState>>;
    close: () => Promise<IpcResult<void>>;
    onStateChanged: (listener: (state: WindowState) => void) => () => void;
  };
  workspace: {
    selectFolder: () => Promise<IpcResult<WorkspaceInfo | null>>;
    getActive: () => Promise<IpcResult<WorkspaceInfo | null>>;
    getRecent: () => Promise<IpcResult<WorkspaceInfo[]>>;
    setActive: (workspacePath: string) => Promise<IpcResult<WorkspaceInfo>>;
  };
}
