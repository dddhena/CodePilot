import { BrowserWindow, app, shell } from 'electron';
import path from 'node:path';
import { IPC_CHANNELS } from '@shared/ipc';
import type { WindowState } from '@shared/types';

export function getWindowState(win: BrowserWindow): WindowState {
  return {
    isMaximized: win.isMaximized(),
    isFullScreen: win.isFullScreen(),
  };
}

function isAllowedNavigation(targetUrl: string, devServerUrl: string | undefined): boolean {
  try {
    const parsed = new URL(targetUrl);
    if (devServerUrl) {
      const devOrigin = new URL(devServerUrl).origin;
      return parsed.origin === devOrigin;
    }
    return parsed.protocol === 'file:';
  } catch {
    return false;
  }
}

export function createMainWindow(): BrowserWindow {
  const devServerUrl = process.env.VITE_DEV_SERVER_URL;
  const preloadPath = path.join(__dirname, '../preload/index.cjs');

  const mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 680,
    frame: false,
    backgroundColor: '#0d0f14',
    title: 'CodePilot AI',
    show: false,
    webPreferences: {
      preload: preloadPath,
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      allowRunningInsecureContent: false,
      spellcheck: false,
    },
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  const emitWindowState = () => {
    if (!mainWindow.isDestroyed()) {
      mainWindow.webContents.send(IPC_CHANNELS.WINDOW_STATE_CHANGED, getWindowState(mainWindow));
    }
  };

  mainWindow.on('maximize', emitWindowState);
  mainWindow.on('unmaximize', emitWindowState);
  mainWindow.on('enter-full-screen', emitWindowState);
  mainWindow.on('leave-full-screen', emitWindowState);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    // Deny spawning arbitrary child BrowserWindows from the renderer.
    if (url.startsWith('https://')) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.webContents.on('will-navigate', (event, targetUrl) => {
    if (!isAllowedNavigation(targetUrl, devServerUrl)) {
      event.preventDefault();
    }
  });

  if (devServerUrl) {
    void mainWindow.loadURL(devServerUrl);
  } else {
    const rendererIndex = path.join(app.getAppPath(), 'dist', 'index.html');
    void mainWindow.loadFile(rendererIndex);
  }

  return mainWindow;
}
