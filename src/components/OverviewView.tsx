import React, { useState } from 'react';
import {
  AlertOctagon,
  ArrowRight,
  Check,
  Database,
  Download,
  Megaphone,
  MessageSquare,
  Rocket,
  ShieldCheck,
  Sliders,
  Terminal,
  Users,
} from 'lucide-react';
import heroBackdropImg from '../assets/images/nayagram_hero_backdrop_1796040627611.jpg';
import { useI18n } from '../context/I18nContext';
import { useFirebase } from '../context/FirebaseContext';
import {
  seedInitialNayaGramSetup,
  toggleFeatureFlag,
  toggleMaintenanceModeQuick,
} from '../services/controlService';
import { formatTimestampBST, type FeatureFlagDoc } from '../types/control';
import type { ControlDataState } from '../hooks/useControlData';
import { NayaHubPreviewCard } from './NayaHubPreviewCard';
import { BrandLogo } from './BrandLogo';
import { formatFriendlyError } from '../firebase';

export type NavSection =
  | 'overview'
  | 'flags'
  | 'announcements'
  | 'releases'
  | 'community'
  | 'metrics'
  | 'team'
  | 'android';

interface Props {
  data: ControlDataState;
  onNavigate: (section: NavSection) => void;
  onNotify?: (msg: string) => void;
}

