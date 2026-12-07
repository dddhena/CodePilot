import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CodePilotApi } from '../../src/shared/types';
import { App } from '../../src/renderer/App';

function createMockApi(): CodePilotApi {
  return {
    app: {
      getInfo: vi.fn().mockResolvedValue({
        ok: true,
        data: {
          name: 'CodePilot AI',
          version: '0.1.0',
          electronVersion: '35.0.0',
          nodeVersion: '22.20.0',
          chromeVersion: '134.0.0',
          platform: 'win32',
          arch: 'x64',
          isPackaged: false,
        },
      }),
    },
    window: {
      getState: vi.fn().mockResolvedValue({
        ok: true,
        data: { isMaximized: false, isFullScreen: false },
      }),
      minimize: vi.fn().mockResolvedValue({ ok: true, data: undefined }),
      toggleMaximize: vi.fn().mockResolvedValue({
        ok: true,
        data: { isMaximized: true, isFullScreen: false },
      }),
      close: vi.fn().mockResolvedValue({ ok: true, data: undefined }),
      onStateChanged: vi.fn().mockReturnValue(() => {}),
    },
    workspace: {
      selectFolder: vi.fn().mockResolvedValue({
        ok: true,
        data: { path: 'C:\\Projects\\DemoApp', name: 'DemoApp' },
      }),
      getActive: vi.fn().mockResolvedValue({ ok: true, data: null }),
      getRecent: vi.fn().mockResolvedValue({ ok: true, data: [] }),
      setActive: vi.fn().mockResolvedValue({
        ok: true,
        data: { path: 'C:\\Projects\\DemoApp', name: 'DemoApp' },
      }),
    },
  };
}

describe('CodePilot AI IDE Shell', () => {
  beforeEach(() => {
    window.codepilot = createMockApi();
  });

  it('renders the core IDE shell and connects to Electron IPC', async () => {
    render(<App />);

    expect(screen.getByText('Welcome to CodePilot AI')).toBeInTheDocument();
    expect(screen.getByLabelText('Activity Bar')).toBeInTheDocument();
    expect(screen.getByLabelText('AI Agent Sidebar')).toBeInTheDocument();
    expect(screen.getByLabelText('Bottom Panel')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('Secure IPC Ready')).toBeInTheDocument();
      expect(screen.getByText('Electron 35.0.0')).toBeInTheDocument();
    });
  });

  it('switches activity bar views and opens settings diagnostics', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Secure IPC Ready')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));
    expect(screen.getByText('Workspace Code Search')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Source Control' }));
    expect(screen.getByText('Git Source Control')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Settings' }));
    await waitFor(() => {
      expect(screen.getByText('IPC & Sandbox Status')).toBeInTheDocument();
      expect(screen.getByText('22.20.0')).toBeInTheDocument();
    });
  });

  it('authorizes a workspace folder via native IPC dialog', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Secure IPC Ready')).toBeInTheDocument();
    });

    const openButtons = screen.getAllByRole('button', { name: /Open Project Folder/i });
    fireEvent.click(openButtons[0]!);

    await waitFor(() => {
      expect(window.codepilot?.workspace.selectFolder).toHaveBeenCalledTimes(1);
      expect(screen.getAllByText('DemoApp').length).toBeGreaterThan(0);
    });
  });

  it('forwards window control buttons to Electron IPC', async () => {
    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Secure IPC Ready')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Minimize window' }));
    fireEvent.click(screen.getByRole('button', { name: 'Maximize window' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close window' }));

    await waitFor(() => {
      expect(window.codepilot?.window.minimize).toHaveBeenCalledTimes(1);
      expect(window.codepilot?.window.toggleMaximize).toHaveBeenCalledTimes(1);
      expect(window.codepilot?.window.close).toHaveBeenCalledTimes(1);
    });
  });
});
