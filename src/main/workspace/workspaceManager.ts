import { BrowserWindow, dialog } from 'electron';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { WorkspaceInfo } from '@shared/types';

const MAX_RECENT_WORKSPACES = 10;

/**
 * Manages the currently authorized project workspace and recent workspace list.
 */
export class WorkspaceManager {
  private activeWorkspace: WorkspaceInfo | null = null;
  private recentWorkspaces: WorkspaceInfo[] = [];

  public getActiveWorkspace(): WorkspaceInfo | null {
    return this.activeWorkspace;
  }

  public getRecentWorkspaces(): WorkspaceInfo[] {
    return [...this.recentWorkspaces];
  }

  public async setActiveWorkspace(folderPath: string): Promise<WorkspaceInfo> {
    const resolved = path.resolve(folderPath);
    const stats = await fs.stat(resolved);
    if (!stats.isDirectory()) {
      throw new Error(`Selected path is not a directory: ${resolved}`);
    }

    const info: WorkspaceInfo = {
      path: resolved,
      name: path.basename(resolved) || resolved,
    };

    this.activeWorkspace = info;
    this.recentWorkspaces = [
      info,
      ...this.recentWorkspaces.filter((item) => item.path.toLowerCase() !== resolved.toLowerCase()),
    ].slice(0, MAX_RECENT_WORKSPACES);

    return info;
  }

  public async selectWorkspaceFolder(parentWindow: BrowserWindow | null): Promise<WorkspaceInfo | null> {
    const dialogOptions: Electron.OpenDialogOptions = {
      title: 'Open Project Folder — CodePilot AI',
      properties: ['openDirectory', 'createDirectory'],
    };

    const result = parentWindow
      ? await dialog.showOpenDialog(parentWindow, dialogOptions)
      : await dialog.showOpenDialog(dialogOptions);

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    const selected = result.filePaths[0];
    if (!selected) {
      return null;
    }

    return this.setActiveWorkspace(selected);
  }
}
