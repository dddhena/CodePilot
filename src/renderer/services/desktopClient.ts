import type { AppInfo, CodePilotApi, IpcResult, WindowState, WorkspaceInfo } from '@shared/types';

function unavailable<T>(feature: string): Promise<IpcResult<T>> {
  return Promise.resolve({
    ok: false,
    error: `Electron preload bridge is unavailable (${feature}).`,
    code: 'PRELOAD_UNAVAILABLE',
  });
}

function getBridge(): CodePilotApi | undefined {
  return typeof window !== 'undefined' ? window.codepilot : undefined;
}

export const desktopClient = {
  isElectronAvailable(): boolean {
    return Boolean(getBridge());
  },

  getAppInfo(): Promise<IpcResult<AppInfo>> {
    const bridge = getBridge();
    return bridge ? bridge.app.getInfo() : unavailable('app.getInfo');
  },

  getWindowState(): Promise<IpcResult<WindowState>> {
    const bridge = getBridge();
    return bridge ? bridge.window.getState() : unavailable('window.getState');
  },

  minimizeWindow(): Promise<IpcResult<void>> {
    const bridge = getBridge();
    return bridge ? bridge.window.minimize() : unavailable('window.minimize');
  },

  toggleMaximizeWindow(): Promise<IpcResult<WindowState>> {
    const bridge = getBridge();
    return bridge ? bridge.window.toggleMaximize() : unavailable('window.toggleMaximize');
  },

  closeWindow(): Promise<IpcResult<void>> {
    const bridge = getBridge();
    return bridge ? bridge.window.close() : unavailable('window.close');
  },

  onWindowStateChanged(listener: (state: WindowState) => void): () => void {
    const bridge = getBridge();
    return bridge ? bridge.window.onStateChanged(listener) : () => {};
  },

  selectWorkspaceFolder(): Promise<IpcResult<WorkspaceInfo | null>> {
    const bridge = getBridge();
    return bridge ? bridge.workspace.selectFolder() : unavailable('workspace.selectFolder');
  },

  getActiveWorkspace(): Promise<IpcResult<WorkspaceInfo | null>> {
    const bridge = getBridge();
    return bridge ? bridge.workspace.getActive() : unavailable('workspace.getActive');
  },

  getRecentWorkspaces(): Promise<IpcResult<WorkspaceInfo[]>> {
    const bridge = getBridge();
    return bridge ? bridge.workspace.getRecent() : unavailable('workspace.getRecent');
  },

  setActiveWorkspace(workspacePath: string): Promise<IpcResult<WorkspaceInfo>> {
    const bridge = getBridge();
    return bridge ? bridge.workspace.setActive(workspacePath) : unavailable('workspace.setActive');
  },
};