export function OverviewView({ data, onNavigate, onNotify }: Props) {
  const { t, lang } = useI18n();
  const { isAdmin, signInWithGoogle, user } = useFirebase();
  const [seeding, setSeeding] = useState(false);
  const [seedStatus, setSeedStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [busyFlagId, setBusyFlagId] = useState<string | null>(null);
  const [busyMaintenance, setBusyMaintenance] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeFlagsCount = data.flags.filter((f) => f.enabled).length;
  const liveNoticesCount = data.announcements.filter((a) => a.active).length;
  const openFeedbackCount = data.feedbackItems.filter(
    (f) => f.status === 'open' || f.status === 'planned' || f.status === 'in_progress'
  ).length;
  const needsInit = !data.loading && !data.remoteConfig && data.flags.length === 0;

  const handleSeed = async () => {
    setSeeding(true);
    setSeedStatus(null);
    try {
      await seedInitialNayaGramSetup();
      setSeedStatus({ type: 'success', text: t('seededOk') });
      onNotify?.(t('seededOk'));
    } catch (err) {
      setSeedStatus({ type: 'error', text: formatFriendlyError(err, lang) });
    } finally {
      setSeeding(false);
    }
  };

  const handleQuickToggleFlag = async (flag: FeatureFlagDoc) => {
    if (!isAdmin) return;
    setBusyFlagId(flag.id);
    try {
      await toggleFeatureFlag(flag.id, !flag.enabled);
      onNotify?.(
        lang === 'bn'
          ? `${flag.nameBn} ${!flag.enabled ? 'চালু করা হয়েছে' : 'বন্ধ করা হয়েছে'}`
          : `${flag.nameEn} ${!flag.enabled ? 'enabled' : 'paused'}`
      );
    } finally {
      setBusyFlagId(null);
    }
  };

  const handleQuickMaintenance = async () => {
    if (!isAdmin || !data.remoteConfig) return;
    setBusyMaintenance(true);
    try {
      const nextState = !data.remoteConfig.maintenanceMode;
      await toggleMaintenanceModeQuick(data.remoteConfig, nextState);
      onNotify?.(
        lang === 'bn'
          ? nextState
            ? 'জরুরি মেইনটেন্যান্স মোড চালু হয়েছে।'
            : 'মেইনটেন্যান্স মোড বন্ধ করা হয়েছে।'
          : nextState
            ? 'Maintenance mode activated.'
            : 'Maintenance mode turned off.'
      );
    } finally {
      setBusyMaintenance(false);
    }
  };

  const handleExportSnapshot = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      remoteConfig: data.remoteConfig,
      featureFlags: data.flags,
      announcements: data.announcements,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nayagram-control-snapshot-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.(t('exportedOk'));
  };

  return (
    <div className="space-y-7">
      {/* Executive Architectural Hero Banner (True Light & Dark Parity) */}
      <section className="relative overflow-hidden rounded-2xl border border-blue-200/80 dark:border-slate-800/80 bg-gradient-to-br from-white via-[#F0F7FF] to-[#E2EEFF] dark:bg-none dark:bg-[#0A1328] text-slate-900 dark:text-white shadow-[0_8px_30px_-16px_rgba(37,99,235,0.22)] dark:shadow-[0_18px_40px_-24px_rgba(15,23,42,0.75)]">
        {!heroImgFailed && (
          <img
            src={heroBackdropImg}
            alt="NayaGram Control Center architectural backdrop"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="hidden dark:block absolute inset-0 w-full h-full object-cover object-right opacity-85 select-none pointer-events-none"
          />
        )}
        <div
          aria-hidden="true"
          className="hidden dark:block absolute inset-0 bg-gradient-to-r from-[#070D1E]/96 via-[#0A132B]/84 to-[#0B1633]/35 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="block dark:hidden absolute -right-16 -top-16 w-72 h-72 rounded-full bg-radial from-sky-400/20 via-blue-500/10 to-transparent blur-2xl pointer-events-none"
        />

        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-3.5 max-w-2xl">
            <div className="flex items-center gap-3.5">
              <BrandLogo size="lg" />
              <div className="space-y-0.5 min-w-0">
                <div className="text-xs font-mono text-blue-700 dark:text-sky-300/90 flex flex-wrap items-center gap-x-2 gap-y-0.5 font-medium">
                  <span>
                    {data.remoteConfig
                      ? `v${data.remoteConfig.latestVersionName} · Build ${data.remoteConfig.latestVersionCode}`
                      : 'NayaGram Android'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>asia-south1</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white text-balance">
                  {t('overviewTitle')}
                </h1>
              </div>
            </div>

            <p className="text-sm sm:text-[15px] text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              {t('overviewSubtitle')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {isAdmin && needsInit ? (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="ng-btn-primary"
              >
                <Database className="w-4 h-4" />
                {seeding ? t('seeding') : t('seedDefaults')}
              </button>
            ) : !user ? (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="ng-btn-primary"
              >
                {t('signInGoogle')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('announcements')}
                className="ng-btn-primary"
              >
                <Megaphone className="w-4 h-4" />
                {t('openNotice')}
              </button>
            )}

            {!needsInit && (
              <button
                type="button"
                onClick={handleExportSnapshot}
                className="ng-btn-secondary dark:!bg-white/12 dark:!text-white dark:!border-white/20 dark:hover:!bg-white/20"
              >
                <Download className="w-4 h-4" />
                {t('exportSnapshot')}
              </button>
            )}
          </div>
        </div>
      </section>

      {seedStatus && (
        <div
          className={`flex items-start gap-2.5 px-4 py-3 text-xs sm:text-sm rounded-xl border ${
            seedStatus.type === 'success'
              ? 'text-emerald-800 dark:text-emerald-200 bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-900'
              : 'text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900'
          }`}
        >
          {seedStatus.type === 'success' ? (
            <Check className="w-4 h-4 shrink-0 mt-0.5" />
          ) : (
            <AlertOctagon className="w-4 h-4 shrink-0 mt-0.5" />
          )}
          <span className="break-words min-w-0 leading-relaxed">{seedStatus.text}</span>
        </div>
      )}

      {/* 4-Column Executive KPI Strip (Crisp 2x2 Matrix on Mobile) */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={() => onNavigate('flags')}
          className="ng-card text-left p-4 sm:p-5 space-y-2.5 sm:space-y-3 hover:border-blue-500/60 dark:hover:border-blue-500/50 transition-all hover:-translate-y-0.5 cursor-pointer group min-w-0"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{t('kpiActiveFlags')}</span>
            <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Sliders className="w-4 h-4" />
            </div>
          </div>
          {data.loading ? (
            <div className="h-8 w-20 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {activeFlagsCount}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                / {data.flags.length}
              </span>
            </div>
          )}
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'রিমোট মডিউল চালু আছে' : 'Modules enabled remotely'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('announcements')}
          className="ng-card text-left p-4 sm:p-5 space-y-2.5 sm:space-y-3 hover:border-violet-500/60 dark:hover:border-violet-500/50 transition-all hover:-translate-y-0.5 cursor-pointer group min-w-0"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{t('kpiLiveNotices')}</span>
            <div className="w-8 h-8 rounded-lg bg-violet-50 dark:bg-violet-950/70 text-violet-600 dark:text-violet-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Megaphone className="w-4 h-4" />
            </div>
          </div>
          {data.loading ? (
            <div className="h-8 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {liveNoticesCount}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                / {data.announcements.length}
              </span>
            </div>
          )}
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'NayaGram Hub-এ প্রদর্শিত' : 'Visible in NayaGram Hub'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('releases')}
          className="ng-card text-left p-4 sm:p-5 space-y-2.5 sm:space-y-3 hover:border-emerald-500/60 dark:hover:border-emerald-500/50 transition-all hover:-translate-y-0.5 cursor-pointer group min-w-0"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{t('kpiTargetVersion')}</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <Rocket className="w-4 h-4" />
            </div>
          </div>
          {data.loading ? (
            <div className="h-8 w-28 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
          ) : (
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-white truncate">
              {data.remoteConfig ? `v${data.remoteConfig.latestVersionName}` : '—'}
            </div>
          )}
          <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {data.remoteConfig
              ? `Build ${data.remoteConfig.latestVersionCode} · ${data.remoteConfig.updateMode}`
              : lang === 'bn'
                ? 'কনফিগ সেট করা হয়নি'
                : 'Not configured yet'}
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('community')}
          className="ng-card text-left p-4 sm:p-5 space-y-2.5 sm:space-y-3 hover:border-sky-500/60 dark:hover:border-sky-500/50 transition-all hover:-translate-y-0.5 cursor-pointer group min-w-0"
        >
          <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
            <span>{t('kpiOpenFeedback')}</span>
            <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-sky-950/70 text-sky-600 dark:text-sky-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          {data.loading ? (
            <div className="h-8 w-16 bg-slate-200 dark:bg-slate-800 rounded-lg animate-pulse" />
          ) : (
            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                {openFeedbackCount}
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                / {data.feedbackItems.length}
              </span>
            </div>
          )}
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {lang === 'bn' ? 'কমিউনিটি প্রস্তাব ও বাগ রিপোর্ট' : 'Requests & bug reports'}
          </div>
        </button>
      </div>

      {/* Main 12-Column Operations Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-6">
          <div className="ng-card flex flex-col overflow-hidden">
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200/80 dark:border-slate-800/80">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {t('flagsTitle')}
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                  {data.remoteConfig?.updatedAt
                    ? `${lang === 'bn' ? 'সর্বশেষ সিঙ্ক:' : 'Last synced:'} ${formatTimestampBST(data.remoteConfig.updatedAt)}`
                    : lang === 'bn'
                      ? 'লাইভ Firestore সিঙ্ক সক্রিয়'
                      : 'Live Firestore sync active'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('flags')}
                className="ng-btn-secondary !px-3 !py-1.5 !text-xs"
              >
                {t('openFlags')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {data.flags.length === 0 ? (
              <div className="p-8 text-center space-y-3 flex flex-col items-center justify-center">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {t('noFlagsTitle')}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
                  {t('noFlagsDesc')}
                </p>
                {isAdmin && (
                  <button
                    type="button"
                    disabled={seeding}
                    onClick={handleSeed}
                    className="mt-2 ng-btn-primary !text-xs !py-2"
                  >
                    <Database className="w-3.5 h-3.5" />
                    {seeding ? t('seeding') : t('seedDefaults')}
                  </button>
                )}
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {data.flags.slice(0, 6).map((flag) => (
                  <div
                    key={flag.id}
                    className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/80 dark:hover:bg-slate-800/35 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                        {lang === 'bn' ? flag.nameBn : flag.nameEn}
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                        {flag.flagKey} · {flag.rolloutPercent}% · #{flag.minVersionCode}+
                      </div>
                    </div>

                    {isAdmin ? (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={flag.enabled}
                        disabled={busyFlagId === flag.id}
                        onClick={() => void handleQuickToggleFlag(flag)}
                        className="inline-flex items-center gap-2.5 text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50 py-1"
                      >
                        <span
                          className={`w-11 h-6 rounded-full relative transition-colors shadow-inner ${
                            flag.enabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                        >
                          <span
                            className={`block w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-transform ${
                              flag.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                            }`}
                          />
                        </span>
                        <span
                          className={`hidden sm:inline ${
                            flag.enabled
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          {flag.enabled ? t('enabled') : t('paused')}
                        </span>
                      </button>
                    ) : (
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          flag.enabled
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {flag.enabled ? t('enabled') : t('paused')}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ng-card p-5 space-y-3.5">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {t('privacyBannerTitle')}
              </h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {t('privacyBannerBody')}
            </p>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
              <span>{lang === 'bn' ? 'চ্যাট ডেটা: শূন্য' : 'Chat Data: None'}</span>
              <span aria-hidden="true">·</span>
              <span>{lang === 'bn' ? 'ফোন নম্বর: শূন্য' : 'Phone Numbers: None'}</span>
              <span aria-hidden="true">·</span>
              <span>Google Play Compliant</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <NayaHubPreviewCard
            config={data.remoteConfig}
            flags={data.flags}
            announcements={data.announcements}
          />

          {isAdmin && data.remoteConfig && (
            <div className="ng-card p-5 flex items-center justify-between gap-4">
              <div className="min-w-0 space-y-0.5">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  <AlertOctagon className="w-4 h-4 text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>{t('maintenanceMode')}</span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {data.remoteConfig.maintenanceMode
                    ? lang === 'bn'
                      ? 'বর্তমানে সক্রিয় — অ্যাপে সতর্কবার্তা যাচ্ছে'
                      : 'Active — maintenance notice shown in app'
                    : lang === 'bn'
                      ? 'স্বাভাবিক অপারেশন চলছে'
                      : 'Normal platform operation'}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={data.remoteConfig.maintenanceMode}
                disabled={busyMaintenance}
                onClick={() => void handleQuickMaintenance()}
                className="inline-flex items-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
              >
                <span
                  className={`w-11 h-6 rounded-full relative transition-colors shadow-inner ${
                    data.remoteConfig.maintenanceMode ? 'bg-rose-600' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 bg-white rounded-full absolute top-0.5 shadow-sm transition-transform ${
                      data.remoteConfig.maintenanceMode ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </span>
              </button>
            </div>
          )}

          <div className="ng-card p-5 space-y-2">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-1">
              {t('quickActions')}
            </h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
              <button
                type="button"
                onClick={() => onNavigate('releases')}
                className="w-full py-2.5 flex items-center justify-between text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Rocket className="w-4 h-4 text-slate-400" />
                  {t('openRelease')}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('announcements')}
                className="w-full py-2.5 flex items-center justify-between text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Megaphone className="w-4 h-4 text-slate-400" />
                  {t('openNotice')}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('team')}
                className="w-full py-2.5 flex items-center justify-between text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-slate-400" />
                  {t('openTeam')}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('android')}
                className="w-full py-2.5 flex items-center justify-between text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Terminal className="w-4 h-4 text-slate-400" />
                  {t('openSync')}
                </span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
