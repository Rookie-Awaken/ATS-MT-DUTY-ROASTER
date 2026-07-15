import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Save, Info } from 'lucide-react';
import PageHeader from '../components/PageHeader.jsx';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import { getAllSettings, setSettings } from '../db/db.js';

export default function Settings() {
  const { register, handleSubmit, reset } = useForm();
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getAllSettings().then((s) =>
      reset({
        unitName: s.unitName,
        section: s.section,
        shift: s.shift,
        rosterLegend: s.rosterLegend
      })
    );
  }, [reset]);

  async function onSubmit(values) {
    await setSettings(values);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div>
      <PageHeader eyebrow="CONFIGURATION" title="Settings" />

      <div className="mx-auto max-w-xl space-y-4 p-4">
        <form onSubmit={handleSubmit(onSubmit)}>
          <Card title="Unit Details">
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-white/60">Unit Name</label>
                <input
                  {...register('unitName')}
                  className="w-full rounded-xl border border-ops-border bg-ops-black/50 p-3 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-white/60">Section</label>
                <input
                  {...register('section')}
                  className="w-full rounded-xl border border-ops-border bg-ops-black/50 p-3 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-white/60">Shift</label>
                <input
                  {...register('shift')}
                  className="w-full rounded-xl border border-ops-border bg-ops-black/50 p-3 text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-white/60">
                  Personnel Legend (optional - for your own reference only)
                </label>
                <textarea
                  {...register('rosterLegend')}
                  rows={3}
                  placeholder={'JWO MANOJ - MNJ\nCPL JADEJA - JAD'}
                  className="w-full rounded-xl border border-ops-border bg-ops-black/50 p-3 font-mono text-sm text-white placeholder:text-white/25"
                />
              </div>
            </div>
          </Card>

          <div className="mt-4">
            <Button type="submit" icon={Save} fullWidth size="lg">
              Save Settings
            </Button>
          </div>
        </form>

        {saved && (
          <div className="rounded-lg border border-green-700 bg-green-900/30 p-2 text-center text-sm text-green-300">
            Settings saved.
          </div>
        )}

        <Card title="About" icon={Info}>
          <p className="text-sm text-white/60">
            MT Duty Roster Automation System. All data (roster, history, settings) is stored only on this device
            using IndexedDB. The app works fully offline and can be installed to your home screen.
          </p>
        </Card>
      </div>
    </div>
  );
}
