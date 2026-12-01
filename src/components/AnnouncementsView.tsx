import React, { useState } from 'react';
import { ExternalLink, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useFirebase } from '../context/FirebaseContext';
import {
  deleteAnnouncement,
  saveAnnouncement,
  toggleAnnouncementActive,
} from '../services/controlService';
import {
  formatTimestampBST,
  type AnnouncementDoc,
  type AnnouncementPriority,
} from '../types/control';

interface Props {
  announcements: AnnouncementDoc[];
  loading: boolean;
}

export function AnnouncementsView({ announcements, loading }: Props) {
  const { t, lang } = useI18n();
  const { isAdmin } = useFirebase();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AnnouncementDoc | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [titleEn, setTitleEn] = useState('');
  const [titleBn, setTitleBn] = useState('');
  const [bodyEn, setBodyEn] = useState('');
  const [bodyBn, setBodyBn] = useState('');
  const [ctaLabelEn, setCtaLabelEn] = useState('');
  const [ctaLabelBn, setCtaLabelBn] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('normal');
  const [active, setActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setTitleEn('');
    setTitleBn('');
    setBodyEn('');
    setBodyBn('');
    setCtaLabelEn('');
    setCtaLabelBn('');
    setCtaUrl('');
    setPriority('normal');
    setActive(true);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (item: AnnouncementDoc) => {
    setEditing(item);
    setTitleEn(item.titleEn);
    setTitleBn(item.titleBn);
    setBodyEn(item.bodyEn);
    setBodyBn(item.bodyBn);
    setCtaLabelEn(item.ctaLabelEn);
    setCtaLabelBn(item.ctaLabelBn);
    setCtaUrl(item.ctaUrl);
    setPriority(item.priority);
    setActive(item.active);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await saveAnnouncement({
        id: editing?.id,
        titleEn,
        titleBn,
        bodyEn,
        bodyBn,
        ctaLabelEn,
        ctaLabelBn,
        ctaUrl,
        priority,
        active,
      });
      setModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setSaving(false);
    }
  };

  const priorityTone = (p: AnnouncementPriority) => {
    if (p === 'critical') return 'text-rose-600 dark:text-rose-400';
    if (p === 'important') return 'text-violet-600 dark:text-violet-400';
    return 'text-blue-600 dark:text-blue-400';
  };

  const priorityLabel = (p: AnnouncementPriority) => {
    if (p === 'critical') return t('priorityCritical');
    if (p === 'important') return t('priorityImportant');
    return t('priorityNormal');
  };

  const liveTopNotice = announcements.find((a) => a.active);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t('announcementsTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('announcementsSubtitle')}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={openCreate}
            className="ng-btn-primary"
          >
            <Plus className="w-4 h-4" />
            {t('newAnnouncement')}
          </button>
        )}
      </div>

      {liveTopNotice && (
        <div className="bg-gradient-to-br from-white via-[#F0F7FF] to-[#E6F0FF] dark:from-[#0B132B] dark:via-[#0F1B3D] dark:to-[#13224A] text-slate-900 dark:text-slate-50 border border-blue-200/80 dark:border-slate-800 rounded-2xl p-6 space-y-3 shadow-[0_10px_28px_-18px_rgba(37,99,235,0.2)] dark:shadow-[0_14px_34px_-20px_rgba(15,23,42,0.75)]">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>{t('previewInApp')}</span>
            <span className={`font-semibold ${priorityTone(liveTopNotice.priority)}`}>
              {priorityLabel(liveTopNotice.priority)}
            </span>
          </div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            {lang === 'bn' ? liveTopNotice.titleBn : liveTopNotice.titleEn}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
            {lang === 'bn' ? liveTopNotice.bodyBn : liveTopNotice.bodyEn}
          </p>
          {liveTopNotice.ctaUrl && (
            <div className="pt-1">
              <a
                href={liveTopNotice.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ng-btn-primary !px-3.5 !py-2 !text-xs"
              >
                {(lang === 'bn' ? liveTopNotice.ctaLabelBn : liveTopNotice.ctaLabelEn) || 'Open Link'}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      )}

      <div className="ng-card divide-y divide-slate-100 dark:divide-slate-800">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2].map((r) => (
              <div key={r} className="h-20 bg-slate-100 dark:bg-slate-800/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : announcements.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t('noAnnouncementsTitle')}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t('noAnnouncementsDesc')}
            </p>
          </div>
        ) : (
          announcements.map((item) => (
            <div key={item.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
              <div className="space-y-1.5 max-w-3xl">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span className={`font-semibold ${item.active ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`}>
                    {item.active ? t('active') : t('draft')}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className={`font-semibold ${priorityTone(item.priority)}`}>
                    {priorityLabel(item.priority)}
                  </span>
                  <span aria-hidden="true" className="text-slate-400">·</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {formatTimestampBST(item.updatedAt)}
                  </span>
                </div>

                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {lang === 'bn' ? item.titleBn : item.titleEn}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {lang === 'bn' ? item.bodyBn : item.bodyEn}
                </p>
                {item.ctaUrl && (
                  <a
                    href={item.ctaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline pt-1"
                  >
                    {(lang === 'bn' ? item.ctaLabelBn : item.ctaLabelEn) || item.ctaUrl}
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {isAdmin && (
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => void toggleAnnouncementActive(item.id, !item.active)}
                    className="ng-btn-secondary !px-3 !py-1.5 !text-xs"
                  >
                    {item.active
                      ? lang === 'bn'
                        ? 'ড্রাফট করুন'
                        : 'Set Draft'
                      : lang === 'bn'
                        ? 'লাইভ করুন'
                        : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={t('edit')}
                    className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void deleteAnnouncement(item.id)}
                    aria-label={t('delete')}
                    className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl max-h-[90dvh] flex flex-col">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editing ? t('edit') : t('newAnnouncement')}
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
                    Title (English)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={titleEn}
                    onChange={(e) => setTitleEn(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    শিরোনাম (বাংলা)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={titleBn}
                    onChange={(e) => setTitleBn(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Message (English)
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={600}
                    value={bodyEn}
                    onChange={(e) => setBodyEn(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    বিস্তারিত বার্তা (বাংলা)
                  </label>
                  <textarea
                    rows={3}
                    required
                    maxLength={600}
                    value={bodyBn}
                    onChange={(e) => setBodyBn(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Button Label (EN)
                  </label>
                  <input
                    type="text"
                    maxLength={48}
                    value={ctaLabelEn}
                    onChange={(e) => setCtaLabelEn(e.target.value)}
                    placeholder="Learn More"
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    বাটন লেখা (বাংলা)
                  </label>
                  <input
                    type="text"
                    maxLength={48}
                    value={ctaLabelBn}
                    onChange={(e) => setCtaLabelBn(e.target.value)}
                    placeholder="বিস্তারিত দেখুন"
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'অগ্রাধিকার' : 'Priority'}
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as AnnouncementPriority)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    <option value="normal">{t('priorityNormal')}</option>
                    <option value="important">{t('priorityImportant')}</option>
                    <option value="critical">{t('priorityCritical')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Action URL (Optional)
                </label>
                <input
                  type="url"
                  maxLength={256}
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="https://play.google.com/store/apps/details?id=..."
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <label className="inline-flex items-center gap-2.5 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={active}
                  onChange={(e) => setActive(e.target.checked)}
                  className="w-4 h-4 accent-blue-600 rounded"
                />
                <span>{lang === 'bn' ? 'এখনই অ্যাপে লাইভ প্রকাশ করুন' : 'Publish live to NayaGram Hub immediately'}</span>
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
