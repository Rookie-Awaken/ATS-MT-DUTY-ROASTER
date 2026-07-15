import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ChevronRight, CalendarClock } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import { getAllHistory } from '../db/db.js';
import { displayDateWithWeekday } from '../utils/dateUtils.js';

export default function History() {
  const navigate = useNavigate();
  const [entries, setEntries] = useState([]);
  const [query, setQuery] = useState('');

  useEffect(() => {
    getAllHistory().then(setEntries);
  }, []);

  const filtered = useMemo(() => {
    if (!query.trim()) return entries;
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      return (
        e.date.includes(q) ||
        displayDateWithWeekday(e.date).toLowerCase().includes(q) ||
        e.off.toLowerCase().includes(q) ||
        (e.mtDetail || '').toLowerCase().includes(q) ||
        e.detail.some((n) => n.toLowerCase().includes(q)) ||
        e.standby.some((n) => n.toLowerCase().includes(q))
      );
    });
  }, [entries, query]);

  return (
    <div>
      <PageHeader eyebrow="RECORDS" title="History" />

      <div className="mx-auto max-w-xl space-y-4 p-4">
        <Card>
          <div className="flex items-center gap-2 rounded-xl border border-ops-border bg-ops-black/50 px-3">
            <Search size={16} className="text-white/40" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by date, name..."
              className="w-full bg-transparent py-3 text-sm text-white placeholder:text-white/30 focus:outline-none"
            />
          </div>
        </Card>

        {filtered.length === 0 && (
          <Card>
            <p className="text-center text-sm text-white/50">No duty records found.</p>
          </Card>
        )}

        <div className="space-y-2">
          {filtered.map((e) => (
            <button
              key={e.date}
              onClick={() => navigate(`/today?date=${e.date}`)}
              className="flex w-full items-center justify-between rounded-xl border border-ops-border bg-ops-panel p-3 text-left shadow-panel transition-colors hover:border-gold-600/50"
            >
              <div className="flex items-center gap-3">
                <CalendarClock size={18} className="text-gold-500" />
                <div>
                  <div className="stencil text-sm text-white">{displayDateWithWeekday(e.date)}</div>
                  <div className="font-mono text-xs text-white/60">
                    OFF: {e.off} &middot; Required: {e.required} &middot; Detail: {e.detail.join(', ')}
                  </div>
                </div>
              </div>
              <ChevronRight size={18} className="text-white/30" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
