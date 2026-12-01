import React, { useState } from 'react';
import { AlertOctagon, ArrowUpRight, CheckCircle2, ShieldAlert, Smartphone } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import type { AnnouncementDoc, FeatureFlagDoc, RemoteConfigDoc } from '../types/control';

interface Props {
  config: RemoteConfigDoc | null;
  flags: FeatureFlagDoc[];
  announcements: AnnouncementDoc[];
}

export function NayaHubPreviewCard({ config, flags, announcements }: Props) {
  const { lang } = useI18n();
  const [simBuild, setSimBuild] = useState<number>(4112);
  const [previewLang, setPreviewLang] = useState<'bn' | 'en'>(lang);

  const latestCode = config?.latestVersionCode ?? 4112;
  const minCode = config?.minSupportedVersionCode ?? 4050;
  const updateMode = config?.updateMode ?? 'none';

  const forceRequired =
    Boolean(config) &&
    (simBuild < minCode || (simBuild < latestCode && updateMode === 'force'));
  const softAvailable =
    Boolean(config) && !forceRequired && simBuild < latestCode && updateMode === 'soft';

  const eligibleFlags = flags.filter((f) => f.enabled && simBuild >= f.minVersionCode);
  const activeNotice = announcements.find((a) => a.active);

  return (
    <div className="ng-card flex flex-col">
      <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Smartphone className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
            {lang === 'bn' ? 'লাইভ NayaGram Android প্রিভিউ' : 'Live NayaGram Android Preview'}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-0.5 p-0.5 bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg">
            {([4040, 4080, 4112] as const).map((b) => (
              <button
                key={b}
                type="button"
                onClick={() => setSimBuild(b)}
                className={`px-2 py-1 text-[11px] font-mono tabular-nums font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  simBuild === b
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                #{b}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setPreviewLang((p) => (p === 'bn' ? 'en' : 'bn'))}
            className="px-2 py-1 text-[11px] font-semibold text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-md transition-colors whitespace-nowrap cursor-pointer"
          >
            {previewLang === 'bn' ? 'বাংলা' : 'EN'}
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4 flex-1">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>
            {previewLang === 'bn' ? 'সিমুলেটেড ডিভাইস বিল্ড' : 'Simulated Installed Build'}
          </span>
          <span className="font-mono tabular-nums text-slate-800 dark:text-slate-200 font-semibold">
            Build {simBuild} / Target {latestCode}
          </span>
        </div>

        {config?.maintenanceMode ? (
          <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              <AlertOctagon className="w-4 h-4 shrink-0" />
              <span>{previewLang === 'bn' ? 'মেইনটেন্যান্স মোড চালু আছে' : 'Maintenance Mode Active'}</span>
            </div>
            <p className="text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
              {previewLang === 'bn' ? config.maintenanceMessageBn : config.maintenanceMessageEn}
            </p>
          </div>
        ) : forceRequired ? (
          <div className="p-4 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 space-y-1.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-rose-700 dark:text-rose-300">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>
                {previewLang === 'bn'
                  ? `জরুরি আপডেট প্রয়োজন (v${config?.latestVersionName})`
                  : `Force Update Required (v${config?.latestVersionName})`}
              </span>
            </div>
            <p className="text-xs text-rose-800 dark:text-rose-200 leading-relaxed">
              {previewLang === 'bn' ? config?.releaseNotesBn : config?.releaseNotesEn}
            </p>
          </div>
        ) : softAvailable ? (
          <div className="p-4 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/70 space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-blue-700 dark:text-blue-300">
              <span>
                {previewLang === 'bn'
                  ? `নতুন আপডেট পাওয়া গেছে · v${config?.latestVersionName}`
                  : `Update Available · v${config?.latestVersionName}`}
              </span>
              <span className="font-mono tabular-nums">Soft</span>
            </div>
            <p className="text-xs text-blue-900/80 dark:text-blue-200 leading-relaxed">
              {previewLang === 'bn' ? config?.releaseNotesBn : config?.releaseNotesEn}
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 py-2.5 px-3.5 rounded-lg bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-900/60 text-xs">
            <span className="inline-flex items-center gap-2 font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {previewLang === 'bn'
                ? 'এই বিল্ডটি সম্পূর্ণ আপ-টু-ডেট রয়েছে'
                : 'Device build is up to date'}
            </span>
            <span className="font-mono tabular-nums text-emerald-700 dark:text-emerald-300">
              v{config?.latestVersionName ?? '—'}
            </span>
          </div>
        )}

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {previewLang === 'bn' ? 'শীর্ষ সক্রিয় নোটিশ' : 'Top Live Notice'}
          </div>
          {activeNotice ? (
            <div className="space-y-1.5">
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                {previewLang === 'bn' ? activeNotice.titleBn : activeNotice.titleEn}
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                {previewLang === 'bn' ? activeNotice.bodyBn : activeNotice.bodyEn}
              </p>
              {activeNotice.ctaUrl && (
                <a
                  href={activeNotice.ctaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline pt-0.5"
                >
                  {(previewLang === 'bn' ? activeNotice.ctaLabelBn : activeNotice.ctaLabelEn) || 'Open'}
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {previewLang === 'bn' ? 'বর্তমানে কোনো লাইভ নোটিশ নেই।' : 'No active announcements right now.'}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
          <span className="text-slate-500 dark:text-slate-400">
            {previewLang === 'bn' ? 'এই বিল্ডে সক্রিয় মডিউল' : 'Eligible Active Modules'}
          </span>
          <span className="font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
            {eligibleFlags.length} / {flags.length}
          </span>
        </div>
      </div>
    </div>
  );
}
