import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  Copy,
  Download,
  ExternalLink,
  GitBranch,
  Loader2,
  RefreshCw,
  Smartphone,
} from 'lucide-react';
import remoteClientSource from '../../android-step2/TMessagesProj/src/main/java/org/nayagram/platform/remote/NayaRemoteConfigClient.java?raw';
import nayaHubSource from '../../android-step2/TMessagesProj/src/main/java/org/nayagram/platform/ui/NayaHubActivity.java?raw';
import { FIREBASE_META } from '../firebase';
import { useI18n } from '../context/I18nContext';
import type { ControlDataState } from '../hooks/useControlData';
import { NayaHubPreviewCard } from './NayaHubPreviewCard';

interface Props {
  data: ControlDataState;
  onNotify?: (msg: string) => void;
}

interface ProbeResult {
  ok: boolean;
  status: number;
  latencyMs: number;
  version: string;
  flagsCount: number;
  noticesCount: number;
}

interface UpstreamStatus {
  loading: boolean;
  error: string | null;
  latestMessage: string;
  latestSha: string;
  latestDate: string;
}

type SyncItemId =
  | 'remote_config'
  | 'feature_flags'
  | 'announcements'
  | 'nayagram_repo'
  | 'telegram_upstream';

type SyncItemStatus = 'pending' | 'syncing' | 'synced' | 'error';

interface SyncQueueItem {
  id: SyncItemId;
  titleEn: string;
  titleBn: string;
  target: string;
  status: SyncItemStatus;
  detail?: string;
  latencyMs?: number;
}

type CodeTab = 'java_client' | 'naya_hub' | 'naya_config_hook' | 'live_json';

const INITIAL_SYNC_ITEMS: SyncQueueItem[] = [
  {
    id: 'remote_config',
    titleEn: 'Android Remote Release Config',
    titleBn: 'অ্যান্ড্রয়েড রিমোট রিলিজ কনফিগ',
    target: 'remote_config/android_prod',
    status: 'pending',
  },
  {
    id: 'feature_flags',
    titleEn: 'Remote Feature Switches',
    titleBn: 'রিমোট ফিচার সুইচ তালিকা',
    target: 'feature_flags:runQuery',
    status: 'pending',
  },
  {
    id: 'announcements',
    titleEn: 'Live In-App Announcements',
    titleBn: 'লাইভ ইন-অ্যাপ নোটিশ',
    target: 'announcements:runQuery',
    status: 'pending',
  },
  {
    id: 'nayagram_repo',
    titleEn: 'NayaGramAndroid Repository',
    titleBn: 'NayaGramAndroid রিপোজিটরি',
    target: 'NayaGramPlatform/NayaGramAndroid',
    status: 'pending',
  },
  {
    id: 'telegram_upstream',
    titleEn: 'Telegram-Android Upstream',
    titleBn: 'Telegram-Android আপস্ট্রিম',
    target: 'TelegramMessenger/Telegram-Android',
    status: 'pending',
  },
];

