import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('electron', () => ({
  BrowserWindow: class {},
  dialog: {
    showOpenDialog: vi.fn(),
  },
}));

import { WorkspaceManager } from '../../src/main/workspace/workspaceManager';

describe('WorkspaceManager', () => {
  const tempDirs: string[] = [];

  afterEach(async () => {
    await Promise.all(tempDirs.map((dir) => fs.rm(dir, { recursive: true, force: true })));
    tempDirs.length = 0;
  });

  it('sets and tracks active and recent workspaces for valid directories', async () => {
    const dirA = await fs.mkdtemp(path.join(os.tmpdir(), 'codepilot-ws-a-'));
    const dirB = await fs.mkdtemp(path.join(os.tmpdir(), 'codepilot-ws-b-'));
    tempDirs.push(dirA, dirB);

    const manager = new WorkspaceManager();
    expect(manager.getActiveWorkspace()).toBeNull();

    const first = await manager.setActiveWorkspace(dirA);
    expect(first.path).toBe(path.resolve(dirA));
    expect(manager.getActiveWorkspace()?.path).toBe(path.resolve(dirA));

    await manager.setActiveWorkspace(dirB);
    await manager.setActiveWorkspace(dirA);

    const recent = manager.getRecentWorkspaces();
    expect(recent).toHaveLength(2);
    expect(recent[0]?.path).toBe(path.resolve(dirA));
    expect(recent[1]?.path).toBe(path.resolve(dirB));
  });

  it('rejects setting a regular file as a workspace', async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), 'codepilot-ws-file-'));
    tempDirs.push(dir);
    const filePath = path.join(dir, 'not-a-folder.txt');
    await fs.writeFile(filePath, 'hello', 'utf-8');

    const manager = new WorkspaceManager();
    await expect(manager.setActiveWorkspace(filePath)).rejects.toThrow();
  });
});
