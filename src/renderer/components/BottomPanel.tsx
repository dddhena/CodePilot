import React from 'react';
import {
  AlertTriangle,
  Bot,
  Bug,
  ChevronDown,
  FileOutput,
  Terminal,
  Trash2,
} from 'lucide-react';
import type { ActivityLogEntry } from '@shared/types';

export type BottomPanelTab = 'terminal' | 'problems' | 'output' | 'debug' | 'ai-activity';

interface BottomPanelProps {
  height: number;
  activeTab: BottomPanelTab;
  logs: ActivityLogEntry[];
  onSelectTab: (tab: BottomPanelTab) => void;
  onClearLogs: () => void;
  onClosePanel: () => void;
}

const TABS: Array<{
  id: BottomPanelTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'terminal', label: 'Terminal', icon: Terminal },
  { id: 'problems', label: 'Problems', icon: AlertTriangle },
  { id: 'output', label: 'Output', icon: FileOutput },
  { id: 'debug', label: 'Debug Console', icon: Bug },
  { id: 'ai-activity', label: 'AI Activity', icon: Bot },
];

export const BottomPanel: React.FC<BottomPanelProps> = ({
  height,
  activeTab,
  logs,
  onSelectTab,
  onClearLogs,
  onClosePanel,
}) => {
  return (
    <section
      style={{ height }}
      aria-label="Bottom Panel"
      className="shrink-0 bg-ide-panel border-t border-ide-border flex flex-col min-h-0 overflow-hidden"
    >
      {/* Tab Header */}
      <div className="h-9 px-3 border-b border-ide-border-subtle flex items-center justify-between shrink-0">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium flex items-center gap-1.5 transition-colors shrink-0 ${
                  isActive
                    ? 'bg-ide-elevated text-ide-text border border-ide-border'
                    : 'text-ide-muted hover:text-ide-text hover:bg-ide-elevated/50 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                {tab.id === 'output' && logs.length > 0 && (
                  <span className="px-1 rounded-full text-[10px] bg-ide-accent/20 text-ide-accent">
                    {logs.length}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {(activeTab === 'output' || activeTab === 'ai-activity') && (
            <button
              type="button"
              onClick={onClearLogs}
              title="Clear Logs"
              aria-label="Clear Logs"
              className="p-1 rounded text-ide-muted hover:text-ide-text hover:bg-ide-elevated transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClosePanel}
            title="Hide Bottom Panel (Ctrl+J)"
            aria-label="Hide Bottom Panel"
            className="p-1 rounded text-ide-muted hover:text-ide-text hover:bg-ide-elevated transition-colors"
          >
            <ChevronDown className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs">
        {activeTab === 'terminal' && (
          <div className="text-ide-muted space-y-1.5">
            <div className="text-ide-text font-sans text-xs font-medium">
              Integrated Terminal (Milestone 5)
            </div>
            <p className="font-sans text-[11px] leading-relaxed">
              Sandboxed multi-session Windows terminal execution via Electron main process{' '}
              <code className="text-ide-accent">child_process</code> is scheduled for Milestone 5.
            </p>
          </div>
        )}

        {activeTab === 'problems' && (
          <div className="font-sans text-[11px] text-ide-muted">
            No workspace problems detected. Diagnostics populate once a project and language
            checks are active.
          </div>
        )}

        {activeTab === 'output' && (
          <div className="space-y-1">
            {logs.length === 0 ? (
              <div className="font-sans text-[11px] text-ide-muted">
                No output events recorded yet.
              </div>
            ) : (
              logs.map((entry) => (
                <div key={entry.id} className="flex items-start gap-2 text-[11px] leading-relaxed">
                  <span className="text-ide-subtle shrink-0">{entry.timestamp}</span>
                  <span
                    className={`uppercase text-[10px] px-1 rounded shrink-0 ${
                      entry.level === 'error'
                        ? 'bg-ide-danger/15 text-ide-danger'
                        : entry.level === 'warn'
                          ? 'bg-ide-warning/15 text-ide-warning'
                          : 'bg-ide-blue/15 text-ide-blue'
                    }`}
                  >
                    {entry.source}
                  </span>
                  <span className="text-ide-text break-all">{entry.message}</span>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'debug' && (
          <div className="font-sans text-[11px] text-ide-muted">
            Debug Console ready for future test runner and agent execution traces.
          </div>
        )}

        {activeTab === 'ai-activity' && (
          <div className="font-sans text-[11px] text-ide-muted">
            AI Agent tool calls, execution plans, and approval events will stream here in
            Milestones 4 &amp; 5.
          </div>
        )}
      </div>
    </section>
  );
};
