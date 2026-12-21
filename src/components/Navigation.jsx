import React from 'react';
import { Home, BarChart2, Activity, Wrench, Users, BookOpen } from 'lucide-react';

const tabs = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'tracker', label: 'Tracker', Icon: BarChart2 },
  { id: 'analytics', label: 'Analytics', Icon: Activity },
  { id: 'tools', label: 'Tools', Icon: Wrench },
  { id: 'community', label: 'Community', Icon: Users },
  { id: 'resources', label: 'Resources', Icon: BookOpen },
];

export default function Navigation({ activeTab, onTabChange }) {
  return (
    <nav aria-label="Main" className="rw-nav fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-2xl z-50">
      <div className="flex items-center justify-between gap-1 px-3 pt-2 pb-safe">
        {tabs.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              onClick={() => onTabChange(id)}
              aria-label={label}
              aria-current={active ? 'page' : undefined}
              className={`rw-nav-btn flex items-center justify-center gap-1.5 rounded-full transition-all duration-200 ${
                active ? 'rw-nav-btn-active px-3.5 py-2' : 'px-2.5 py-2'
              }`}
            >
              <Icon
                className="w-5 h-5 flex-shrink-0"
                strokeWidth={active ? 2 : 1.5}
                fill={active ? 'currentColor' : 'none'}
                fillOpacity={active ? 0.18 : 0}
              />
              {active && (
                <span className="text-xs font-semibold whitespace-nowrap">{label}</span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
