import React, { useRef, useState } from 'react';
import {
  BookHeart,
  Code2,
  Download,
  Fingerprint,
  Lock,
  Plus,
  Shield,
  Trash2,
  Unlock,
  Upload,
} from 'lucide-react';
import { ESSENTIAL_DUAS, EssentialDua } from '../data/hadithDuaLibrary';
import {
  exportOfflineBackup,
  parseOfflineBackup,
  QALBE_META,
} from '../engine/qalbeJsEngine';
import {
  DiaryEntry,
  getTodayKey,
  hashPin,
  QalbeVaultState,
  toBnDigits,
  triggerHaptic,
} from '../storage/localVault';

interface DiaryDuaViewProps {
  vault: QalbeVaultState;
  diaryEntries: DiaryEntry[];
  onSaveDiary: (entry: DiaryEntry) => Promise<void>;
  onDeleteDiary: (id: string) => Promise<void>;
  onUpdateSecurity: (
    pinHash: string | null,
    biometricEnabled: boolean,
    credentialId: string | null
  ) => void;
  onRestoreBackup: (vault: QalbeVaultState, entries: DiaryEntry[]) => Promise<void>;
  onLockNow: () => void;
  onOpenFlutterCode: () => void;
}

type DuaFilter = 'all' | EssentialDua['category'];

