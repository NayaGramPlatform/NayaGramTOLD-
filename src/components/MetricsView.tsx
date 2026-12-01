import React, { useState } from 'react';
import { Download, Lock, Plus, Trash2, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useFirebase } from '../context/FirebaseContext';
import { deletePlatformMetric, savePlatformMetric } from '../services/controlService';
import type { PlatformMetricDoc } from '../types/control';

interface Props {
  metrics: PlatformMetricDoc[];
  loading: boolean;
  onNotify?: (msg: string) => void;
}

export function MetricsView({ metrics, loading, onNotify }: Props) {
  const { t, lang } = useI18n();
  const { isBootstrappedOwner, signInWithGoogle } = useFirebase();

  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const todayKey = new Date().toISOString().slice(0, 10);
  const [dateKey, setDateKey] = useState(todayKey);
  const [activeDevices, setActiveDevices] = useState(0);
  const [newInstalls, setNewInstalls] = useState(0);
  const [topVersion, setTopVersion] = useState('4.26.90 NG');
  const [topCountry, setTopCountry] = useState('Bangladesh');
  const [notes, setNotes] = useState('');

  if (!isBootstrappedOwner) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-10 text-center max-w-xl mx-auto space-y-4">
        <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t('adminOnlyTitle')}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t('adminOnlyDesc')}
        </p>
        <button
          type="button"
          onClick={() => void signInWithGoogle()}
          className="ng-btn-primary"
        >
          {t('signInGoogle')}
        </button>
      </div>
    );
  }

  const maxActive = Math.max(1, ...metrics.map((m) => m.activeDevices));
  const peakActive = metrics.reduce((acc, m) => Math.max(acc, m.activeDevices), 0);
  const totalInstalls = metrics.reduce((acc, m) => acc + m.newInstalls, 0);
  const latestSnapshot = metrics[0];

  const exportCsv = () => {
    const header = 'dateKey,activeDevices,newInstalls,topVersion,topCountry,notes';
    const rows = metrics.map((m) =>
      [
        m.dateKey,
        m.activeDevices,
        m.newInstalls,
        `"${m.topVersion.replace(/"/g, '""')}"`,
        `"${m.topCountry.replace(/"/g, '""')}"`,
        `"${(m.notes || '').replace(/"/g, '""')}"`,
      ].join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nayagram-metrics-${todayKey}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.(lang === 'bn' ? 'CSV ফাইল ডাউনলোড হয়েছে।' : 'CSV ledger exported.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await savePlatformMetric({
        dateKey,
        activeDevices,
        newInstalls,
        topVersion,
        topCountry,
        notes,
      });
      setModalOpen(false);
      onNotify?.(t('savedOk'));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t('metricsTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('metricsSubtitle')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {metrics.length > 0 && (
            <button
              type="button"
              onClick={exportCsv}
              className="ng-btn-secondary"
            >
              <Download className="w-4 h-4 text-slate-500 dark:text-slate-400" />
              {t('exportCsv')}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setDateKey(todayKey);
              setFormError(null);
              setModalOpen(true);
            }}
            className="ng-btn-primary"
          >
            <Plus className="w-4 h-4" />
            {t('logSnapshot')}
          </button>
        </div>
      </div>

      {metrics.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'সর্বোচ্চ সক্রিয় ডিভাইস' : 'Peak Active Devices'}
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {peakActive.toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'মোট রেকর্ডকৃত নতুন ইনস্টল' : 'Total Logged New Installs'}
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
              +{totalInstalls.toLocaleString()}
            </div>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-1">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn' ? 'সর্বশেষ স্ন্যাপশট' : 'Latest Snapshot'}
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
              {latestSnapshot?.dateKey ?? '—'}
            </div>
          </div>
        </div>
      )}

      {metrics.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            {lang === 'bn' ? 'দৈনিক সক্রিয় ডিভাইস ধারা' : 'Daily Active Devices Trend'}
          </h2>
          <div className="grid grid-cols-7 sm:grid-cols-14 gap-2 items-end h-36 pt-2">
            {[...metrics]
              .slice(0, 14)
              .reverse()
              .map((m) => {
                const pct = Math.max(8, Math.round((m.activeDevices / maxActive) * 100));
                return (
                  <div key={m.id} className="flex flex-col items-center gap-1.5 h-full justify-end">
                    <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {m.activeDevices}
                    </span>
                    <div
                      className="w-full max-w-8 bg-blue-600 dark:bg-blue-500 rounded-t-sm transition-all"
                      style={{ height: `${pct}%` }}
                      title={`${m.dateKey}: ${m.activeDevices}`}
                    />
                    <span className="text-[10px] font-mono text-slate-500 dark:text-slate-400">
                      {m.dateKey.slice(5)}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      <div className="ng-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((r) => (
              <div key={r} className="h-10 bg-slate-100 dark:bg-slate-800/60 rounded animate-pulse" />
            ))}
          </div>
        ) : metrics.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t('noMetricsTitle')}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t('noMetricsDesc')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5 font-medium">{lang === 'bn' ? 'তারিখ' : 'Date'}</th>
                  <th className="py-3 px-4 font-medium text-right">{lang === 'bn' ? 'সক্রিয় ডিভাইস' : 'Active Devices'}</th>
                  <th className="py-3 px-4 font-medium text-right">{lang === 'bn' ? 'নতুন ইনস্টল' : 'New Installs'}</th>
                  <th className="py-3 px-4 font-medium">{lang === 'bn' ? 'শীর্ষ ভার্সন' : 'Top Version'}</th>
                  <th className="py-3 px-4 font-medium">{lang === 'bn' ? 'শীর্ষ দেশ' : 'Top Region'}</th>
                  <th className="py-3 px-4 font-medium">{lang === 'bn' ? 'নোট' : 'Notes'}</th>
                  <th className="py-3 px-5 font-medium text-right" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                {metrics.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-5 font-mono tabular-nums text-xs text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {m.dateKey}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {m.activeDevices.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-600 dark:text-emerald-400">
                      +{m.newInstalls.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {m.topVersion}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {m.topCountry}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-500 dark:text-slate-400 max-w-xs truncate">
                      {m.notes || '—'}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => void deletePlatformMetric(m.dateKey)}
                        aria-label={t('delete')}
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t('logSnapshot')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-lg">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Date (YYYY-MM-DD)
                  </label>
                  <input
                    type="date"
                    required
                    value={dateKey}
                    onChange={(e) => setDateKey(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Active Devices
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={activeDevices}
                    onChange={(e) => setActiveDevices(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    New Installs
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={newInstalls}
                    onChange={(e) => setNewInstalls(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Top Version
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={32}
                    value={topVersion}
                    onChange={(e) => setTopVersion(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Top Country
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={64}
                    value={topCountry}
                    onChange={(e) => setTopCountry(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Notes (Optional)
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Play Console rollout milestone..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="ng-btn-primary"
                >
                  {saving ? t('saving') : t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
