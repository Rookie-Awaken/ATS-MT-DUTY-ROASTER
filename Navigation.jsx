import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ClipboardList, ShieldCheck, History, Settings } from 'lucide-react';

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/roster', label: 'Roster', icon: ClipboardList },
  { to: '/today', label: "Today's Duty", icon: ShieldCheck },
  { to: '/history', label: 'History', icon: History },
  { to: '/settings', label: 'Settings', icon: Settings }
];

export default function Navigation() {
  return (
    <nav className="no-print fixed bottom-0 left-0 right-0 z-40 border-t border-ops-border bg-ops-panel/95 backdrop-blur supports-[backdrop-filter]:bg-ops-panel/80">
      <ul className="mx-auto flex max-w-xl items-stretch justify-between px-1">
        {TABS.map(({ to, label, icon: Icon, end }) => (
          <li key={to} className="flex-1">
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[11px] stencil transition-colors ${
                  isActive ? 'text-gold-500' : 'text-white/50 hover:text-white/80'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={22} strokeWidth={isActive ? 2.4 : 1.8} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
