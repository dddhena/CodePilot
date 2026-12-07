import { contextBridge, ipcRenderer, type IpcRendererEvent } from 'electron';
import { ALLOWED_EVENT_CHANNELS, ALLOWED_INVOKE_CHANNELS, IPC_CHANNELS } from '@shared/ipc';
import type { CodePilotApi, IpcResult, WindowState } from '@shared/types';

function invokeChannel<T>(channel: string, ...args: unknown[]): Promise<IpcResult<T>> {
  if (!ALLOWED_INVOKE_CHANNELS.has(channel)) {
    return Promise.resolve({
      ok: false,
      error: `Blocked invoke on unauthorized IPC channel: ${channel}`,
      code: 'UNAUTHORIZED_IPC_CHANNEL',
    });
  }
  return ipcRenderer.invoke(channel, ...args) as Promise<IpcResult<T>>;
}

function subscribeChannel<T>(channel: string, listener: (payload: T) => void): () => void {
  if (!ALLOWED_EVENT_CHANNELS.has(channel)) {
    return () => {};
  }
  const wrapped = (_event: IpcRendererEvent, payload: T) => {
    listener(payload);
  };
  ipcRenderer.on(channel, wrapped);
  return () => {
    ipcRenderer.removeListener(channel, wrapped);
  };
}

const codePilotApi: CodePilotApi = {
  app: {
    getInfo: () => invokeChannel(IPC_CHANNELS.APP_GET_INFO),
  },
  window: {
    getState: () => invokeChannel(IPC_CHANNELS.WINDOW_GET_STATE),
    minimize: () => invokeChannel(IPC_CHANNELS.WINDOW_MINIMIZE),
    toggleMaximize: () => invokeChannel(IPC_CHANNELS.WINDOW_TOGGLE_MAXIMIZE),
    close: () => invokeChannel(IPC_CHANNELS.WINDOW_CLOSE),
    onStateChanged: (listener: (state: WindowState) => void) =>
      subscribeChannel<WindowState>(IPC_CHANNELS.WINDOW_STATE_CHANGED, listener),
  },
  workspace: {
    selectFolder: () => invokeChannel(IPC_CHANNELS.WORKSPACE_SELECT_FOLDER),
    getActive: () => invokeChannel(IPC_CHANNELS.WORKSPACE_GET_ACTIVE),
    getRecent: () => invokeChannel(IPC_CHANNELS.WORKSPACE_GET_RECENT),
    setActive: (workspacePath: string) =>
      invokeChannel(IPC_CHANNELS.WORKSPACE_SET_ACTIVE, workspacePath),
  },
};

contextBridge.exposeInMainWorld('codepilot', codePilotApi);
