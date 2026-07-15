import React from 'react';

/**
 * Standard rounded ops-panel card used across every screen for a
 * consistent "operations dashboard" look.
 */
export default function Card({ title, icon: Icon, children, className = '', headerRight = null }) {
  return (
    <div className={`rounded-2xl border border-ops-border bg-ops-panel shadow-panel ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-2 border-b border-ops-border px-4 py-3">
          <div className="flex items-center gap-2">
            {Icon && <Icon size={18} className="text-gold-500" />}
            <h2 className="stencil text-sm text-gold-500">{title}</h2>
          </div>
          {headerRight}
        </div>
      )}
      <div className="p-4">{children}</div>
    </div>
  );
}
