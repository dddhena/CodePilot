import { BrowserWindow, app, ipcMain, type IpcMainInvokeEvent } from 'electron';
import { IPC_CHANNELS } from '@shared/ipc';
import type { AppInfo, IpcResult, WindowState, WorkspaceInfo } from '@shared/types';
import { getWindowState } from '../window';
import type { WorkspaceManager } from '../workspace/workspaceManager';
import { IpcValidationError, assertNoArgs, assertNonEmptyString } from './validators';

function validateSender(event: IpcMainInvokeEvent, getMainWindow: () => BrowserWindow | null): void {
  const mainWindow = getMainWindow();
  if (!mainWindow || mainWindow.isDestroyed()) {
    throw new IpcValidationError('Main application window is not available.');
  }
  if (event.sender.id !== mainWindow.webContents.id) {
    throw new IpcValidationError('Unauthorized IPC sender.');
  }
}

async function runSafeIpc<T>(
  event: IpcMainInvokeEvent,
  getMainWindow: () => BrowserWindow | null,
  handler: () => Promise<T> | T,
): Promise<IpcResult<T>> {
  try {
    validateSender(event, getMainWindow);
    const data = await handler();
    return { ok: true, data };
  } catch (error) {
    if (error instanceof IpcValidationError) {
      return { ok: false, error: error.message, code: error.code };
    }
    const message = error instanceof Error ? error.message : 'Unknown IPC error';
    return { ok: false, error: message, code: 'IPC_EXECUTION_ERROR' };
  }
}

export function registerIpcHandlers(
  getMainWindow: () => BrowserWindow | null,
  workspaceManager: WorkspaceManager,
): void {
  ipcMain.handle(IPC_CHANNELS.APP_GET_INFO, (event, ...args: unknown[]) =>
    runSafeIpc<AppInfo>(event, getMainWindow, () => {
      assertNoArgs(args);
      return {
        name: app.getName(),
        version: app.getVersion(),
        electronVersion: process.versions.electron,
        nodeVersion: process.versions.node,
        chromeVersion: process.versions.chrome,
        platform: process.platform,
        arch: process.arch,
        isPackaged: app.isPackaged,
      };
    }),
  );

  ipcMain.handle(IPC_CHANNELS.WINDOW_GET_STATE, (event, ...args: unknown[]) =>
    runSafeIpc<WindowState>(event, getMainWindow, () => {
      assertNoArgs(args);
      const win = getMainWindow();
      if (!win) {
        throw new Error('Window unavailable');
      }
      return getWindowState(win);
    }),
  );

  ipcMain.handle(IPC_CHANNELS.WINDOW_MINIMIZE, (event, ...args: unknown[]) =>
    runSafeIpc<void>(event, getMainWindow, () => {
      assertNoArgs(args);
      getMainWindow()?.minimize();
    }),
  );

  ipcMain.handle(IPC_CHANNELS.WINDOW_TOGGLE_MAXIMIZE, (event, ...args: unknown[]) =>
    runSafeIpc<WindowState>(event, getMainWindow, () => {
      assertNoArgs(args);
      const win = getMainWindow();
      if (!win) {
        throw new Error('Window unavailable');
      }
      if (win.isMaximized()) {
        win.unmaximize();
      } else {
        win.maximize();
      }
      return getWindowState(win);
    }),
  );

  ipcMain.handle(IPC_CHANNELS.WINDOW_CLOSE, (event, ...args: unknown[]) =>
    runSafeIpc<void>(event, getMainWindow, () => {
      assertNoArgs(args);
      getMainWindow()?.close();
    }),
  );

  ipcMain.handle(IPC_CHANNELS.WORKSPACE_SELECT_FOLDER, (event, ...args: unknown[]) =>
    runSafeIpc<WorkspaceInfo | null>(event, getMainWindow, () => {
      assertNoArgs(args);
      return workspaceManager.selectWorkspaceFolder(getMainWindow());
    }),
  );

  ipcMain.handle(IPC_CHANNELS.WORKSPACE_GET_ACTIVE, (event, ...args: unknown[]) =>
    runSafeIpc<WorkspaceInfo | null>(event, getMainWindow, () => {
      assertNoArgs(args);
      return workspaceManager.getActiveWorkspace();
    }),
  );

  ipcMain.handle(IPC_CHANNELS.WORKSPACE_GET_RECENT, (event, ...args: unknown[]) =>
    runSafeIpc<WorkspaceInfo[]>(event, getMainWindow, () => {
      assertNoArgs(args);
      return workspaceManager.getRecentWorkspaces();
    }),
  );

  ipcMain.handle(IPC_CHANNELS.WORKSPACE_SET_ACTIVE, (event, ...args: unknown[]) =>
    runSafeIpc<WorkspaceInfo>(event, getMainWindow, () => {
      if (args.length !== 1) {
        throw new IpcValidationError('Expected exactly 1 argument: workspacePath.');
      }
      const workspacePath = assertNonEmptyString(args[0], 'workspacePath');
      return workspaceManager.setActiveWorkspace(workspacePath);
    }),
  );
}
