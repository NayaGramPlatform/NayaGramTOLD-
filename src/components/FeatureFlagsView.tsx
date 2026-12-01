import React, { useMemo, useState } from 'react';
import { Database, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useFirebase } from '../context/FirebaseContext';
import {
  deleteFeatureFlag,
  seedInitialNayaGramSetup,
  toggleFeatureFlag,
  upsertFeatureFlag,
} from '../services/controlService';
import {
  formatTimestampBST,
  type FeatureFlagDoc,
  type FlagCategory,
} from '../types/control';

interface Props {
  flags: FeatureFlagDoc[];
  loading: boolean;
  onNotify?: (msg: string) => void;
}

const CATEGORIES: Array<{ id: 'all' | FlagCategory; labelKey: 'allCategories' | 'catCore' | 'catPrivacy' | 'catAudio' | 'catUi' | 'catExperimental' }> = [
  { id: 'all', labelKey: 'allCategories' },
  { id: 'core', labelKey: 'catCore' },
  { id: 'privacy', labelKey: 'catPrivacy' },
  { id: 'audio', labelKey: 'catAudio' },
  { id: 'ui', labelKey: 'catUi' },
  { id: 'experimental', labelKey: 'catExperimental' },
];

export function FeatureFlagsView({ flags, loading, onNotify }: Props) {
  const { t, lang } = useI18n();
  const { isAdmin } = useFirebase();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<'all' | FlagCategory>('all');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<FeatureFlagDoc | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [flagKey, setFlagKey] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [nameBn, setNameBn] = useState('');
  const [descriptionEn, setDescriptionEn] = useState('');
  const [descriptionBn, setDescriptionBn] = useState('');
  const [flagCategory, setFlagCategory] = useState<FlagCategory>('core');
  const [enabled, setEnabled] = useState(true);
  const [rolloutPercent, setRolloutPercent] = useState(100);
  const [minVersionCode, setMinVersionCode] = useState(4112);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: flags.length };
    for (const f of flags) {
      map[f.category] = (map[f.category] || 0) + 1;
    }
    return map;
  }, [flags]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return flags.filter((f) => {
      if (category !== 'all' && f.category !== category) return false;
      if (!q) return true;
      return (
        f.flagKey.toLowerCase().includes(q) ||
        f.nameEn.toLowerCase().includes(q) ||
        f.nameBn.toLowerCase().includes(q) ||
        f.descriptionEn.toLowerCase().includes(q) ||
        f.descriptionBn.toLowerCase().includes(q)
      );
    });
  }, [flags, search, category]);

  const openCreate = () => {
    setEditing(null);
    setFlagKey('');
    setNameEn('');
    setNameBn('');
    setDescriptionEn('');
    setDescriptionBn('');
    setFlagCategory('core');
    setEnabled(true);
    setRolloutPercent(100);
    setMinVersionCode(4112);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (flag: FeatureFlagDoc) => {
    setEditing(flag);
    setFlagKey(flag.flagKey);
    setNameEn(flag.nameEn);
    setNameBn(flag.nameBn);
    setDescriptionEn(flag.descriptionEn);
    setDescriptionBn(flag.descriptionBn);
    setFlagCategory(flag.category);
    setEnabled(flag.enabled);
    setRolloutPercent(flag.rolloutPercent);
    setMinVersionCode(flag.minVersionCode);
    setFormError(null);
    setModalOpen(true);
  };

  const handleToggle = async (flag: FeatureFlagDoc) => {
    if (!isAdmin) return;
    setBusyId(flag.id);
    try {
      await toggleFeatureFlag(flag.id, !flag.enabled);
      onNotify?.(
        lang === 'bn'
          ? `${flag.nameBn} ${!flag.enabled ? 'চালু হয়েছে' : 'বন্ধ হয়েছে'}`
          : `${flag.nameEn} ${!flag.enabled ? 'enabled' : 'paused'}`
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (flag: FeatureFlagDoc) => {
    if (!isAdmin) return;
    setBusyId(flag.id);
    try {
      await deleteFeatureFlag(flag.id);
      onNotify?.(lang === 'bn' ? 'সুইচটি মুছে ফেলা হয়েছে।' : 'Feature switch deleted.');
    } finally {
      setBusyId(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await upsertFeatureFlag({
        flagKey,
        nameEn,
        nameBn,
        descriptionEn,
        descriptionBn,
        category: flagCategory,
        enabled,
        rolloutPercent,
        minVersionCode,
        isUpdate: Boolean(editing),
      });
      setModalOpen(false);
      onNotify?.(t('savedOk'));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      await seedInitialNayaGramSetup();
      onNotify?.(t('seededOk'));
    } finally {
      setSeeding(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t('flagsTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('flagsSubtitle')}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="ng-btn-primary"
          >
            <Plus className="w-4 h-4" />
            {t('addFlag')}
          </button>
        )}
      </div>

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchFlags')}
            className="w-full pl-10 pr-4 py-2.5 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
          />
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCategory(c.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === c.id
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {t(c.labelKey)}
              <span className="ml-1.5 font-mono tabular-nums text-[11px] opacity-65">
                {counts[c.id] || 0}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="ng-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-12 bg-slate-100 dark:bg-slate-800/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t('noFlagsTitle')}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t('noFlagsDesc')}
            </p>
            {isAdmin && flags.length === 0 && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="mt-2 ng-btn-primary"
              >
                <Database className="w-4 h-4" />
                {seeding ? t('seeding') : t('seedDefaults')}
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile-optimized stacked rows (< md) */}
            <div className="md:hidden divide-y divide-slate-100 dark:divide-slate-800/70">
              {filtered.map((flag) => (
                <div key={flag.id} className="p-4 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        {lang === 'bn' ? flag.nameBn : flag.nameEn}
                      </div>
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                        {flag.flagKey} · {flag.category} · #{flag.minVersionCode}+
                      </div>
                    </div>

                    {isAdmin ? (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={flag.enabled}
                        disabled={busyId === flag.id}
                        onClick={() => void handleToggle(flag)}
                        className="shrink-0 py-1 cursor-pointer disabled:opacity-50"
                      >
                        <span
                          className={`block w-11 h-6 rounded-full relative transition-colors ${
                            flag.enabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                        >
                          <span
                            className={`block w-5 h-5 bg-white rounded-full absolute top-0.5 transition-transform ${
                              flag.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                            }`}
                          />
                        </span>
                      </button>
                    ) : (
                      <span
                        className={`text-xs font-semibold shrink-0 ${
                          flag.enabled ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'
                        }`}
                      >
                        {flag.enabled ? t('enabled') : t('paused')}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {lang === 'bn' ? flag.descriptionBn : flag.descriptionEn}
                  </p>

                  <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-2 flex-1 max-w-[180px]">
                      <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 dark:bg-blue-500 rounded-full"
                          style={{ width: `${flag.rolloutPercent}%` }}
                        />
                      </div>
                      <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                        {flag.rolloutPercent}%
                      </span>
                    </div>

                    {isAdmin && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(flag)}
                          aria-label={t('edit')}
                          className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-lg cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={busyId === flag.id}
                          onClick={() => void handleDelete(flag)}
                          aria-label={t('delete')}
                          className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop high-density data grid (md+) */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-3 px-5 font-medium">{lang === 'bn' ? 'মডিউল ও বিবরণ' : 'Module & Description'}</th>
                    <th className="py-3 px-4 font-medium">{lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}</th>
                    <th className="py-3 px-4 font-medium">{t('rollout')}</th>
                    <th className="py-3 px-4 font-medium text-right">{t('minBuild')}</th>
                    <th className="py-3 px-4 font-medium">{lang === 'bn' ? 'অবস্থা' : 'Status'}</th>
                    {isAdmin && <th className="py-3 px-5 font-medium text-right">{lang === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                  {filtered.map((flag) => (
                    <tr key={flag.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3.5 px-5 max-w-md">
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {lang === 'bn' ? flag.nameBn : flag.nameEn}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 line-clamp-2">
                          {lang === 'bn' ? flag.descriptionBn : flag.descriptionEn}
                        </p>
                        <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-1">
                          {flag.flagKey} · {formatTimestampBST(flag.updatedAt)}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600 dark:text-slate-300 capitalize whitespace-nowrap">
                        {flag.category}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2.5 w-28">
                          <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-blue-600 dark:bg-blue-500 rounded-full"
                              style={{ width: `${flag.rolloutPercent}%` }}
                            />
                          </div>
                          <span className="font-mono tabular-nums text-xs text-slate-700 dark:text-slate-200 w-9 text-right">
                            {flag.rolloutPercent}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-right font-mono tabular-nums text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        {flag.minVersionCode}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isAdmin ? (
                          <button
                            type="button"
                            role="switch"
                            aria-checked={flag.enabled}
                            disabled={busyId === flag.id}
                            onClick={() => void handleToggle(flag)}
                            className="inline-flex items-center gap-2.5 text-xs font-semibold cursor-pointer disabled:opacity-50"
                          >
                            <span
                              className={`w-10 h-5 rounded-full relative transition-colors ${
                                flag.enabled ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                              }`}
                            >
                              <span
                                className={`block w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${
                                  flag.enabled ? 'translate-x-5' : 'translate-x-0.5'
                                }`}
                              />
                            </span>
                            <span
                              className={
                                flag.enabled
                                  ? 'text-emerald-600 dark:text-emerald-400'
                                  : 'text-slate-500 dark:text-slate-400'
                              }
                            >
                              {flag.enabled ? t('enabled') : t('paused')}
                            </span>
                          </button>
                        ) : (
                          <span
                            className={`text-xs font-semibold ${
                              flag.enabled
                                ? 'text-emerald-600 dark:text-emerald-400'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {flag.enabled ? t('enabled') : t('paused')}
                          </span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEdit(flag)}
                              aria-label={t('edit')}
                              className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              disabled={busyId === flag.id}
                              onClick={() => void handleDelete(flag)}
                              aria-label={t('delete')}
                              className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-h-[90dvh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editing ? `${t('edit')} · ${editing.flagKey}` : t('addFlag')}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
              {formError && (
                <div className="p-3 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-lg">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Flag Key (snake_case)
                  </label>
                  <input
                    type="text"
                    required
                    disabled={Boolean(editing)}
                    value={flagKey}
                    onChange={(e) => setFlagKey(e.target.value)}
                    placeholder="voice_studio"
                    className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'ক্যাটাগরি' : 'Category'}
                  </label>
                  <select
                    value={flagCategory}
                    onChange={(e) => setFlagCategory(e.target.value as FlagCategory)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    <option value="core">Core</option>
                    <option value="privacy">Privacy</option>
                    <option value="audio">Audio</option>
                    <option value="ui">Interface</option>
                    <option value="experimental">Experimental</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Name (English)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    নাম (বাংলা)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={nameBn}
                    onChange={(e) => setNameBn(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Description (English)
                </label>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={descriptionEn}
                  onChange={(e) => setDescriptionEn(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  বিবরণ (বাংলা)
                </label>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={descriptionBn}
                  onChange={(e) => setDescriptionBn(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('rollout')} ({rolloutPercent}%)
                  </label>
                  <input
                    type="range"
                    min={0}
                    max={100}
                    value={rolloutPercent}
                    onChange={(e) => setRolloutPercent(Number(e.target.value))}
                    className="w-full accent-blue-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {t('minBuild')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={9999999}
                    value={minVersionCode}
                    onChange={(e) => setMinVersionCode(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span>{lang === 'bn' ? 'মডিউলটি এখনই চালু রাখুন' : 'Enable module immediately'}</span>
              </label>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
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
