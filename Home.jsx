import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, ClipboardList, History as HistoryIcon, AlertTriangle, CheckCircle2 } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import { getRosterForDate, getHistoryForDate, getAllSettings } from '../db/db.js';
import { todayKey, displayDateWithWeekday } from '../utils/dateUtils.js';

export default function Home() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState(null);
  const [todayRoster, setTodayRoster] = useState(null);
  const [todayHistory, setTodayHistory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const [s, r, h] = await Promise.all([
        getAllSettings(),
        getRosterForDate(todayKey()),
        getHistoryForDate(todayKey())
      ]);
      setSettings(s);
      setTodayRoster(r);
      setTodayHistory(h);
      setLoading(false);
    })();
  }, []);

  return (
    <div>
      <PageHeader eyebrow="AIR TRAFFIC SERVICES MTO" title="MT Duty Roster" />

      <div className="mx-auto max-w-xl space-y-4 p-4">
        <Card>
          <div className="text-center">
            <div className="stencil text-xs text-white/50">TODAY</div>
            <div className="mt-1 font-mono text-lg text-gold-500">{displayDateWithWeekday(todayKey())}</div>
            {settings && (
              <div className="mt-2 text-sm text-white/60">
                {settings.unitName} &middot; {settings.section}
              </div>
            )}
          </div>
        </Card>

        {!loading && (
          <Card title="Status" icon={todayHistory ? CheckCircle2 : AlertTriangle}>
            {!todayRoster && (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-white/70">
                  No roster found for today. Paste this month's roster to get started.
                </p>
                <Button icon={ClipboardList} onClick={() => navigate('/roster')} fullWidth>
                  Go to Roster
                </Button>
              </div>
            )}

            {todayRoster && !todayHistory && (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-white/70">
                  Today's roster is loaded. Duty has not been generated yet.
                </p>
                <Button icon={ShieldCheck} onClick={() => navigate('/today')} fullWidth>
                  Generate Today's Duty
                </Button>
              </div>
            )}

            {todayHistory && (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-white/70">
                  Today's duty has already been generated (Required: {todayHistory.required}).
                </p>
                <Button icon={ShieldCheck} onClick={() => navigate('/today')} fullWidth>
                  View / Regenerate
                </Button>
              </div>
            )}
          </Card>
        )}

        <div className="grid grid-cols-2 gap-3">
          <Button variant="secondary" icon={ClipboardList} onClick={() => navigate('/roster')}>
            Roster
          </Button>
          <Button variant="secondary" icon={HistoryIcon} onClick={() => navigate('/history')}>
            History
          </Button>
        </div>

        {todayRoster && (
          <Card title="Today's Roster (order)">
            <ol className="space-y-1 font-mono text-sm">
              {todayRoster.names.map((n, i) => (
                <li key={n + i} className="flex gap-2">
                  <span className="text-white/40">{i + 1}.</span>
                  <span>{n}</span>
                </li>
              ))}
            </ol>
          </Card>
        )}
      </div>
    </div>
  );
}
