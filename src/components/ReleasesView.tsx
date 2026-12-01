import React, { useEffect, useState } from 'react';
import { AlertOctagon, Check, Rocket } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useFirebase } from '../context/FirebaseContext';
import { saveRemoteConfig } from '../services/controlService';
import {
  DEFAULT_REMOTE_CONFIG,
  formatTimestampBST,
  type RemoteConfigDoc,
  type UpdateMode,
} from '../types/control';

interface Props {
  config: RemoteConfigDoc | null;
  loading: boolean;
}

export function ReleasesView({ config, loading }: Props) {
  const { t, lang } = useI18n();
  const { isAdmin } = useFirebase();

  const [latestVersionName, setLatestVersionName] = useState(DEFAULT_REMOTE_CONFIG.latestVersionName);
  const [latestVersionCode, setLatestVersionCode] = useState(DEFAULT_REMOTE_CONFIG.latestVersionCode);
  const [minSupportedVersionCode, setMinSupportedVersionCode] = useState(
    DEFAULT_REMOTE_CONFIG.minSupportedVersionCode
  );
  const [updateMode, setUpdateMode] = useState<UpdateMode>(DEFAULT_REMOTE_CONFIG.updateMode);
  const [playStoreUrl, setPlayStoreUrl] = useState(DEFAULT_REMOTE_CONFIG.playStoreUrl);
  const [directApkUrl, setDirectApkUrl] = useState(DEFAULT_REMOTE_CONFIG.directApkUrl);
  const [releaseNotesEn, setReleaseNotesEn] = useState(DEFAULT_REMOTE_CONFIG.releaseNotesEn);
  const [releaseNotesBn, setReleaseNotesBn] = useState(DEFAULT_REMOTE_CONFIG.releaseNotesBn);
  const [maintenanceMode, setMaintenanceMode] = useState(DEFAULT_REMOTE_CONFIG.maintenanceMode);
  const [maintenanceMessageEn, setMaintenanceMessageEn] = useState(
    DEFAULT_REMOTE_CONFIG.maintenanceMessageEn
  );
  const [maintenanceMessageBn, setMaintenanceMessageBn] = useState(
    DEFAULT_REMOTE_CONFIG.maintenanceMessageBn
  );

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);

  useEffect(() => {
    if (!config) return;
    setLatestVersionName(config.latestVersionName);
    setLatestVersionCode(config.latestVersionCode);
    setMinSupportedVersionCode(config.minSupportedVersionCode);
    setUpdateMode(config.updateMode);
    setPlayStoreUrl(config.playStoreUrl);
    setDirectApkUrl(config.directApkUrl);
    setReleaseNotesEn(config.releaseNotesEn);
    setReleaseNotesBn(config.releaseNotesBn);
    setMaintenanceMode(config.maintenanceMode);
    setMaintenanceMessageEn(config.maintenanceMessageEn);
    setMaintenanceMessageBn(config.maintenanceMessageBn);
  }, [config]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    setSaving(true);
    setFeedback(null);
    try {
      await saveRemoteConfig({
        latestVersionName,
        latestVersionCode,
        minSupportedVersionCode,
        updateMode,
        playStoreUrl,
        directApkUrl,
        releaseNotesEn,
        releaseNotesBn,
        maintenanceMode,
        maintenanceMessageEn,
        maintenanceMessageBn,
      });
      setFeedback({ ok: true, msg: t('savedOk') });
    } catch (err) {
      setFeedback({ ok: false, msg: err instanceof Error ? err.message : String(err) });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-8 w-64 bg-slate-200 dark:bg-slate-800 rounded animate-pulse" />
        <div className="h-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t('releasesTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('releasesSubtitle')}
          </p>
        </div>
        {config?.updatedAt && (
          <span className="text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {formatTimestampBST(config.updatedAt)}
          </span>
        )}
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 px-4 py-3 text-sm rounded-lg border ${
            feedback.ok
              ? 'text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900'
              : 'text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900'
          }`}
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>{feedback.msg}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="ng-card p-6 space-y-5">
          <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
            <Rocket className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <h2 className="text-base font-semibold">
              {lang === 'bn' ? 'অ্যান্ড্রয়েড রিলিজ কনফিগারেশন' : 'Android Release Metadata'}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('latestVersionName')}
              </label>
              <input
                type="text"
                required
                disabled={!isAdmin}
                maxLength={32}
                value={latestVersionName}
                onChange={(e) => setLatestVersionName(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('latestVersionCode')}
              </label>
              <input
                type="number"
                required
                disabled={!isAdmin}
                min={1}
                max={9999999}
                value={latestVersionCode}
                onChange={(e) => setLatestVersionCode(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('minSupportedCode')}
              </label>
              <input
                type="number"
                required
                disabled={!isAdmin}
                min={1}
                max={latestVersionCode}
                value={minSupportedVersionCode}
                onChange={(e) => setMinSupportedVersionCode(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
              {t('updateMode')}
            </span>
            <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
              {(['none', 'soft', 'force'] as UpdateMode[]).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  disabled={!isAdmin}
                  onClick={() => setUpdateMode(mode)}
                  className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer disabled:cursor-not-allowed ${
                    updateMode === mode
                      ? mode === 'force'
                        ? 'bg-rose-600 text-white'
                        : 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {mode === 'none'
                    ? t('modeNone')
                    : mode === 'soft'
                      ? t('modeSoft')
                      : t('modeForce')}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('playStoreUrl')}
              </label>
              <input
                type="url"
                disabled={!isAdmin}
                maxLength={256}
                value={playStoreUrl}
                onChange={(e) => setPlayStoreUrl(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('directApkUrl')}
              </label>
              <input
                type="url"
                disabled={!isAdmin}
                maxLength={256}
                value={directApkUrl}
                onChange={(e) => setDirectApkUrl(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('releaseNotesEn')}
              </label>
              <textarea
                rows={4}
                disabled={!isAdmin}
                maxLength={1000}
                value={releaseNotesEn}
                onChange={(e) => setReleaseNotesEn(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('releaseNotesBn')}
              </label>
              <textarea
                rows={4}
                disabled={!isAdmin}
                maxLength={1000}
                value={releaseNotesBn}
                onChange={(e) => setReleaseNotesBn(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        <div className="ng-card p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-rose-600 dark:text-rose-400">
                <AlertOctagon className="w-4 h-4 shrink-0" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t('maintenanceMode')}
                </h2>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                {t('maintenanceHint')}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={maintenanceMode}
              disabled={!isAdmin}
              onClick={() => setMaintenanceMode((prev) => !prev)}
              className="inline-flex items-center gap-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50 shrink-0"
            >
              <span
                className={`w-11 h-6 rounded-full relative transition-colors ${
                  maintenanceMode ? 'bg-rose-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`block w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                    maintenanceMode ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </span>
              <span className={maintenanceMode ? 'text-rose-600 dark:text-rose-400' : 'text-slate-500'}>
                {maintenanceMode ? (lang === 'bn' ? 'সক্রিয়' : 'Active') : lang === 'bn' ? 'বন্ধ' : 'Off'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('maintenanceEn')}
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                maxLength={300}
                value={maintenanceMessageEn}
                onChange={(e) => setMaintenanceMessageEn(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                {t('maintenanceBn')}
              </label>
              <input
                type="text"
                disabled={!isAdmin}
                maxLength={300}
                value={maintenanceMessageBn}
                onChange={(e) => setMaintenanceMessageBn(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
              />
            </div>
          </div>
        </div>

        {isAdmin && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="ng-btn-primary"
            >
              {saving ? t('saving') : t('saveRelease')}
            </button>
          </div>
        )}
      </form>
    </div>
  );
}
