import React, { useState } from 'react';
import { Bot, ShieldAlert, Sparkles } from 'lucide-react';

export type PermissionMode = 'ask' | 'controlled' | 'manual';

interface AiAgentSidebarProps {
  width: number;
}

export const AiAgentSidebar: React.FC<AiAgentSidebarProps> = ({ width }) => {
  const [permissionMode, setPermissionMode] = useState<PermissionMode>('controlled');

  return (
    <aside
      style={{ width }}
      aria-label="AI Agent Sidebar"
      className="shrink-0 bg-ide-surface border-l border-ide-border flex flex-col min-w-0 overflow-hidden"
    >
      {/* Header */}
      <div className="h-9 px-3 border-b border-ide-border-subtle flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-ide-purple" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-ide-text">
            CodePilot Agent
          </span>
        </div>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-ide-panel border border-ide-border text-ide-muted">
          Milestone 3–5
        </span>
      </div>

      {/* Permission Mode Selector */}
      <div className="px-3 py-2 border-b border-ide-border-subtle bg-ide-panel/50 flex items-center justify-between gap-2 shrink-0">
        <span className="text-[11px] text-ide-muted flex items-center gap-1.5">
          <ShieldAlert className="w-3.5 h-3.5 text-ide-accent" />
          <span>Mode</span>
        </span>
        <select
          aria-label="Agent Permission Mode"
          value={permissionMode}
          onChange={(e) => setPermissionMode(e.target.value as PermissionMode)}
          className="bg-ide-elevated border border-ide-border rounded px-2 py-1 text-[11px] text-ide-text focus:outline-none focus:border-ide-accent"
        >
          <option value="ask">Ask Every Time</option>
          <option value="controlled">Controlled</option>
          <option value="manual">Manual Approval</option>
        </select>
      </div>

      {/* Conversation Body */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col items-center justify-center text-center space-y-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-ide-purple/20 to-ide-blue/20 border border-ide-accent/30 flex items-center justify-center">
          <Bot className="w-5 h-5 text-ide-accent" />
        </div>
        <div className="space-y-1 max-w-[240px]">
          <h2 className="text-xs font-semibold text-ide-text">Agent Engine Ready for Wiring</h2>
          <p className="text-[11px] text-ide-muted leading-relaxed">
            AI provider adapters and streaming tool-calling orchestration will be enabled in{' '}
            <span className="text-ide-text font-medium">Milestones 3 &amp; 4</span>.
          </p>
        </div>
      </div>

      {/* Composer Placeholder */}
      <div className="p-3 border-t border-ide-border bg-ide-panel/60 shrink-0">
        <div className="rounded-lg bg-ide-bg border border-ide-border p-2.5 space-y-2 opacity-80">
          <textarea
            disabled
            rows={2}
            placeholder="AI chat & autonomous task prompts activate in Milestone 3..."
            className="w-full resize-none bg-transparent text-xs text-ide-muted placeholder:text-ide-subtle focus:outline-none cursor-not-allowed"
          />
          <div className="flex items-center justify-between text-[10px] text-ide-subtle">
            <span>Provider: Not Connected</span>
            <span className="px-2 py-0.5 rounded bg-ide-elevated border border-ide-border">
              Pending M3
            </span>
          </div>
        </div>
      </div>
    </aside>
  );
};
