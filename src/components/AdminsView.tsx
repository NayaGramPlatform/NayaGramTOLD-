import React, { useState } from 'react';
import { Check, Copy, Lock, Pencil, Plus, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { useFirebase } from '../context/FirebaseContext';
import { deleteAdminUser, saveAdminUser } from '../services/controlService';
import { formatTimestampBST, type AdminRole, type AdminUserDoc } from '../types/control';

interface Props {
  admins: AdminUserDoc[];
  loading: boolean;
  onNotify?: (msg: string) => void;
}

export function AdminsView({ admins, loading, onNotify }: Props) {
  const { t, lang } = useI18n();
  const { user, isBootstrappedOwner, signInWithGoogle } = useFirebase();

  const [copiedUid, setCopiedUid] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<AdminUserDoc | null>(null);
  const [uid, setUid] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState<AdminRole>('admin');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const copyOwnerUid = async () => {
    if (!user?.uid) return;
    try {
      await navigator.clipboard.writeText(user.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 1800);
    } catch {
      // Clipboard unsupported
    }
  };

  if (!isBootstrappedOwner) {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 sm:p-10 text-center max-w-xl mx-auto space-y-4">
        <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center mx-auto">
          <Lock className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
          {t('adminOnlyTitle')}
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {t('adminOnlyDesc')}
        </p>
        {user ? (
          <div className="pt-2 space-y-2">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {lang === 'bn'
                ? 'অ্যাডমিন অ্যাক্সেসের জন্য আপনার Firebase UID মূল ওনারকে পাঠান:'
                : 'Share your Firebase UID with the platform owner to request admin access:'}
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs font-mono text-slate-700 dark:text-slate-300">
              <span className="break-all">{user.uid}</span>
              <button
                type="button"
                onClick={() => void copyOwnerUid()}
                className="text-blue-600 dark:text-blue-400 hover:underline shrink-0 cursor-pointer"
              >
                {copiedUid ? t('copied') : t('copy')}
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="ng-btn-primary"
          >
            {t('signInGoogle')}
          </button>
        )}
      </div>
    );
  }

  const openCreate = () => {
    setEditing(null);
    setUid('');
    setDisplayName('');
    setRole('admin');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (item: AdminUserDoc) => {
    setEditing(item);
    setUid(item.uid);
    setDisplayName(item.displayName);
    setRole(item.role);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      await saveAdminUser({
        uid,
        displayName,
        role,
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

  const handleDelete = async (targetUid: string) => {
    await deleteAdminUser(targetUid);
    onNotify?.(lang === 'bn' ? 'টিম মেম্বার সরানো হয়েছে।' : 'Team member removed.');
  };

  const roleLabel = (r: AdminRole) => {
    if (r === 'owner') return lang === 'bn' ? 'ওনার' : 'Owner';
    if (r === 'admin') return lang === 'bn' ? 'অ্যাডমিন' : 'Admin';
    return lang === 'bn' ? 'মডারেটর' : 'Moderator';
  };

  const roleTone = (r: AdminRole) => {
    if (r === 'owner') return 'text-emerald-600 dark:text-emerald-400';
    if (r === 'admin') return 'text-blue-600 dark:text-blue-400';
    return 'text-violet-600 dark:text-violet-400';
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            {t('teamTitle')}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {t('teamSubtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={openCreate}
          className="ng-btn-primary"
        >
          <Plus className="w-4 h-4" />
          {t('addAdmin')}
        </button>
      </div>

      <div className="ng-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {user?.displayName || 'Huzayfa NG'} ·{' '}
              <span className="text-emerald-600 dark:text-emerald-400">{t('ownerAccess')}</span>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono truncate">
              {user?.email} · UID: {user?.uid}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => void copyOwnerUid()}
          className="ng-btn-secondary !text-xs"
        >
          {copiedUid ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
          {copiedUid ? t('copied') : lang === 'bn' ? 'UID কপি করুন' : 'Copy UID'}
        </button>
      </div>

      <div className="ng-card overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2].map((r) => (
              <div key={r} className="h-12 bg-slate-100 dark:bg-slate-800/60 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : admins.length === 0 ? (
          <div className="p-10 text-center space-y-2.5">
            <Users className="w-8 h-8 text-slate-400 mx-auto" />
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {t('noAdminsTitle')}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400 max-w-md mx-auto">
              {t('noAdminsDesc')}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-5 font-medium">{lang === 'bn' ? 'নাম ও UID' : 'Member & UID'}</th>
                  <th className="py-3 px-4 font-medium">{lang === 'bn' ? 'ভূমিকা' : 'Role'}</th>
                  <th className="py-3 px-4 font-medium">{lang === 'bn' ? 'যুক্ত হওয়ার সময়' : 'Added'}</th>
                  <th className="py-3 px-5 font-medium text-right">{lang === 'bn' ? 'অ্যাকশন' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70 text-sm">
                {admins.map((member) => (
                  <tr key={member.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {member.displayName}
                      </div>
                      <div className="text-xs font-mono text-slate-500 dark:text-slate-400 break-all">
                        {member.uid}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold whitespace-nowrap">
                      <span className={roleTone(member.role)}>{roleLabel(member.role)}</span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-mono text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {formatTimestampBST(member.createdAt)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(member)}
                          aria-label={t('edit')}
                          className="p-2 text-slate-500 hover:text-blue-600 dark:text-slate-400 dark:hover:text-blue-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(member.uid)}
                          aria-label={t('delete')}
                          className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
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
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                {editing ? t('edit') : t('addAdmin')}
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

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Firebase UID
                </label>
                <input
                  type="text"
                  required
                  disabled={Boolean(editing)}
                  maxLength={128}
                  value={uid}
                  onChange={(e) => setUid(e.target.value)}
                  placeholder="e.g. EM3D0dI1IFbiipnM4X1aPGvW86B2"
                  className="w-full px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100 disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {lang === 'bn' ? 'প্রদর্শিত নাম' : 'Display Name'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder={lang === 'bn' ? 'টিম মেম্বারের নাম' : 'Teammate Name'}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  {lang === 'bn' ? 'দায়িত্ব / ভূমিকা' : 'Role'}
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value as AdminRole)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-900 dark:text-slate-100"
                >
                  <option value="admin">{lang === 'bn' ? 'অ্যাডমিন (পূর্ণ কন্ট্রোল)' : 'Admin (Full Operations)'}</option>
                  <option value="moderator">{lang === 'bn' ? 'মডারেটর (কমিউনিটি ও নোটিশ)' : 'Moderator (Community & Notices)'}</option>
                  <option value="owner">{lang === 'bn' ? 'ওনার' : 'Owner'}</option>
                </select>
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
