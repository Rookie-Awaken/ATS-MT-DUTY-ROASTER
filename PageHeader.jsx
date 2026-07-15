import React from 'react';

export default function PageHeader({ eyebrow, title, right = null }) {
  return (
    <div className="sticky top-0 z-30 border-b border-ops-border bg-ops-black/90 px-4 pb-3 pt-5 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center justify-between">
        <div>
          {eyebrow && <div className="stencil text-[11px] text-gold-600">{eyebrow}</div>}
          <h1 className="stencil text-xl font-semibold text-white">{title}</h1>
        </div>
        {right}
      </div>
    </div>
  );
}
