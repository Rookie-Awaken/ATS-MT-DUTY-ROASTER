import React, { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  ShieldCheck,
  Share2,
  Copy,
  Printer,
  FileDown,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import DutyOutput from '../components/DutyOutput.jsx';
import {
  getRosterForDate,
  getHistoryForDate,
  saveHistoryEntry,
  getAllSettings,
  setSettings
} from '../db/db.js';
import { todayKey, displayDate, addDays } from '../utils/dateUtils.js';
import { computeDuty, suggestNextOff } from '../utils/dutyLogic.js';
import { buildDutyMessage, shareText, copyText } from '../utils/whatsapp.js';
import { exportNodeToPdf } from '../utils/pdfExport.js';

const REQUIRED_OPTIONS = [3, 4, 5];

export default function TodaysDuty() {
  const [searchParams] = useSearchParams();
  const [date, setDate] = useState(searchParams.get('date') || todayKey());
  const [settings, setSettingsState] = useState(null);
  const [roster, setRoster] = useState(null); // { date, names }
  const [off, setOff] = useState('');
  const [mtDetail, setMtDetail] = useState('');
  const [required, setRequired] = useState(3);
  const [duty, setDuty] = useState(null); // computed { available, detail, standby }
  const [duplicateWarning, setDuplicateWarning] = useState('');
  const [shareStatus, setShareStatus] = useState('');
  const [loading, setLoading] = useState(true);

  const cardRef = useRef(null);

  // Load everything relevant whenever the selected date changes.
  useEffect(() => {
    (async () => {
      setLoading(true);
      const [s, r, h, prevH] = await Promise.all([
        getAllSettings(),
        getRosterForDate(date),
        getHistoryForDate(date),
        getHistoryForDate(addDays(date, -1))
      ]);
      setSettingsState(s);
      setRoster(r || null);

      if (h) {
        // A duty order already exists for this date - load it back in for editing/regeneration.
        setOff(h.off);
        setMtDetail(h.mtDetail || '');
        setRequired(h.required);
        setDuty({ available: h.available, detail: h.detail, standby: h.standby });
      } else if (r) {
        const suggestedOff = suggestNextOff(r.names, s.lastOff);
        setOff(suggestedOff);
        setMtDetail(s.lastMtDetail || '');
        setRequired(3);
        setDuty(null);
      } else {
        setOff('');
        setMtDetail('');
        setDuty(null);
      }

      if (prevH && r) {
        const wouldBeOff = h ? h.off : suggestNextOff(r.names, s.lastOff);
        if (prevH.off && wouldBeOff && prevH.off.toUpperCase() === wouldBeOff.toUpperCase()) {
          setDuplicateWarning(`${wouldBeOff} was also OFF on ${displayDate(addDays(date, -1))}. Confirm this is intended.`);
        } else {
          setDuplicateWarning('');
        }
      } else {
        setDuplicateWarning('');
      }

      setLoading(false);
    })();
  }, [date]);

  function handleGenerate() {
    if (!roster) return;
    const result = computeDuty(roster.names, off, mtDetail, required);
    setDuty(result);

    const record = {
      date,
      unitName: settings.unitName,
      section: settings.section,
      shift: settings.shift,
      off: off.toUpperCase(),
      mtDetail: mtDetail.trim().toUpperCase(),
      required,
      available: result.available,
      detail: result.detail,
      standby: result.standby,
      createdAt: Date.now()
    };
    saveHistoryEntry(record);
    setSettings({ lastOff: off.toUpperCase(), lastMtDetail: mtDetail.trim().toUpperCase() });
    setShareStatus('');
  }

  function currentMessage() {
    return buildDutyMessage({
      unitName: settings?.unitName,
      section: settings?.section,
      shift: settings?.shift,
      dateDisplay: displayDate(date),
      off,
      mtDetail,
      available: duty.available,
      required,
      detail: duty.detail,
      standby: duty.standby
    });
  }

  async function handleShare() {
    const res = await shareText(currentMessage(), `MT Duty - ${displayDate(date)}`);
    if (res.method === 'clipboard') setShareStatus('Copied to clipboard (WhatsApp not available).');
    if (res.method === 'whatsapp-link') setShareStatus('Opened WhatsApp.');
  }

  async function handleCopy() {
    await copyText(currentMessage());
    setShareStatus('Copied to clipboard.');
  }

  function handlePrint() {
    window.print();
  }

  async function handleExportPdf() {
    if (!cardRef.current) return;
    await exportNodeToPdf(cardRef.current, `MT-Duty-${date}.pdf`);
  }

  const offOptions = roster ? roster.names : [];

  return (
    <div>
      <PageHeader eyebrow="DAILY OPERATION" title="Today's Duty" />

      <div className="mx-auto max-w-xl space-y-4 p-4">
        <Card>
          <label className="mb-1 block text-xs text-white/60">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-xl border border-ops-border bg-ops-black/50 p-3 font-mono text-white"
          />
        </Card>

        {loading && <Card>Loading…</Card>}

        {!loading && !roster && (
          <Card title="No Roster Found">
            <p className="text-sm text-white/70">
              No roster entry exists for {displayDate(date)}. Import the roster from the Roster tab first.
            </p>
          </Card>
        )}

        {!loading && roster && (
          <>
            <Card title="Off Duty">
              <label className="mb-1 block text-xs text-white/60">OFF (S/BY)</label>
              <select
                value={off}
                onChange={(e) => setOff(e.target.value)}
                className="w-full rounded-xl border border-ops-border bg-ops-black/50 p-3 font-mono text-white"
              >
                <option value="">— select —</option>
                {offOptions.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>

              {duplicateWarning && (
                <div className="mt-2 flex items-start gap-2 rounded-lg border border-gold-600/40 bg-gold-500/10 p-2 text-xs text-gold-400">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                  <span>{duplicateWarning}</span>
                </div>
              )}

              <label className="mb-1 mt-3 block text-xs text-white/60">MT Detail (optional, e.g. attached crew)</label>
              <input
                value={mtDetail}
                onChange={(e) => setMtDetail(e.target.value)}
                placeholder="e.g. RKP"
                className="w-full rounded-xl border border-ops-border bg-ops-black/50 p-3 font-mono uppercase text-white placeholder:normal-case placeholder:text-white/25"
              />
            </Card>

            <Card title="Required Personnel">
              <div className="grid grid-cols-3 gap-2">
                {REQUIRED_OPTIONS.map((n) => (
                  <button
                    key={n}
                    onClick={() => setRequired(n)}
                    className={`stencil rounded-xl border py-4 text-2xl font-bold transition-colors ${
                      required === n
                        ? 'border-gold-500 bg-gold-500/20 text-gold-400'
                        : 'border-ops-border bg-ops-black/40 text-white/60 hover:bg-white/5'
                    }`}
                  >
                    {n}
                  </button>
                ))}
              </div>
            </Card>

            <Button icon={ShieldCheck} onClick={handleGenerate} fullWidth size="lg" disabled={!off}>
              Generate
            </Button>

            {duty && (
              <>
                <DutyOutput
                  ref={cardRef}
                  unitName={settings.unitName}
                  section={settings.section}
                  shift={settings.shift}
                  dateDisplay={displayDate(date)}
                  off={off}
                  mtDetail={mtDetail}
                  available={duty.available}
                  required={required}
                  detail={duty.detail}
                  standby={duty.standby}
                />

                <div className="no-print grid grid-cols-2 gap-3">
                  <Button icon={Share2} onClick={handleShare} variant="secondary">
                    Share to WhatsApp
                  </Button>
                  <Button icon={Copy} onClick={handleCopy} variant="secondary">
                    Copy
                  </Button>
                  <Button icon={Printer} onClick={handlePrint} variant="secondary">
                    Print
                  </Button>
                  <Button icon={FileDown} onClick={handleExportPdf} variant="secondary">
                    Export PDF
                  </Button>
                </div>

                {shareStatus && (
                  <div className="no-print rounded-lg border border-green-700 bg-green-900/30 p-2 text-center text-sm text-green-300">
                    {shareStatus}
                  </div>
                )}

                <Button icon={RotateCcw} onClick={handleGenerate} variant="ghost" fullWidth size="sm">
                  Regenerate with current selections
                </Button>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
