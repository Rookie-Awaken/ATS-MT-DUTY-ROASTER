import React, { forwardRef } from 'react';
import { Truck, ShieldAlert } from 'lucide-react';

/**
 * The generated duty card. Rendered both on-screen (dark ops theme) and
 * captured by html2canvas for PDF export - the #printable-duty-card id
 * on the wrapper is also what the print stylesheet (index.css) isolates
 * when the user hits Print, so this one component drives Screen +
 * Print + PDF consistently.
 */
const DutyOutput = forwardRef(function DutyOutput(
  { unitName, section, shift, dateDisplay, off, mtDetail, available, required, detail, standby },
  ref
) {
  return (
    <div
      id="printable-duty-card"
      ref={ref}
      className="rounded-2xl border-2 border-gold-500 bg-ops-panel2 p-5 text-white ops-grid"
    >
      {/* Header */}
      <div className="mb-4 border-b border-gold-500/40 pb-3 text-center">
        <div className="flex items-center justify-center gap-2 text-gold-500">
          <Truck size={22} />
          <span className="stencil text-lg font-semibold">{unitName}</span>
        </div>
        <div className="stencil mt-1 text-xs tracking-[0.2em] text-white/70">{section}</div>
      </div>

      <div className="mb-4 flex flex-wrap items-center justify-center gap-x-6 gap-y-1 text-center">
        <div>
          <span className="stencil text-[11px] text-white/50">DATE</span>
          <div className="font-mono text-base text-gold-400">{dateDisplay}</div>
        </div>
        <div>
          <span className="stencil text-[11px] text-white/50">SHIFT</span>
          <div className="font-mono text-base text-gold-400">{shift}</div>
        </div>
      </div>

      {/* OFF / MT Detail */}
      <div className="mb-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-ops-border bg-ops-black/40 p-3 text-center">
          <div className="stencil text-[11px] text-white/50">OFF</div>
          <div className="mt-1 font-mono text-lg text-white">{off || '—'}</div>
        </div>
        <div className="rounded-xl border border-ops-border bg-ops-black/40 p-3 text-center">
          <div className="stencil text-[11px] text-white/50">MT DETAIL</div>
          <div className="mt-1 font-mono text-lg text-white">{mtDetail || '—'}</div>
        </div>
      </div>

      {/* Available */}
      <div className="mb-4">
        <div className="stencil mb-2 text-xs text-gold-500">AVAILABLE</div>
        <ol className="space-y-1 font-mono text-sm">
          {available.map((name, i) => (
            <li key={name + i} className="flex gap-2">
              <span className="text-white/40">{i + 1}.</span>
              <span>{name}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mb-4 text-center">
        <span className="stencil text-[11px] text-white/50">REQUIRED PERSONNEL</span>
        <div className="font-mono text-2xl font-bold text-gold-500">{required}</div>
      </div>

      {/* Detail for duty */}
      <div className="mb-4 rounded-xl border border-olive-600 bg-olive-900/40 p-3">
        <div className="stencil mb-2 text-xs text-gold-500">DETAIL FOR DUTY</div>
        <ul className="space-y-1 font-mono text-sm">
          {detail.map((name) => (
            <li key={name} className="flex items-center gap-2">
              <span className="text-green-400">✓</span>
              <span>{name}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Standby */}
      <div className="mb-4 rounded-xl border border-ops-border bg-ops-black/30 p-3">
        <div className="stencil mb-2 flex items-center gap-1 text-xs text-white/60">
          {standby.length > 0 && <ShieldAlert size={14} />}
          STANDBY
        </div>
        {standby.length > 0 ? (
          <ul className="space-y-1 font-mono text-sm text-white/80">
            {standby.map((name) => (
              <li key={name}>• {name}</li>
            ))}
          </ul>
        ) : (
          <div className="font-mono text-sm text-white/40">No standby.</div>
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 text-right">
        <div className="text-xs text-white/50">Prepared By</div>
        <div className="stencil text-sm text-gold-400">Shift IC</div>
      </div>
    </div>
  );
});

export default DutyOutput;