export function AndroidSyncView({ data, onNotify }: Props) {
  const { t, lang } = useI18n();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [probing, setProbing] = useState(false);
  const [probeResult, setProbeResult] = useState<ProbeResult | null>(null);
  const [activeTab, setActiveTab] = useState<CodeTab>('java_client');
  const [syncItems, setSyncItems] = useState<SyncQueueItem[]>(INITIAL_SYNC_ITEMS);
  const [syncingAll, setSyncingAll] = useState(false);
  const [lastBatchSyncAt, setLastBatchSyncAt] = useState<string | null>(null);
  const [upstream, setUpstream] = useState<UpstreamStatus>({
    loading: false,
    error: null,
    latestMessage: 'update to 13.3.1 (7346)',
    latestSha: '5fc363d',
    latestDate: '2026-11-29',
  });

  const restBase = `https://firestore.googleapis.com/v1/projects/${FIREBASE_META.projectId}/databases/${FIREBASE_META.firestoreDatabaseId}/documents`;
  const configEndpoint = `${restBase}/remote_config/android_prod`;
  const queryEndpoint = `${restBase}:runQuery`;

  const pendingCount = useMemo(
    () => syncItems.filter((item) => item.status === 'pending' || item.status === 'error').length,
    [syncItems]
  );

  const syncedCount = useMemo(
    () => syncItems.filter((item) => item.status === 'synced').length,
    [syncItems]
  );

  const updateSyncItem = (id: SyncItemId, patch: Partial<SyncQueueItem>) => {
    setSyncItems((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  };

  const executeSingleSync = async (id: SyncItemId): Promise<boolean> => {
    const start = performance.now();
    updateSyncItem(id, { status: 'syncing', detail: undefined });

    try {
      if (id === 'remote_config') {
        const res = await fetch(configEndpoint, { method: 'GET', cache: 'no-store' });
        const latencyMs = Math.max(1, Math.round(performance.now() - start));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = (await res.json()) as {
          fields?: {
            latestVersionName?: { stringValue?: string };
            latestVersionCode?: { integerValue?: string };
          };
        };
        const ver = json.fields?.latestVersionName?.stringValue || '—';
        const code = json.fields?.latestVersionCode?.integerValue || '—';
        updateSyncItem(id, {
          status: 'synced',
          latencyMs,
          detail: `v${ver} (Build ${code})`,
        });
        return true;
      }

      if (id === 'feature_flags') {
        const res = await fetch(queryEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            structuredQuery: {
              from: [{ collectionId: 'feature_flags' }],
              where: {
                fieldFilter: {
                  field: { fieldPath: 'enabled' },
                  op: 'IN',
                  value: { arrayValue: { values: [{ booleanValue: true }, { booleanValue: false }] } },
                },
              },
            },
          }),
        });
        const latencyMs = Math.max(1, Math.round(performance.now() - start));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arr = (await res.json()) as Array<{ document?: unknown }>;
        const count = arr.filter((row) => Boolean(row.document)).length;
        updateSyncItem(id, {
          status: 'synced',
          latencyMs,
          detail: lang === 'bn' ? `${count}টি সুইচ সিঙ্ক হয়েছে` : `${count} flags synced`,
        });
        return true;
      }

      if (id === 'announcements') {
        const res = await fetch(queryEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            structuredQuery: {
              from: [{ collectionId: 'announcements' }],
              where: {
                fieldFilter: {
                  field: { fieldPath: 'active' },
                  op: 'EQUAL',
                  value: { booleanValue: true },
                },
              },
            },
          }),
        });
        const latencyMs = Math.max(1, Math.round(performance.now() - start));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const arr = (await res.json()) as Array<{ document?: unknown }>;
        const count = arr.filter((row) => Boolean(row.document)).length;
        updateSyncItem(id, {
          status: 'synced',
          latencyMs,
          detail: lang === 'bn' ? `${count}টি লাইভ নোটিশ` : `${count} live notices`,
        });
        return true;
      }

      if (id === 'nayagram_repo') {
        const res = await fetch(
          'https://api.github.com/repos/NayaGramPlatform/NayaGramAndroid/commits?per_page=1',
          { headers: { Accept: 'application/vnd.github+json' } }
        );
        const latencyMs = Math.max(1, Math.round(performance.now() - start));
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const rows = (await res.json()) as Array<{ sha?: string }>;
        const sha = (rows[0]?.sha || '').slice(0, 7) || 'master';
        updateSyncItem(id, {
          status: 'synced',
          latencyMs,
          detail: `master · ${sha}`,
        });
        return true;
      }

      // telegram_upstream
      const res = await fetch(
        'https://api.github.com/repos/TelegramMessenger/Telegram-Android/commits?per_page=1',
        { headers: { Accept: 'application/vnd.github+json' } }
      );
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const rows = (await res.json()) as Array<{
        sha?: string;
        commit?: { message?: string; committer?: { date?: string } };
      }>;
      const top = rows[0];
      const latestMessage = (top?.commit?.message || 'Unknown').split('\n')[0];
      const latestSha = (top?.sha || '').slice(0, 7);
      const latestDate = (top?.commit?.committer?.date || '').slice(0, 10);
      setUpstream({
        loading: false,
        error: null,
        latestMessage,
        latestSha,
        latestDate,
      });
      updateSyncItem(id, {
        status: 'synced',
        latencyMs,
        detail: `${latestMessage} (${latestSha})`,
      });
      return true;
    } catch (err) {
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      const msg = err instanceof Error ? err.message : 'Sync failed';
      updateSyncItem(id, {
        status: 'error',
        latencyMs,
        detail: msg,
      });
      return false;
    }
  };

  const handleSyncAll = async () => {
    if (syncingAll) return;

    const pendingTargets = syncItems.filter(
      (item) => item.status === 'pending' || item.status === 'error'
    );
    const targets = pendingTargets.length > 0 ? pendingTargets : syncItems;

    setSyncingAll(true);
    setSyncItems((prev) =>
      prev.map((item) =>
        targets.some((tItem) => tItem.id === item.id)
          ? { ...item, status: 'syncing', detail: undefined }
          : item
      )
    );

    try {
      const results = await Promise.all(targets.map((item) => executeSingleSync(item.id)));
      const successCount = results.filter(Boolean).length;
      const timestamp = new Date().toLocaleTimeString(lang === 'bn' ? 'bn-BD' : 'en-US', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLastBatchSyncAt(timestamp);

      if (successCount === targets.length) {
        onNotify?.(
          lang === 'bn'
            ? `সব ${successCount}টি আইটেম সফলভাবে সিঙ্ক হয়েছে।`
            : `All ${successCount} pending items synced successfully.`
        );
      } else {
        onNotify?.(
          lang === 'bn'
            ? `${successCount}/${targets.length}টি আইটেম সিঙ্ক হয়েছে—বাকিগুলো আবার চেষ্টা করুন।`
            : `${successCount}/${targets.length} items synced. Retry any failed items.`
        );
      }
    } finally {
      setSyncingAll(false);
    }
  };

  const checkUpstreamTelegram = async () => {
    setUpstream((prev) => ({ ...prev, loading: true, error: null }));
    const ok = await executeSingleSync('telegram_upstream');
    if (!ok) {
      setUpstream((prev) => ({
        ...prev,
        loading: false,
        error: lang === 'bn' ? 'GitHub API সীমা বা নেটওয়ার্ক সমস্যা' : 'GitHub API unavailable',
      }));
    }
  };

  const liveJsonPayload = JSON.stringify(
    {
      release: data.remoteConfig
        ? {
            latestVersionName: data.remoteConfig.latestVersionName,
            latestVersionCode: data.remoteConfig.latestVersionCode,
            minSupportedVersionCode: data.remoteConfig.minSupportedVersionCode,
            updateMode: data.remoteConfig.updateMode,
            maintenanceMode: data.remoteConfig.maintenanceMode,
            playStoreUrl: data.remoteConfig.playStoreUrl,
          }
        : null,
      featureFlags: Object.fromEntries(
        data.flags.map((f) => [
          f.flagKey,
          { enabled: f.enabled, rolloutPercent: f.rolloutPercent, minVersionCode: f.minVersionCode },
        ])
      ),
      activeAnnouncements: data.announcements
        .filter((a) => a.active)
        .map((a) => ({
          id: a.id,
          priority: a.priority,
          titleEn: a.titleEn,
          titleBn: a.titleBn,
          ctaUrl: a.ctaUrl,
        })),
    },
    null,
    2
  );

  const nayaConfigHookSnippet = `// 1) In ApplicationLoader.java -> onCreate():
org.nayagram.platform.remote.NayaRemoteConfigClient
    .getInstance(this)
    .refreshAsync(false, null);

// 2) In org.nayagram.platform.NayaConfig.java:
public boolean isRemoteModuleEnabled(String flagKey, boolean localDefault) {
    return org.nayagram.platform.remote.NayaRemoteConfigClient
        .getInstance(org.telegram.messenger.ApplicationLoader.applicationContext)
        .isFeatureEnabled(flagKey, org.telegram.messenger.BuildVars.BUILD_VERSION, localDefault);
}

// 3) In NGSettingsActivity.java (Open NayaGram Hub menu item):
presentFragment(new org.nayagram.platform.ui.NayaHubActivity());`;

  const activeCode =
    activeTab === 'java_client'
      ? remoteClientSource
      : activeTab === 'naya_hub'
        ? nayaHubSource
        : activeTab === 'naya_config_hook'
          ? nayaConfigHookSnippet
          : liveJsonPayload;

  const activePath =
    activeTab === 'java_client'
      ? 'TMessagesProj/src/main/java/org/nayagram/platform/remote/NayaRemoteConfigClient.java'
      : activeTab === 'naya_hub'
        ? 'TMessagesProj/src/main/java/org/nayagram/platform/ui/NayaHubActivity.java'
        : activeTab === 'naya_config_hook'
          ? 'ApplicationLoader.java + NayaConfig.java + NGSettingsActivity.java'
          : 'GET remote_config/android_prod + POST :runQuery (feature_flags, announcements)';

  const copyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const downloadActiveFile = () => {
    const filename =
      activeTab === 'naya_hub'
        ? 'NayaHubActivity.java'
        : activeTab === 'live_json'
          ? 'nayagram-android-live.json'
          : 'NayaRemoteConfigClient.java';
    const content =
      activeTab === 'naya_hub'
        ? nayaHubSource
        : activeTab === 'live_json'
          ? liveJsonPayload
          : remoteClientSource;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const runLiveProbe = async () => {
    setProbing(true);
    const start = performance.now();
    try {
      const [cfgRes, flagsRes, noticesRes] = await Promise.all([
        fetch(configEndpoint, { method: 'GET', cache: 'no-store' }),
        fetch(queryEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            structuredQuery: {
              from: [{ collectionId: 'feature_flags' }],
              where: {
                fieldFilter: {
                  field: { fieldPath: 'enabled' },
                  op: 'IN',
                  value: { arrayValue: { values: [{ booleanValue: true }, { booleanValue: false }] } },
                },
              },
            },
          }),
        }),
        fetch(queryEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            structuredQuery: {
              from: [{ collectionId: 'announcements' }],
              where: {
                fieldFilter: {
                  field: { fieldPath: 'active' },
                  op: 'EQUAL',
                  value: { booleanValue: true },
                },
              },
            },
          }),
        }),
      ]);

      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      let version = '—';
      let flagsCount = 0;
      let noticesCount = 0;

      if (cfgRes.ok) {
        const json = (await cfgRes.json()) as {
          fields?: { latestVersionName?: { stringValue?: string } };
        };
        version = json.fields?.latestVersionName?.stringValue || '—';
      }
      if (flagsRes.ok) {
        const arr = (await flagsRes.json()) as Array<{ document?: unknown }>;
        flagsCount = arr.filter((row) => Boolean(row.document)).length;
      }
      if (noticesRes.ok) {
        const arr = (await noticesRes.json()) as Array<{ document?: unknown }>;
        noticesCount = arr.filter((row) => Boolean(row.document)).length;
      }

      const allOk = cfgRes.ok && flagsRes.ok && noticesRes.ok;
      setProbeResult({
        ok: allOk,
        status: cfgRes.status,
        latencyMs,
        version,
        flagsCount,
        noticesCount,
      });
    } catch {
      const latencyMs = Math.max(1, Math.round(performance.now() - start));
      setProbeResult({
        ok: false,
        status: 0,
        latencyMs,
        version: 'Network Error',
        flagsCount: 0,
        noticesCount: 0,
      });
    } finally {
      setProbing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t('androidTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('androidSubtitle')}
          </p>
        </div>

        <button
          type="button"
          disabled={syncingAll}
          onClick={() => void handleSyncAll()}
          className="ng-btn-primary self-start sm:self-auto"
        >
          {syncingAll ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : (
            <RefreshCw className="w-4 h-4 shrink-0" />
          )}
          <span>
            {syncingAll
              ? lang === 'bn'
                ? 'সবগুলো সিঙ্ক হচ্ছে...'
                : 'Syncing All...'
              : pendingCount > 0
                ? lang === 'bn'
                  ? `সব সিঙ্ক করুন (${pendingCount})`
                  : `Sync All (${pendingCount})`
                : lang === 'bn'
                  ? 'আবার সব সিঙ্ক করুন'
                  : 'Sync All Again'}
          </span>
        </button>
      </div>

      {/* Unified Batch Synchronization Queue with Group Loading State */}
      <section
        aria-busy={syncingAll}
        className="ng-card overflow-hidden relative"
      >
        <div className="px-5 py-4 border-b border-slate-200/80 dark:border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5 min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'bn' ? 'অ্যান্ড্রয়েড সিঙ্ক কিউ (এক-ক্লিক সিঙ্ক)' : 'Synchronization Queue'}
              </h2>
              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {syncedCount}/{syncItems.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {syncingAll
                ? lang === 'bn'
                  ? 'সব পেন্ডিং আইটেম একসাথে যাচাই ও সিঙ্ক করা হচ্ছে...'
                  : 'Synchronizing all pending endpoints and repository heads...'
                : lastBatchSyncAt
                  ? lang === 'bn'
                    ? `সর্বশেষ ব্যাচ সিঙ্ক: ${lastBatchSyncAt}`
                    : `Last batch sync: ${lastBatchSyncAt}`
                  : lang === 'bn'
                    ? 'এক ক্লিকেই Firestore এন্ডপয়েন্ট ও GitHub রিপো স্ট্যাটাস সিঙ্ক করুন।'
                    : 'Trigger synchronization for all pending Firestore & GitHub targets at once.'}
            </p>
          </div>

          <button
            type="button"
            disabled={syncingAll}
            onClick={() => void handleSyncAll()}
            className="ng-btn-secondary !px-3.5 !py-1.5 !text-xs"
          >
            {syncingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-600 dark:text-blue-400" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            )}
            <span>
              {syncingAll
                ? lang === 'bn'
                  ? 'সিঙ্ক চলছে...'
                  : 'Syncing...'
                : lang === 'bn'
                  ? 'Sync All'
                  : 'Sync All'}
            </span>
          </button>
        </div>

        {/* Group Progress Bar */}
        <div className="h-1 w-full bg-slate-100 dark:bg-slate-900 overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              syncingAll
                ? 'bg-blue-500 animate-pulse'
                : syncedCount === syncItems.length
                  ? 'bg-emerald-500'
                  : 'bg-blue-600'
            }`}
            style={{
              width: `${Math.max(syncingAll ? 25 : 0, Math.round((syncedCount / syncItems.length) * 100))}%`,
            }}
          />
        </div>

        <div
          className={`divide-y divide-slate-100 dark:divide-slate-800/80 transition-opacity duration-200 ${
            syncingAll ? 'opacity-70 pointer-events-none select-none' : 'opacity-100'
          }`}
        >
          {syncItems.map((item) => {
            const isItemBusy = syncingAll || item.status === 'syncing';
            return (
              <div
                key={item.id}
                className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-0.5 shrink-0">
                    {item.status === 'syncing' ? (
                      <Loader2 className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin" />
                    ) : item.status === 'synced' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    ) : item.status === 'error' ? (
                      <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400" />
                    ) : (
                      <Clock className="w-4 h-4 text-slate-400" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {lang === 'bn' ? item.titleBn : item.titleEn}
                    </div>
                    <div className="text-xs font-mono text-slate-500 dark:text-slate-400 truncate">
                      {item.target}
                      {item.detail ? ` · ${item.detail}` : ''}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-7 sm:pl-0">
                  <span
                    className={`text-xs font-semibold font-mono tabular-nums ${
                      item.status === 'synced'
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : item.status === 'error'
                          ? 'text-rose-600 dark:text-rose-400'
                          : item.status === 'syncing'
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-slate-500 dark:text-slate-400'
                    }`}
                  >
                    {item.status === 'syncing'
                      ? lang === 'bn'
                        ? 'সিঙ্ক হচ্ছে...'
                        : 'Syncing...'
                      : item.status === 'synced'
                        ? `${lang === 'bn' ? 'সিঙ্কড' : 'Synced'}${item.latencyMs ? ` · ${item.latencyMs}ms` : ''}`
                        : item.status === 'error'
                          ? lang === 'bn'
                            ? 'ব্যর্থ'
                            : 'Failed'
                          : lang === 'bn'
                            ? 'অপেক্ষমাণ'
                            : 'Pending'}
                  </span>

                  <button
                    type="button"
                    disabled={isItemBusy}
                    onClick={() => void executeSingleSync(item.id)}
                    className="ng-btn-secondary !px-2.5 !py-1 !text-xs"
                  >
                    <RefreshCw className={`w-3 h-3 ${item.status === 'syncing' ? 'animate-spin' : ''}`} />
                    <span>{lang === 'bn' ? 'সিঙ্ক' : 'Sync'}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7 ng-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-slate-900 dark:text-slate-100">
              <Smartphone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <h2 className="text-base font-semibold">
                {lang === 'bn' ? 'সরাসরি Firestore REST এন্ডপয়েন্ট' : 'Direct Firestore REST Endpoint'}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={probing}
                onClick={() => void runLiveProbe()}
                className="ng-btn-primary !px-3.5 !py-1.5 !text-xs"
              >
                <Activity className="w-3.5 h-3.5" />
                {probing ? t('testing') : t('testEndpoint')}
              </button>
              <button
                type="button"
                onClick={() => void copyText('endpoint', configEndpoint)}
                className="ng-btn-secondary !px-3 !py-1.5 !text-xs"
              >
                {copiedId === 'endpoint' ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedId === 'endpoint' ? t('copied') : t('copy')}
              </button>
            </div>
          </div>

          <div className="p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-mono text-slate-700 dark:text-slate-300 break-all">
            {configEndpoint}
          </div>

          {probeResult && (
            <div
              className={`px-4 py-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                probeResult.ok
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-900 text-emerald-800 dark:text-emerald-200'
                  : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-900 text-rose-800 dark:text-rose-200'
              }`}
            >
              <span className="font-semibold">
                {probeResult.ok
                  ? lang === 'bn'
                    ? '৩টি লাইভ অ্যান্ড্রয়েড এন্ডপয়েন্ট সম্পূর্ণ সক্রিয়'
                    : 'All 3 Android endpoints live & verified'
                  : lang === 'bn'
                    ? 'এন্ডপয়েন্ট সাড়া দেয়নি'
                    : 'Endpoint returned an error'}
              </span>
              <span className="font-mono tabular-nums">
                HTTP {probeResult.status} · {probeResult.latencyMs}ms · v{probeResult.version} · {probeResult.flagsCount} flags · {probeResult.noticesCount} notices
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span>
              Package: <strong className="font-mono text-slate-700 dark:text-slate-300">org.nayagram.platform.remote</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Region: <strong className="font-mono text-slate-700 dark:text-slate-300">asia-south1</strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              Repo: <strong className="font-mono text-slate-700 dark:text-slate-300">NayaGramPlatform/NayaGramAndroid</strong>
            </span>
          </div>
        </div>

        <div className="xl:col-span-5">
          <NayaHubPreviewCard
            config={data.remoteConfig}
            flags={data.flags}
            announcements={data.announcements}
          />
        </div>
      </div>

      {/* Upstream Telegram-Android (DrKLO/Telegram) Sync Monitor */}
      <div className="ng-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <GitBranch className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                {lang === 'bn' ? 'Telegram আপস্ট্রিম ট্র্যাকার (DrKLO/Telegram)' : 'Telegram Upstream Tracker (DrKLO/Telegram)'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {lang === 'bn'
                  ? 'NayaGramAndroid (Layer 233) বনাম Telegram-Android সর্বশেষ আপডেট'
                  : 'Compare NayaGramAndroid (Layer 233) against upstream Telegram-Android'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={upstream.loading || syncingAll}
              onClick={() => void checkUpstreamTelegram()}
              className="ng-btn-secondary !px-3 !py-1.5 !text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${upstream.loading ? 'animate-spin' : ''}`} />
              {lang === 'bn' ? 'লাইভ চেক' : 'Check Live'}
            </button>
            <a
              href="https://github.com/TelegramMessenger/Telegram-Android/commits/master"
              target="_blank"
              rel="noopener noreferrer"
              className="ng-btn-primary !px-3 !py-1.5 !text-xs"
            >
              GitHub
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="text-slate-500 dark:text-slate-400 font-medium">
              {lang === 'bn' ? 'বর্তমান NayaGramAndroid বেস' : 'Current NayaGramAndroid Base'}
            </div>
            <div className="font-mono font-semibold text-slate-900 dark:text-slate-100">
              v4.26.90 NG (Build 4112) · TLRPC Layer 233
            </div>
            <div className="text-slate-500 dark:text-slate-400">
              {lang === 'bn'
                ? 'কাস্টম Voice Studio Pro v2 ও Adaptive UI সক্রিয়'
                : 'Custom Voice Studio Pro v2 & Adaptive UI active'}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/60 space-y-1">
            <div className="text-blue-700 dark:text-blue-300 font-medium">
              {lang === 'bn' ? 'সর্বশেষ আপস্ট্রিম (Telegram-Android)' : 'Latest Upstream (Telegram-Android)'}
            </div>
            <div className="font-mono font-semibold text-slate-900 dark:text-white">
              {upstream.latestMessage} · {upstream.latestSha} ({upstream.latestDate})
            </div>
            <div className="text-slate-600 dark:text-slate-300">
              {upstream.error
                ? upstream.error
                : lang === 'bn'
                  ? 'অডিট ফলাফল: 13.3.1-এর মূল পরিবর্তন অফলাইন Dictation (tinyasr/tinylid) ও Layer 234। Voice Studio ও TLRPC-এর NayaGramLinkPreview সুরক্ষিত রাখতে Step 2-এর ৫টি ফাইল জিরো-কনফ্লিক্টে মার্জ করা হয়েছে।'
                  : 'Audit verdict: 13.3.1 primarily adds offline Dictation (tinyasr/tinylid) & Layer 234. All 5 Step 2 files are pre-merged cleanly while protecting Voice Studio Pro v2 & NayaGramLinkPreview.'}
            </div>
          </div>
        </div>

        <div className="px-4 py-3 rounded-xl bg-emerald-50/75 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 text-xs text-emerald-900 dark:text-emerald-200 leading-relaxed">
          {lang === 'bn'
            ? 'প্রস্তুত মার্জ প্যাক (android-step2/): NayaRemoteConfigClient.java, NayaHubActivity.java, ApplicationLoader.java, NayaConfig.java, NGSettingsActivity.java + apply_step2_merge.sh'
            : 'Ready merge pack (android-step2/): NayaRemoteConfigClient.java, NayaHubActivity.java, ApplicationLoader.java, NayaConfig.java, NGSettingsActivity.java + apply_step2_merge.sh'}
        </div>
      </div>

      <div className="ng-card overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('java_client')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'java_client'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              NayaRemoteConfigClient.java
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('naya_hub')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'naya_hub'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              NayaHubActivity.java
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('naya_config_hook')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'naya_config_hook'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {lang === 'bn' ? 'অ্যাপ হুক (৩ ধাপ)' : 'App Hooks (3 Steps)'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('live_json')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'live_json'
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {lang === 'bn' ? 'লাইভ JSON' : 'Live JSON'}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadActiveFile}
              className="ng-btn-secondary !px-3 !py-1.5 !text-xs"
            >
              <Download className="w-3.5 h-3.5" />
              {activeTab === 'naya_hub'
                ? 'NayaHubActivity.java'
                : activeTab === 'live_json'
                  ? 'JSON'
                  : 'NayaRemoteConfigClient.java'}
            </button>
            <button
              type="button"
              onClick={() => void copyText(activeTab, activeCode)}
              className="ng-btn-primary !px-3 !py-1.5 !text-xs"
            >
              {copiedId === activeTab ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedId === activeTab ? t('copied') : t('copy')}
            </button>
          </div>
        </div>

        <div className="px-5 py-2.5 bg-slate-50/70 dark:bg-slate-950/60 border-b border-slate-200/70 dark:border-slate-800/70 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Code2 className="w-3.5 h-3.5 shrink-0 text-blue-600 dark:text-blue-400" />
          <span className="font-mono truncate">{activePath}</span>
        </div>

        <pre className="p-5 max-h-[30rem] text-xs font-mono text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#080E1D] overflow-auto leading-relaxed">
          {activeCode}
        </pre>
      </div>
    </div>
  );
}
