import React from 'react';
import { Orbit, Wrench, MessageCircleHeart, BarChart2, UserRound } from 'lucide-react';

// Cosmic nav: Journey / Tools / Companion / Tracker / Headquarters.
// Analytics + Resources stay reachable from Headquarters, Support, and
// Journey quick actions (hash routes unchanged).
const tabs = [
  { id: 'home', label: 'Journey', Icon: Orbit },
  { id: 'tools', label: 'Tools', Icon: Wrench },
  { id: 'community', label: 'Companion', Icon: MessageCircleHeart },
  { id: 'tracker', label: 'Tracker', Icon: BarChart2 },
  { id: 'hq', label: 'Headquarters', Icon: UserRound },
];

export default function Navigation({ activeTab, onTabChange, onOpenSettings }) {
  return (
    <nav aria-label="Main" className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-2xl z-50"
      style={{ background: 'rgba(23,16,46,.88)', backdropFilter: 'blur(16px)', borderTop: '1px solid rgba(255,255,255,.12)', borderTopLeftRadius: 28, borderTopRightRadius: 28 }}>
      <div className="flex items-end justify-around px-1 sm:px-2 pt-2 pb-safe"
        style={{ paddingLeft: 'max(0.25rem, env(safe-area-inset-left))', paddingRight: 'max(0.25rem, env(safe-area-inset-right))' }}>
        {tabs.map(({ id, label, Icon }) => {
          const active = activeTab === id || (id === 'tracker' && activeTab === 'analytics') || (id === 'tools' && activeTab === 'resources');
          return (
            <button key={id}
              onClick={() => id === 'hq' ? onOpenSettings() : onTabChange(id)}
              aria-label={label} aria-current={active ? 'page' : undefined}
              className="alive-nav-pill alive-press flex flex-1 min-w-0 flex-col items-center gap-0.5 px-0.5 sm:px-2 py-1.5 rounded-[28px] min-h-[56px] justify-center"
              style={active ? { background: 'rgba(103,215,232,.18)', boxShadow: '0 0 20px rgba(103,215,232,.45), inset 0 0 0 1px rgba(103,215,232,.45)' } : {}}>
              <Icon key={active ? 'on' : 'off'} className={`w-6 h-6 transition-colors ${active ? 'alive-nav-active-icon text-cyan-400' : 'text-gray-400'}`} strokeWidth={active ? 2.4 : 1.7} />
              <span className={`text-[10px] leading-tight text-center font-extrabold transition-colors ${active ? 'text-cyan-400' : 'text-gray-400'}`}>
                {label === 'Headquarters' ? (
                  <><span className="min-[380px]:hidden" aria-hidden="true">HQ</span><span className="hidden min-[380px]:inline">{label}</span></>
                ) : label}
              </span>
              <span aria-hidden="true" className={`h-1.5 rounded-full transition-all duration-300 ${active ? 'w-5 bg-yellow-300 shadow-[0_0_8px_rgba(246,196,83,.9)]' : 'w-1.5 bg-transparent'}`} />
            </button>
          );
        })}
      </div>
    </nav>
  );
}
