import React, { useCallback, useEffect, useState } from 'react';
import type { ActivityLogEntry, AppInfo, WindowState, WorkspaceInfo } from '@shared/types';
import { useResizablePanel } from './hooks/useResizablePanel';
import { desktopClient } from './services/desktopClient';
import { ActivityBar, type ActivityView } from './components/ActivityBar';
import { AiAgentSidebar } from './components/AiAgentSidebar';
import { BottomPanel, type BottomPanelTab } from './components/BottomPanel';
import { EditorWorkspace } from './components/EditorWorkspace';
import { PrimarySidebar } from './components/PrimarySidebar';
import { StatusBar } from './components/StatusBar';
import { TopNavBar } from './components/TopNavBar';

function createLogEntry(
  source: ActivityLogEntry['source'],
  level: ActivityLogEntry['level'],
  message: string,
): ActivityLogEntry {
  const now = new Date();
  const timestamp = now.toTimeString().slice(0, 8);
  return {
    id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
    timestamp,
    source,
    level,
    message,
  };
}

export const App: React.FC = () => {
  const [appInfo, setAppInfo] = useState<AppInfo | null>(null);
  const [windowState, setWindowState] = useState<WindowState>({
    isMaximized: false,
    isFullScreen: false,
  });
  const [activeWorkspace, setActiveWorkspace] = useState<WorkspaceInfo | null>(null);
  const [recentWorkspaces, setRecentWorkspaces] = useState<WorkspaceInfo[]>([]);
  const [activeView, setActiveView] = useState<ActivityView>('explorer');
  const [showLeftSidebar, setShowLeftSidebar] = useState(true);
  const [showBottomPanel, setShowBottomPanel] = useState(true);
  const [showAiSidebar, setShowAiSidebar] = useState(true);
  const [activeBottomTab, setActiveBottomTab] = useState<BottomPanelTab>('output');
  const [logs, setLogs] = useState<ActivityLogEntry[]>(() => [
    createLogEntry('system', 'info', 'CodePilot AI desktop shell initialized.'),
  ]);

  const ipcConnected = desktopClient.isElectronAvailable();

  const leftPanel = useResizablePanel({
    initialSize: 260,
    minSize: 200,
    maxSize: 440,
    direction: 'horizontal-left',
  });

  const rightPanel = useResizablePanel({
    initialSize: 320,
    minSize: 260,
    maxSize: 520,
    direction: 'horizontal-right',
  });

  const bottomPanel = useResizablePanel({
    initialSize: 190,
    minSize: 120,
    maxSize: 420,
    direction: 'vertical-bottom',
  });

  const appendLog = useCallback(
    (source: ActivityLogEntry['source'], level: ActivityLogEntry['level'], message: string) => {
      setLogs((prev) => [...prev.slice(-199), createLogEntry(source, level, message)]);
    },
    [],
  );

  const loadAppInfo = useCallback(async () => {
    const res = await desktopClient.getAppInfo();
    if (res.ok) {
      setAppInfo(res.data);
      appendLog(
        'ipc',
        'info',
        `Connected to main process (Electron ${res.data.electronVersion}, Node ${res.data.nodeVersion}).`,
      );
    } else {
      appendLog('ipc', 'warn', res.error);
    }
  }, [appendLog]);

  useEffect(() => {
    void loadAppInfo();

    void desktopClient.getWindowState().then((res) => {
      if (res.ok) {
        setWindowState(res.data);
      }
    });

    void desktopClient.getActiveWorkspace().then((res) => {
      if (res.ok && res.data) {
        setActiveWorkspace(res.data);
      }
    });

    void desktopClient.getRecentWorkspaces().then((res) => {
      if (res.ok) {
        setRecentWorkspaces(res.data);
      }
    });

    const unsubscribe = desktopClient.onWindowStateChanged((nextState) => {
      setWindowState(nextState);
    });

    return () => {
      unsubscribe();
    };
  }, [loadAppInfo]);

  // Global IDE keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const mod = event.ctrlKey || event.metaKey;
      if (!mod) return;

      if (event.key.toLowerCase() === 'b' && !event.shiftKey) {
        event.preventDefault();
        setShowLeftSidebar((prev) => !prev);
      } else if (event.key.toLowerCase() === 'j' && !event.shiftKey) {
        event.preventDefault();
        setShowBottomPanel((prev) => !prev);
      } else if (event.key.toLowerCase() === 'a' && event.shiftKey) {
        event.preventDefault();
        setShowAiSidebar((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleSelectWorkspaceFolder = useCallback(async () => {
    const res = await desktopClient.selectWorkspaceFolder();
    if (!res.ok) {
      appendLog('workspace', 'error', res.error);
      return;
    }
    if (res.data) {
      setActiveWorkspace(res.data);
      appendLog('workspace', 'info', `Authorized workspace: ${res.data.path}`);
      const recentRes = await desktopClient.getRecentWorkspaces();
      if (recentRes.ok) {
        setRecentWorkspaces(recentRes.data);
      }
    }
  }, [appendLog]);

  const handleSwitchWorkspace = useCallback(
    async (workspacePath: string) => {
      const res = await desktopClient.setActiveWorkspace(workspacePath);
      if (!res.ok) {
        appendLog('workspace', 'error', res.error);
        return;
      }
      setActiveWorkspace(res.data);
      appendLog('workspace', 'info', `Switched workspace to: ${res.data.path}`);
      const recentRes = await desktopClient.getRecentWorkspaces();
      if (recentRes.ok) {
        setRecentWorkspaces(recentRes.data);
      }
    },
    [appendLog],
  );

  const handleSelectActivityView = useCallback(
    (view: ActivityView) => {
      if (showLeftSidebar && activeView === view) {
        setShowLeftSidebar(false);
      } else {
        setActiveView(view);
        setShowLeftSidebar(true);
      }
    },
    [activeView, showLeftSidebar],
  );

  const handleOpenSettings = useCallback(() => {
    setActiveView('settings');
    setShowLeftSidebar(true);
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col bg-ide-bg text-ide-text overflow-hidden">
      <TopNavBar
        activeWorkspace={activeWorkspace}
        recentWorkspaces={recentWorkspaces}
        windowState={windowState}
        showLeftSidebar={showLeftSidebar}
        showBottomPanel={showBottomPanel}
        showAiSidebar={showAiSidebar}
        onSelectWorkspaceFolder={() => void handleSelectWorkspaceFolder()}
        onSwitchWorkspace={(wsPath) => void handleSwitchWorkspace(wsPath)}
        onToggleLeftSidebar={() => setShowLeftSidebar((prev) => !prev)}
        onToggleBottomPanel={() => setShowBottomPanel((prev) => !prev)}
        onToggleAiSidebar={() => setShowAiSidebar((prev) => !prev)}
        onOpenSettings={handleOpenSettings}
        onMinimize={() => void desktopClient.minimizeWindow()}
        onToggleMaximize={() => void desktopClient.toggleMaximizeWindow()}
        onClose={() => void desktopClient.closeWindow()}
      />

      <div className="flex-1 flex min-h-0 min-w-0 overflow-hidden">
        <ActivityBar
          activeView={activeView}
          sidebarVisible={showLeftSidebar}
          onSelectView={handleSelectActivityView}
        />

        {showLeftSidebar && (
          <>
            <PrimarySidebar
              width={leftPanel.size}
              activeView={activeView}
              activeWorkspace={activeWorkspace}
              recentWorkspaces={recentWorkspaces}
              appInfo={appInfo}
              onSelectWorkspaceFolder={() => void handleSelectWorkspaceFolder()}
              onSwitchWorkspace={(wsPath) => void handleSwitchWorkspace(wsPath)}
              onRefreshAppInfo={() => void loadAppInfo()}
            />
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize primary sidebar"
              {...leftPanel.resizeHandleProps}
              className="w-1 shrink-0 cursor-col-resize hover:bg-ide-accent/60 active:bg-ide-accent transition-colors"
            />
          </>
        )}

        {/* Center Stack: Editor + Bottom Panel */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
          <EditorWorkspace
            activeWorkspace={activeWorkspace}
            onSelectWorkspaceFolder={() => void handleSelectWorkspaceFolder()}
            onToggleBottomPanel={() => setShowBottomPanel((prev) => !prev)}
            onOpenSettings={handleOpenSettings}
          />

          {showBottomPanel && (
            <>
              <div
                role="separator"
                aria-orientation="horizontal"
                aria-label="Resize bottom panel"
                {...bottomPanel.resizeHandleProps}
                className="h-1 shrink-0 cursor-row-resize hover:bg-ide-accent/60 active:bg-ide-accent transition-colors"
              />
              <BottomPanel
                height={bottomPanel.size}
                activeTab={activeBottomTab}
                logs={logs}
                onSelectTab={setActiveBottomTab}
                onClearLogs={() => setLogs([])}
                onClosePanel={() => setShowBottomPanel(false)}
              />
            </>
          )}
        </div>

        {showAiSidebar && (
          <>
            <div
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize AI sidebar"
              {...rightPanel.resizeHandleProps}
              className="w-1 shrink-0 cursor-col-resize hover:bg-ide-accent/60 active:bg-ide-accent transition-colors"
            />
            <AiAgentSidebar width={rightPanel.size} />
          </>
        )}
      </div>

      <StatusBar
        ipcConnected={ipcConnected}
        activeWorkspace={activeWorkspace}
        appInfo={appInfo}
      />
    </div>
  );
};
export default App;