export const DiaryDuaView: React.FC<DiaryDuaViewProps> = ({
  vault,
  diaryEntries,
  onSaveDiary,
  onDeleteDiary,
  onUpdateSecurity,
  onRestoreBackup,
  onLockNow,
  onOpenFlutterCode,
}) => {
  const [subTab, setSubTab] = useState<'diary' | 'duas' | 'security'>('diary');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [duaFilter, setDuaFilter] = useState<DuaFilter>('all');

  const [newPin, setNewPin] = useState('');
  const [confirmPin, setConfirmPin] = useState('');
  const [pinMsg, setPinMsg] = useState('');
  const [backupMsg, setBackupMsg] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseOfflineBackup(text);
      if (!parsed) {
        setBackupMsg('সঠিক Qalbe Salim ব্যাকআপ ফাইল নির্বাচন করুন।');
      } else {
        await onRestoreBackup(parsed.vault, parsed.diaryEntries);
        triggerHaptic(30);
        setBackupMsg('আলহামদুলিল্লাহ! অফলাইন ব্যাকআপ সফলভাবে রিস্টোর হয়েছে।');
      }
    } catch {
      setBackupMsg('ব্যাকআপ ফাইল পড়তে সমস্যা হয়েছে।');
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;
    setSaving(true);
    triggerHaptic(35);
    const now = Date.now();
    await onSaveDiary({
      id: `diary_${now}`,
      date: getTodayKey(),
      title: title.trim() || 'আজকের মনের কথা',
      body: body.trim(),
      createdAt: now,
      updatedAt: now,
    });
    setTitle('');
    setBody('');
    setSaving(false);
  };

  const handleSavePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinMsg('');
    if (!/^\d{4}$/.test(newPin)) {
      setPinMsg('অনুগ্রহ করে ঠিক ৪ সংখ্যার ইংরেজি অঙ্ক (যেমন 1234) দিন।');
      return;
    }
    if (newPin !== confirmPin) {
      setPinMsg('দুইবার দেওয়া পিন মেলেনি।');
      return;
    }
    const hashed = await hashPin(newPin);
    onUpdateSecurity(hashed, vault.biometricEnabled, vault.biometricCredentialId);
    setNewPin('');
    setConfirmPin('');
    setPinMsg('অ্যাপ লক পিন সফলভাবে সংরক্ষিত হয়েছে।');
  };

  const handleDisableLock = () => {
    onUpdateSecurity(null, false, null);
    setPinMsg('অ্যাপ লক বন্ধ করা হয়েছে।');
  };

  const handleToggleBiometric = async () => {
    setPinMsg('');
    if (!vault.pinHash) {
      setPinMsg('বায়োমেট্রিক চালু করার আগে প্রথমে ৪ সংখ্যার পিন সেট করুন।');
      return;
    }
    if (vault.biometricEnabled) {
      onUpdateSecurity(vault.pinHash, false, null);
      setPinMsg('ফিঙ্গারপ্রিন্ট / বায়োমেট্রিক আনলক বন্ধ করা হয়েছে।');
      return;
    }
    if (typeof window !== 'undefined' && window.PublicKeyCredential) {
      onUpdateSecurity(vault.pinHash, true, 'local_biometric_enabled');
      setPinMsg('ডিভাইস বায়োমেট্রিক / ফিঙ্গারপ্রিন্ট আনলক সক্রিয় হয়েছে।');
    } else {
      setPinMsg('এই ব্রাউজার বায়োমেট্রিক সমর্থন করে না; পিন লক সচল থাকবে।');
    }
  };

  const filteredDuas =
    duaFilter === 'all'
      ? ESSENTIAL_DUAS
      : ESSENTIAL_DUAS.filter((d) => d.category === duaFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-[#0C213A] dark:text-white">
            গোপন ডায়েরি, দোয়া ও অ্যাপ লক
          </h1>
          <p className="mt-1 text-sm text-[#4D6885] dark:text-[#9AB5D2]">
            কোনো সার্ভার নেই — আপনার লেখা শুধু আপনার ফোনের IndexedDB-তে গোপন থাকে
          </p>
        </div>

        <div className="inline-flex rounded-2xl border border-[#D8E6F5] bg-white p-1 dark:border-[#1B3559] dark:bg-[#0D1F38]">
          {(
            [
              { id: 'diary', label: 'গোপন ডায়েরি' },
              { id: 'duas', label: 'দোয়ার লিস্ট' },
              { id: 'security', label: 'অ্যাপ লক ও কোড' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`min-h-[40px] cursor-pointer rounded-xl px-3.5 py-2 text-xs font-semibold whitespace-nowrap transition-all sm:text-sm ${
                subTab === t.id
                  ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-sm'
                  : 'text-[#395572] hover:text-[#0B5ED7] dark:text-[#B4CCE6] dark:hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {subTab === 'diary' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleSaveEntry} className="qs-surface space-y-4 p-6 lg:col-span-5">
            <div className="flex items-center gap-2 text-sm font-bold text-violet-700 dark:text-violet-300">
              <BookHeart className="h-4 w-4" />
              <span>আজকের মনের কথা লিখুন</span>
            </div>
            <p className="text-xs leading-relaxed text-[#526D89] dark:text-[#9AB5D2]">
              কোন মুহূর্তে মন দুর্বল হয়েছিল, কী আপনাকে বাঁচিয়েছে, অথবা আল্লাহর কাছে আপনার মনের কথা —
              নিশ্চিন্তে লিখুন। এটি কখনো ইন্টারনেটে পাঠানো হয় না।
            </p>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#294563] dark:text-[#CBE0F5]">
                শিরোনাম (ঐচ্ছিক)
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="যেমন: আজ আলহামদুলিল্লাহ নিজেকে সামলেছি"
                className="qs-input"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#294563] dark:text-[#CBE0F5]">
                আপনার নোট
              </label>
              <textarea
                rows={5}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="মনের কথা এখানে লিখুন..."
                required
                className="qs-input resize-y"
              />
            </div>
            <button type="submit" disabled={saving} className="qs-btn-violet min-h-[48px] w-full">
              <Plus className="h-4 w-4" />
              {saving ? 'সংরক্ষণ হচ্ছে...' : 'ফোনে গোপনে সংরক্ষণ করুন'}
            </button>
          </form>

          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between text-xs font-semibold text-[#54708C] dark:text-[#9AB5D2]">
              <span>সংরক্ষিত নোট: {toBnDigits(diaryEntries.length)}টি</span>
              <span>১০০% লোকাল স্টোরেজ</span>
            </div>

            {diaryEntries.length === 0 ? (
              <div className="qs-surface p-8 text-center">
                <p className="text-sm font-semibold text-[#173558] dark:text-[#D5E6FA]">
                  এখনো কোনো ডায়েরি নোট লেখা হয়নি।
                </p>
                <p className="mt-1 text-xs text-[#5D7A98] dark:text-[#8FB0D2]">
                  নিজের সাথে সৎভাবে প্রতিদিন ২ লাইন লিখলেও হৃদয় অনেক হালকা হয়।
                </p>
              </div>
            ) : (
              diaryEntries.map((entry) => (
                <article key={entry.id} className="qs-surface p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-[#0891B2] dark:text-cyan-300">
                        {toBnDigits(entry.date)}
                      </p>
                      <h3 className="mt-1 text-base font-bold text-[#0C213A] dark:text-white">
                        {entry.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(30);
                        void onDeleteDiary(entry.id);
                      }}
                      className="flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-xl text-[#6A849F] transition-colors hover:bg-rose-500/10 hover:text-rose-600 dark:text-[#96B4D4] dark:hover:text-rose-400"
                      aria-label="নোট মুছুন"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2.5 whitespace-pre-wrap text-sm leading-relaxed text-[#1F3C5A] dark:text-[#E1EEF9]">
                    {entry.body}
                  </p>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'duas' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'all', label: 'সব দোয়া' },
                { id: 'sin', label: 'গুনাহ থেকে বাঁচার দোয়া' },
                { id: 'grave', label: 'কবরের আজাব থেকে বাঁচার দোয়া' },
                { id: 'heart', label: 'প্রশান্ত হৃদয়ের দোয়া' },
                { id: 'repentance', label: 'তাওবা ও ক্ষমার দোয়া' },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setDuaFilter(f.id)}
                className={`min-h-[40px] cursor-pointer rounded-2xl px-4 py-2 text-xs font-semibold transition-colors ${
                  duaFilter === f.id
                    ? 'bg-gradient-to-r from-emerald-600 to-cyan-600 text-white'
                    : 'border border-[#D5E4F4] bg-white text-[#2F4C6A] hover:border-cyan-400 dark:border-[#1E3A60] dark:bg-[#0D1F38] dark:text-[#BDD4EC]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {filteredDuas.map((dua) => (
              <article key={dua.id} className="qs-surface p-6">
                <p className="text-xs font-semibold text-violet-700 dark:text-violet-300">
                  {dua.categoryLabelBn} · {dua.source}
                </p>
                <h3 className="mt-1.5 text-base font-bold text-[#0C213A] dark:text-white">
                  {dua.titleBn}
                </h3>
                <p className="font-arabic mt-4 text-right text-2xl text-[#0A5C48] dark:text-cyan-100">
                  {dua.arabic}
                </p>
                <p className="mt-3 text-sm font-semibold text-[#0891B2] dark:text-cyan-300">
                  {dua.pronunciation}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#1B3755] dark:text-[#E1EEF9]">
                  {dua.meaningBn}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}

      {subTab === 'security' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="qs-surface space-y-4 p-6">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-base font-bold text-[#0C213A] dark:text-white">
                {vault.pinHash ? (
                  <Lock className="h-5 w-5 text-emerald-600 dark:text-cyan-300" />
                ) : (
                  <Unlock className="h-5 w-5 text-[#64819E]" />
                )}
                <span>অ্যাপ লক (PIN ও ফিঙ্গারপ্রিন্ট)</span>
              </div>
              {vault.pinHash && (
                <button
                  type="button"
                  onClick={onLockNow}
                  className="qs-btn-sapphire min-h-[38px] px-3.5 py-1.5 text-xs"
                >
                  এখনই লক করুন
                </button>
              )}
            </div>

            <p className="text-xs leading-relaxed text-[#526D89] dark:text-[#9AB5D2]">
              অ্যাপ লক চালু থাকলে আপনার ডায়েরি ও স্ট্রিক অন্য কেউ দেখতে পারবে না। পিনটি SHA-256
              হ্যাশ করে শুধু আপনার ফোনেই রাখা হয়।
            </p>

            <form onSubmit={handleSavePin} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#294563] dark:text-[#CBE0F5]">
                    নতুন ৪ সংখ্যার পিন
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="qs-input text-center tracking-[0.4em]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#294563] dark:text-[#CBE0F5]">
                    পিন নিশ্চিত করুন
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={4}
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                    placeholder="••••"
                    className="qs-input text-center tracking-[0.4em]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <button type="submit" className="qs-btn-primary min-h-[44px] flex-1">
                  {vault.pinHash ? 'পিন পরিবর্তন করুন' : 'পিন লক চালু করুন'}
                </button>
                {vault.pinHash && (
                  <button
                    type="button"
                    onClick={handleDisableLock}
                    className="qs-btn-ghost min-h-[44px]"
                  >
                    লক বন্ধ করুন
                  </button>
                )}
              </div>
            </form>

            <div className="border-t border-[#E3EDF7] pt-4 dark:border-[#1B3559]">
              <button
                type="button"
                onClick={handleToggleBiometric}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-between rounded-2xl border border-[#D5E4F4] bg-[#F5FAFF] px-4 py-3 text-left text-sm font-semibold text-[#0C213A] transition-colors hover:border-cyan-400 dark:border-[#1E3A60] dark:bg-[#09182D] dark:text-white"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Fingerprint className="h-5 w-5 text-[#0891B2] dark:text-cyan-300" />
                  ফিঙ্গারপ্রিন্ট / বায়োমেট্রিক আনলক
                </span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300">
                  {vault.biometricEnabled ? 'চালু আছে' : 'বন্ধ'}
                </span>
              </button>
            </div>

            {pinMsg && (
              <p className="text-xs font-semibold text-emerald-700 dark:text-cyan-300">{pinMsg}</p>
            )}
          </section>

          <section className="qs-surface flex flex-col justify-between space-y-4 p-6">
            <div>
              <div className="flex items-center gap-2 text-base font-bold text-[#0C213A] dark:text-white">
                <Shield className="h-5 w-5 text-[#0B5ED7] dark:text-cyan-300" />
                <span>অ্যাপ পরিচিতি ও ওপেন সোর্স Flutter কোড</span>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm">
                <div className="flex justify-between gap-4 border-b border-[#E3EDF7] pb-2 dark:border-[#1B3559]">
                  <dt className="text-[#54708C] dark:text-[#9AB5D2]">অ্যাপের নাম ও ভার্সন</dt>
                  <dd className="font-bold text-[#0C213A] dark:text-white">
                    {QALBE_META.fullVersionLabel}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#E3EDF7] pb-2 dark:border-[#1B3559]">
                  <dt className="text-[#54708C] dark:text-[#9AB5D2]">Package Name</dt>
                  <dd className="font-display text-xs font-bold text-[#0B5ED7] dark:text-cyan-300">
                    {QALBE_META.packageId}
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#E3EDF7] pb-2 dark:border-[#1B3559]">
                  <dt className="text-[#54708C] dark:text-[#9AB5D2]">গিটহাব রিপোজিটরি</dt>
                  <dd className="font-display text-xs font-bold text-[#0C213A] dark:text-white">
                    NayaGramPlatform/QalbeSalim
                  </dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[#E3EDF7] pb-2 dark:border-[#1B3559]">
                  <dt className="text-[#54708C] dark:text-[#9AB5D2]">লাইসেন্স</dt>
                  <dd className="font-semibold text-[#0C213A] dark:text-white">
                    GPL-3.0 (চিরকাল ফ্রি ও ওপেন সোর্স)
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-[#54708C] dark:text-[#9AB5D2]">ডাটা প্রাইভেসি</dt>
                  <dd className="font-bold text-emerald-700 dark:text-emerald-300">
                    ১০০% অফলাইন · কোনো সার্ভার বা বিজ্ঞাপন নেই
                  </dd>
                </div>
              </dl>

              <div className="mt-5 border-t border-[#E3EDF7] pt-4 dark:border-[#1B3559]">
                <p className="text-xs font-bold text-[#0C213A] dark:text-white">
                  অফলাইন লোকাল ব্যাকআপ (JSON)
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      exportOfflineBackup(vault, diaryEntries);
                      triggerHaptic(25);
                      setBackupMsg('অফলাইন JSON ব্যাকআপ ডাউনলোড হয়েছে।');
                    }}
                    className="qs-btn-ghost min-h-[42px] text-xs"
                  >
                    <Download className="h-4 w-4 text-emerald-600 dark:text-cyan-300" />
                    ব্যাকআপ ডাউনলোড
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="qs-btn-ghost min-h-[42px] text-xs"
                  >
                    <Upload className="h-4 w-4 text-[#0B5ED7] dark:text-cyan-300" />
                    ব্যাকআপ রিস্টোর
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="application/json,.json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>
                {backupMsg && (
                  <p className="mt-2 text-xs font-semibold text-emerald-700 dark:text-cyan-300">
                    {backupMsg}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={onOpenFlutterCode}
              className="qs-btn-sapphire min-h-[48px] w-full"
            >
              <Code2 className="h-4 w-4" />
              Java + JS + Python + Flutter সোর্স কোড দেখুন
            </button>
          </section>
        </div>
      )}
    </div>
  );
};
