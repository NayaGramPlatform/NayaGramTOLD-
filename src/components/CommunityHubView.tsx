import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUp, Lock, MessageSquarePlus, Trash2, X } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useI18n } from '../context/I18nContext';
import { useFirebase } from '../context/FirebaseContext';
import {
  createFeedbackItem,
  deleteFeedbackItem,
  toggleFeedbackVote,
  triageFeedbackItem,
} from '../services/controlService';
import {
  formatTimestampBST,
  type FeedbackItemDoc,
  type FeedbackStatus,
  type FeedbackType,
  type FeedbackVisibility,
} from '../types/control';

interface Props {
  items: FeedbackItemDoc[];
  loading: boolean;
}

export function CommunityHubView({ items, loading }: Props) {
  const { t, lang } = useI18n();
  const { user, isAdmin, signInWithGoogle } = useFirebase();

  const [typeFilter, setTypeFilter] = useState<'all' | FeedbackType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | FeedbackStatus>('all');
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});
  const [voteBusyId, setVoteBusyId] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [fbType, setFbType] = useState<FeedbackType>('feature');
  const [fbVisibility, setFbVisibility] = useState<FeedbackVisibility>('public');
  const [fbTitle, setFbTitle] = useState('');
  const [fbDetails, setFbDetails] = useState('');
  const [fbAppVersion, setFbAppVersion] = useState('4.26.90 NG');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [triageTarget, setTriageTarget] = useState<FeedbackItemDoc | null>(null);
  const [triageStatus, setTriageStatus] = useState<FeedbackStatus>('open');
  const [triageReply, setTriageReply] = useState('');
  const [triageVis, setTriageVis] = useState<FeedbackVisibility>('public');

  useEffect(() => {
    if (!user || items.length === 0) {
      setVotedIds({});
      return;
    }
    let cancelled = false;
    const loadVotes = async () => {
      const next: Record<string, boolean> = {};
      await Promise.all(
        items.slice(0, 30).map(async (item) => {
          try {
            const snap = await getDoc(doc(db, 'feedback_items', item.id, 'votes', user.uid));
            if (snap.exists()) next[item.id] = true;
          } catch {
            // Ignore single vote read errors
          }
        })
      );
      if (!cancelled) setVotedIds(next);
    };
    void loadVotes();
    return () => {
      cancelled = true;
    };
  }, [user?.uid, items.length]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (statusFilter !== 'all' && item.status !== statusFilter) return false;
      return true;
    });
  }, [items, typeFilter, statusFilter]);

  const handleVote = async (item: FeedbackItemDoc) => {
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (item.visibility !== 'public' || item.status === 'closed' || item.status === 'shipped') return;
    setVoteBusyId(item.id);
    try {
      const nowVoted = await toggleFeedbackVote(item.id, item.votesCount);
      setVotedIds((prev) => ({ ...prev, [item.id]: nowVoted }));
    } finally {
      setVoteBusyId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setFormError(null);
    try {
      await createFeedbackItem({
        type: fbType,
        visibility: fbVisibility,
        title: fbTitle,
        details: fbDetails,
        appVersion: fbAppVersion,
      });
      setFbTitle('');
      setFbDetails('');
      setCreateOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : String(err));
    } finally {
      setSubmitting(false);
    }
  };

  const openTriage = (item: FeedbackItemDoc) => {
    setTriageTarget(item);
    setTriageStatus(item.status);
    setTriageReply(item.adminReply);
    setTriageVis(item.visibility);
  };

  const handleSaveTriage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!triageTarget) return;
    setSubmitting(true);
    try {
      await triageFeedbackItem({
        id: triageTarget.id,
        status: triageStatus,
        adminReply: triageReply,
        visibility: triageVis,
      });
      setTriageTarget(null);
    } finally {
      setSubmitting(false);
    }
  };

  const statusText = (s: FeedbackStatus) => {
    switch (s) {
      case 'open':
        return t('statusOpen');
      case 'planned':
        return t('statusPlanned');
      case 'in_progress':
        return t('statusInProgress');
      case 'shipped':
        return t('statusShipped');
      case 'closed':
        return t('statusClosed');
    }
  };

  const statusColor = (s: FeedbackStatus) => {
    if (s === 'shipped') return 'text-emerald-600 dark:text-emerald-400';
    if (s === 'in_progress') return 'text-blue-600 dark:text-blue-400';
    if (s === 'planned') return 'text-violet-600 dark:text-violet-400';
    if (s === 'closed') return 'text-slate-500 dark:text-slate-400';
    return 'text-sky-600 dark:text-sky-400';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t('communityTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('communitySubtitle')}
          </p>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => {
              setFormError(null);
              setCreateOpen(true);
            }}
            className="ng-btn-primary"
          >
            <MessageSquarePlus className="w-4 h-4" />
            {t('submitFeedback')}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="ng-btn-primary"
          >
            {t('signInToSubmit')}
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
          {(['all', 'feature', 'bug', 'improvement'] as const).map((ty) => (
            <button
              key={ty}
              type="button"
              onClick={() => setTypeFilter(ty)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                typeFilter === ty
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {ty === 'all'
                ? t('allCategories')
                : ty === 'feature'
                  ? t('typeFeature')
                  : ty === 'bug'
                    ? t('typeBug')
                    : t('typeImprovement')}
            </button>
          ))}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | FeedbackStatus)}
          className="px-3 py-2 text-xs font-medium bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-700 dark:text-slate-200"
        >
          <option value="all">{t('allCategories')}</option>
          <option value="open">{t('statusOpen')}</option>
          <option value="planned">{t('statusPlanned')}</option>
          <option value="in_progress">{t('statusInProgress')}</option>
          <option value="shipped">{t('statusShipped')}</option>
          <option value="closed">{t('statusClosed')}</option>
        </select>
      </div>

      <div className="ng-card divide-y divide-slate-100 dark:divide-slate-800">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3].map((r) => (
              <div key={r} className="h-20 bg-slate-100 dark:bg-slate-800/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t('noFeedbackTitle')}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t('noFeedbackDesc')}
            </p>
          </div>
        ) : (
          filtered.map((item) => {
            const hasVoted = Boolean(votedIds[item.id]);
            const canVote =
              item.visibility === 'public' &&
              item.status !== 'closed' &&
              item.status !== 'shipped';

            return (
              <div key={item.id} className="p-5 flex items-start gap-4">
                <button
                  type="button"
                  disabled={!canVote || voteBusyId === item.id}
                  onClick={() => void handleVote(item)}
                  aria-label="Upvote request"
                  className={`w-12 py-2 rounded-lg border flex flex-col items-center justify-center gap-0.5 transition-colors shrink-0 ${
                    hasVoted
                      ? 'bg-blue-600 border-blue-600 text-white'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-500'
                  } ${canVote ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'}`}
                >
                  <ArrowUp className="w-4 h-4" />
                  <span className="text-xs font-mono font-semibold tabular-nums">
                    {item.votesCount}
                  </span>
                </button>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span className={`font-semibold ${statusColor(item.status)}`}>
                      {statusText(item.status)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">
                      {item.type === 'feature'
                        ? t('typeFeature')
                        : item.type === 'bug'
                          ? t('typeBug')
                          : t('typeImprovement')}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.authorName}</span>
                    {item.appVersion && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{item.appVersion}</span>
                      </>
                    )}
                    {item.visibility === 'private' && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-violet-600 dark:text-violet-400 font-medium">
                          <Lock className="w-3 h-3" />
                          {t('visPrivate')}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{formatTimestampBST(item.createdAt)}</span>
                  </div>

                  <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed whitespace-pre-line">
                    {item.details}
                  </p>

                  {item.adminReply && (
                    <div className="mt-3 p-3.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg space-y-1">
                      <div className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {t('adminReplyLabel')}
                      </div>
                      <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                        {item.adminReply}
                      </p>
                    </div>
                  )}

                  {(isAdmin || (user && user.uid === item.authorUid && item.status === 'open')) && (
                    <div className="pt-1 flex items-center gap-3">
                      {isAdmin && (
                        <button
                          type="button"
                          onClick={() => openTriage(item)}
                          className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                        >
                          {lang === 'bn' ? 'স্ট্যাটাস ও উত্তর দিন' : 'Triage & Reply'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => void deleteFeedbackItem(item.id)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {t('delete')}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {createOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {t('submitFeedback')}
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {formError && (
                <div className="p-3 text-xs text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 rounded-lg">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'ধরন' : 'Type'}
                  </label>
                  <select
                    value={fbType}
                    onChange={(e) => setFbType(e.target.value as FeedbackType)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    <option value="feature">{t('typeFeature')}</option>
                    <option value="bug">{t('typeBug')}</option>
                    <option value="improvement">{t('typeImprovement')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    {lang === 'bn' ? 'দৃশ্যমানতা' : 'Visibility'}
                  </label>
                  <select
                    value={fbVisibility}
                    onChange={(e) => setFbVisibility(e.target.value as FeedbackVisibility)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    <option value="public">{t('visPublic')}</option>
                    <option value="private">{t('visPrivate')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {lang === 'bn' ? 'শিরোনাম' : 'Title'}
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={120}
                  value={fbTitle}
                  onChange={(e) => setFbTitle(e.target.value)}
                  placeholder={lang === 'bn' ? 'যেমন: ভয়েস স্টুডিওতে নতুন ইকো প্রিসেট' : 'e.g., Add studio echo preset in Voice Studio'}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {lang === 'bn' ? 'বিস্তারিত বিবরণ' : 'Details'}
                </label>
                <textarea
                  rows={4}
                  required
                  minLength={5}
                  maxLength={1000}
                  value={fbDetails}
                  onChange={(e) => setFbDetails(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {lang === 'bn' ? 'অ্যাপ ভার্সন' : 'App Version'}
                </label>
                <input
                  type="text"
                  maxLength={40}
                  value={fbAppVersion}
                  onChange={(e) => setFbAppVersion(e.target.value)}
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="ng-btn-primary"
                >
                  {submitting ? t('saving') : t('save')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {triageTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100 truncate pr-4">
                {triageTarget.title}
              </h2>
              <button
                type="button"
                onClick={() => setTriageTarget(null)}
                className="p-1.5 text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSaveTriage} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Status
                  </label>
                  <select
                    value={triageStatus}
                    onChange={(e) => setTriageStatus(e.target.value as FeedbackStatus)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    <option value="open">{t('statusOpen')}</option>
                    <option value="planned">{t('statusPlanned')}</option>
                    <option value="in_progress">{t('statusInProgress')}</option>
                    <option value="shipped">{t('statusShipped')}</option>
                    <option value="closed">{t('statusClosed')}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Visibility
                  </label>
                  <select
                    value={triageVis}
                    onChange={(e) => setTriageVis(e.target.value as FeedbackVisibility)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                  >
                    <option value="public">{t('visPublic')}</option>
                    <option value="private">{t('visPrivate')}</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {t('adminReplyLabel')}
                </label>
                <textarea
                  rows={4}
                  maxLength={500}
                  value={triageReply}
                  onChange={(e) => setTriageReply(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setTriageTarget(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  {t('cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="ng-btn-primary"
                >
                  {submitting ? t('saving') : t('saveTriage')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
