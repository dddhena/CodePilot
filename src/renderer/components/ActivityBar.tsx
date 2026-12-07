import React from 'react';
import { Blocks, Files, GitBranch, Search, Settings } from 'lucide-react';

export type ActivityView = 'explorer' | 'search' | 'source-control' | 'extensions' | 'settings';

interface ActivityBarProps {
  activeView: ActivityView;
  sidebarVisible: boolean;
  onSelectView: (view: ActivityView) => void;
}

const ACTIVITY_ITEMS: Array<{
  id: ActivityView;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'explorer', label: 'Explorer', icon: Files },
  { id: 'search', label: 'Search', icon: Search },
  { id: 'source-control', label: 'Source Control', icon: GitBranch },
  { id: 'extensions', label: 'Extensions', icon: Blocks },
];

export const ActivityBar: React.FC<ActivityBarProps> = ({
  activeView,
  sidebarVisible,
  onSelectView,
}) => {
  return (
    <aside
      aria-label="Activity Bar"
      className="w-12 shrink-0 bg-ide-panel border-r border-ide-border flex flex-col items-center justify-between py-2 select-none"
    >
      <div className="flex flex-col items-center gap-1 w-full">
        {ACTIVITY_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = sidebarVisible && activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              title={item.label}
              aria-label={item.label}
              aria-pressed={isActive}
              className={`relative w-full h-11 flex items-center justify-center transition-colors ${
                isActive ? 'text-ide-text' : 'text-ide-muted hover:text-ide-text'
              }`}
            >
              {isActive && (
                <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-gradient-to-b from-ide-purple to-ide-blue" />
              )}
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
      </div>

      <div className="flex flex-col items-center gap-1 w-full">
        <button
          type="button"
          onClick={() => onSelectView('settings')}
          title="Settings"
          aria-label="Settings"
          aria-pressed={sidebarVisible && activeView === 'settings'}
          className={`relative w-full h-11 flex items-center justify-center transition-colors ${
            sidebarVisible && activeView === 'settings'
              ? 'text-ide-text'
              : 'text-ide-muted hover:text-ide-text'
          }`}
        >
          {sidebarVisible && activeView === 'settings' && (
            <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-r bg-gradient-to-b from-ide-purple to-ide-blue" />
          )}
          <Settings className="w-5 h-5" />
        </button>
      </div>
    </aside>
  );
};
