import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { ClipboardPaste, Wand2, Save, Trash2, PlusCircle, ChevronDown, ChevronUp, ListChecks } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import { parseRosterText } from '../utils/rosterParser.js';
import { saveRosterEntries, replaceRoster, getAllRoster, deleteRosterForDate } from '../db/db.js';
import { displayDate } from '../utils/dateUtils.js';

export default function Roster() {
  const { register, watch, setValue } = useForm({
    defaultValues: { rawText: '', fallbackYear: new Date().getFullYear(), clearExisting: false }
  });
  const rawText = watch('rawText');

  const [parsed, setParsed] = useState(null); // { entries, warnings, ignored }
  const [showIgnored, setShowIgnored] = useState(false);
  const [savedRoster, setSavedRoster] = useState([]);
  const [saveMsg, setSaveMsg] = useState('');

  useEffect(() => {
    refreshSaved();
  }, []);

  async function refreshSaved() {
    const all = await getAllRoster();
    setSavedRoster(all);
  }

  function handleParse() {
    const fallbackYear = parseInt(watch('fallbackYear'), 10) || new Date().getFullYear();
    const result = parseRosterText(rawText || '', fallbackYear);
    setParsed(result);
    setSaveMsg('');
  }

  function updateEntryName(entryIdx, nameIdx, value) {
    setParsed((prev) => {
      const entries = prev.entries.map((e, i) => {
        if (i !== entryIdx) return e;
        const names = [...e.names];
        names[nameIdx] = value.toUpperCase();
        return { ...e, names };
      });
      return { ...prev, entries };
    });
  }

  function removeEntry(entryIdx) {
    setParsed((prev) => ({ ...prev, entries: prev.entries.filter((_, i) => i !== entryIdx) }));
  }

  function addBlankEntry() {
    setParsed((prev) => {
      const base = prev || { entries: [], warnings: [], ignored: [] };
      return { ...base, entries: [...base.entries, { date: '', names: ['', '', '', '', ''] }] };
    });
  }

  async function handleSave() {
    if (!parsed || parsed.entries.length === 0) return;
    const clean = parsed.entries.filter((e) => e.date).map((e) => ({ date: e.date, names: e.names.filter(Boolean) }));
    if (watch('clearExisting')) {
      await replaceRoster(clean);
    } else {
      await saveRosterEntries(clean);
    }
    setSaveMsg(`Saved ${clean.length} date(s) to the roster.`);
    setParsed(null);
    setValue('rawText', '');
    refreshSaved();
  }

  async function handleDeleteSaved(date) {
    await deleteRosterForDate(date);
    refreshSaved();
  }

  return (
    <div>
      <PageHeader eyebrow="ONE-TIME SETUP" title="Roster Import" />

      <div className="mx-auto max-w-xl space-y-4 p-4">
        <Card title="Paste Roster" icon={ClipboardPaste}>
          <p className="mb-3 text-sm text-white/60">
            Paste the roster in any format - a WhatsApp forward, an Excel copy-paste, or plain typed text. Dates and
            names are detected automatically.
          </p>
          <textarea
            {...register('rawText')}
            rows={8}
            placeholder={'15 Jul\nMBK\nMNJ\nJAD\nVGK\nCDN\n\n16 Jul\nMNJ\nJAD\nVGK\nCDN\nMBK'}
            className="w-full rounded-xl border border-ops-border bg-ops-black/50 p-3 font-mono text-sm text-white placeholder:text-white/25 focus:border-gold-500"
          />

          <div className="mt-3 flex items-center gap-3">
            <label className="text-xs text-white/60">Default year (if not in text)</label>
            <input
              type="number"
              {...register('fallbackYear')}
              className="w-24 rounded-lg border border-ops-border bg-ops-black/50 p-2 text-sm text-white"
            />
          </div>

          <label className="mt-3 flex items-center gap-2 text-xs text-white/60">
            <input type="checkbox" {...register('clearExisting')} className="h-4 w-4 accent-gold-500" />
            Clear existing roster before saving (full replace instead of merge/update)
          </label>

          <div className="mt-4">
            <Button icon={Wand2} onClick={handleParse} fullWidth disabled={!rawText}>
              Detect Dates &amp; Personnel
            </Button>
          </div>
        </Card>

        {parsed && (
          <Card title={`Preview (${parsed.entries.length} date(s) found)`} icon={ListChecks}>
            {parsed.warnings.length > 0 && (
              <div className="mb-3 rounded-lg border border-gold-600/40 bg-gold-500/10 p-2 text-xs text-gold-400">
                {parsed.warnings.map((w, i) => (
                  <div key={i}>⚠ {w}</div>
                ))}
              </div>
            )}

            <div className="space-y-3">
              {parsed.entries.map((entry, entryIdx) => (
                <div key={entryIdx} className="rounded-xl border border-ops-border bg-ops-black/40 p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <input
                      type="date"
                      value={entry.date}
                      onChange={(e) =>
                        setParsed((prev) => {
                          const entries = [...prev.entries];
                          entries[entryIdx] = { ...entries[entryIdx], date: e.target.value };
                          return { ...prev, entries };
                        })
                      }
                      className="rounded-lg border border-ops-border bg-ops-black/60 px-2 py-1 font-mono text-sm text-gold-400"
                    />
                    <button onClick={() => removeEntry(entryIdx)} className="text-red-400/70 hover:text-red-400">
                      <Trash2 size={16} />
                    </button>
                  </div>
                  <div className="grid grid-cols-5 gap-1.5">
                    {[0, 1, 2, 3, 4].map((nameIdx) => (
                      <input
                        key={nameIdx}
                        value={entry.names[nameIdx] || ''}
                        onChange={(e) => updateEntryName(entryIdx, nameIdx, e.target.value)}
                        placeholder={`${nameIdx + 1}`}
                        className="w-full rounded-lg border border-ops-border bg-ops-black/60 p-1.5 text-center font-mono text-xs text-white"
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-3">
              <Button variant="ghost" icon={PlusCircle} onClick={addBlankEntry} fullWidth size="sm">
                Add date manually
              </Button>
            </div>

            {parsed.ignored.length > 0 && (
              <div className="mt-3">
                <button
                  onClick={() => setShowIgnored((v) => !v)}
                  className="flex items-center gap-1 text-xs text-white/50 hover:text-white/80"
                >
                  {showIgnored ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {parsed.ignored.length} line(s) not recognized (headers/legend/notes)
                </button>
                {showIgnored && (
                  <pre className="mt-2 max-h-32 overflow-auto rounded-lg bg-ops-black/50 p-2 text-[11px] text-white/40">
                    {parsed.ignored.join('\n')}
                  </pre>
                )}
              </div>
            )}

            <div className="mt-4">
              <Button icon={Save} onClick={handleSave} fullWidth disabled={parsed.entries.length === 0}>
                Save Roster
              </Button>
            </div>
          </Card>
        )}

        {saveMsg && (
          <div className="rounded-lg border border-green-700 bg-green-900/30 p-2 text-center text-sm text-green-300">
            {saveMsg}
          </div>
        )}

        <Card title={`Stored Roster (${savedRoster.length} date(s))`}>
          {savedRoster.length === 0 && <p className="text-sm text-white/50">No roster stored yet.</p>}
          <div className="max-h-72 space-y-2 overflow-auto">
            {savedRoster.map((r) => (
              <div
                key={r.date}
                className="flex items-center justify-between rounded-lg border border-ops-border bg-ops-black/30 p-2"
              >
                <div>
                  <div className="font-mono text-xs text-gold-500">{displayDate(r.date)}</div>
                  <div className="font-mono text-xs text-white/70">{r.names.join(' · ')}</div>
                </div>
                <button onClick={() => handleDeleteSaved(r.date)} className="text-red-400/70 hover:text-red-400">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
