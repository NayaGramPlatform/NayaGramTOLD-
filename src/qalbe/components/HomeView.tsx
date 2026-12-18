import React, { useEffect, useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  CloudSun,
  Compass,
  Copy,
  Flame,
  Gamepad2,
  HeartHandshake,
  Moon,
  MoonStar,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { CORE_AYAT, QURAN_AYATS, QURAN_MIRACLES } from '../data/quranLibrary';
import { computeHijriDateBn } from '../engine/qalbeJsEngine';
import { playClickSound } from '../engine/soundEngine';
import {
  emptyNamazLog,
  getTodayKey,
  NamazKey,
  QalbeVaultState,
  toBnDigits,
  triggerHaptic,
} from '../storage/localVault';

const NAMAZ_ITEMS: {
  key: NamazKey;
  labelBn: string;
  labelEn: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'fajr', labelBn: 'ফজর', labelEn: 'Fajr', icon: Sunrise },
  { key: 'dhuhr', labelBn: 'যোহর', labelEn: 'Dhuhr', icon: Sun },
  { key: 'asr', labelBn: 'আসর', labelEn: 'Asr', icon: CloudSun },
  { key: 'maghrib', labelBn: 'মাগরিব', labelEn: 'Maghrib', icon: Sunset },
  { key: 'isha', labelBn: 'এশা', labelEn: 'Isha', icon: Moon },
];

function computeNextPrayer(now: Date, times: Record<NamazKey, string>) {
  for (const item of NAMAZ_ITEMS) {
    const [hh, mm] = (times[item.key] || '05:00').split(':').map(Number);
    const target = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 0, mm || 0, 0);
    if (target.getTime() > now.getTime()) {
      return {
        labelBn: item.labelBn,
        timeStr: times[item.key],
        diffSec: Math.floor((target.getTime() - now.getTime()) / 1000),
      };
    }
  }
  const [fH, fM] = (times.fajr || '04:45').split(':').map(Number);
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, fH || 4, fM || 45, 0);
  return {
    labelBn: 'ফজর',
    timeStr: times.fajr,
    diffSec: Math.floor((tomorrow.getTime() - now.getTime()) / 1000),
  };
}

interface HomeViewProps {
  vault: QalbeVaultState;
  onOpenTaqwaShield: () => void;
  onOpenQibla: () => void;
  onToggleNamaz: (key: NamazKey) => void;
  onNightlyCheckIn: (status: 'won' | 'trying') => void;
  onResetStreak: () => void;
  onNavigateTab: (tab: 'home' | 'library' | 'family' | 'namaz' | 'diary' | 'qsworld') => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  vault,
  onOpenTaqwaShield,
  onOpenQibla,
  onToggleNamaz,
  onNightlyCheckIn,
  onResetStreak,
  onNavigateTab,
}) => {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [confirmReset, setConfirmReset] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const nowDate = new Date(nowMs);
  const nextPrayer = computeNextPrayer(nowDate, vault.reminders.times);
  const npH = Math.floor(nextPrayer.diffSec / 3600);
  const npM = Math.floor((nextPrayer.diffSec % 3600) / 60);
  const npS = nextPrayer.diffSec % 60;

  const elapsedSec = Math.max(0, Math.floor((nowMs - vault.streakStartMs) / 1000));
  const days = Math.floor(elapsedSec / 86400);
  const hours = Math.floor((elapsedSec % 86400) / 3600);
  const minutes = Math.floor((elapsedSec % 3600) / 60);
  const seconds = elapsedSec % 60;

  const todayKey = getTodayKey();
  const todayNamaz = vault.namazByDate[todayKey] || emptyNamazLog();
  const completedNamazCount = NAMAZ_ITEMS.filter((n) => todayNamaz[n.key]).length;
  const todayCheckIn = vault.nightlyCheckIns[todayKey];

  const dayOfYear = Math.floor(nowMs / 86400000);
  const dailyMiracle = QURAN_MIRACLES[dayOfYear % QURAN_MIRACLES.length];
  const dailyAyat = QURAN_AYATS[dayOfYear % QURAN_AYATS.length];

  const currentBadge =
    days >= 30
      ? '১ মাসের বিজয়ী'
      : days >= 23
      ? '২৩ দিনের দৃঢ় পথিক'
      : days >= 7
      ? '১ সপ্তাহের যোদ্ধা'
      : days >= 1
      ? 'প্রথম বিজয়ের পথে'
      : 'নতুন পবিত্র সূচনা';

  const nextMilestone = days < 1 ? 1 : days < 7 ? 7 : days < 23 ? 23 : 30;
  const milestonePct = Math.min(100, Math.round((days / nextMilestone) * 100));

  const handleCopy = (id: string, text: string) => {
    triggerHaptic(20);
    playClickSound('click');
    try {
      void navigator.clipboard.writeText(text);
    } catch {
      // Clipboard unavailable
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  return (
    <div className="space-y-6">
      {/* Live Next Prayer Countdown Strip */}
      <section className="qs-prayer-banner flex flex-wrap items-center justify-between gap-4 rounded-2xl px-5 py-3.5 text-white">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-cyan-200">
            <MoonStar className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">
              পরবর্তী ওয়াক্ত: {nextPrayer.labelBn} ({toBnDigits(nextPrayer.timeStr)})
            </p>
            <p className="text-xs text-sky-100/85">
              {computeHijriDateBn(nowDate)} · ১০০% অফলাইন
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-white/15 px-3.5 py-1.5 font-display text-sm font-extrabold tracking-wide tabular-nums text-white backdrop-blur-sm">
            {toBnDigits(String(npH).padStart(2, '0'))}:{toBnDigits(String(npM).padStart(2, '0'))}:
            {toBnDigits(String(npS).padStart(2, '0'))}
          </div>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(25);
              onOpenQibla();
            }}
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-white px-3.5 py-1.5 text-xs font-bold text-[#072352] shadow-md transition-transform hover:bg-sky-50 active:scale-95"
          >
            <Compass className="h-4 w-4 text-emerald-600" />
            কিবলা কম্পাস
          </button>
        </div>
      </section>

      {/* Top Row: Flagship Islamic Hero Card (Sapphire -> Cyan-Teal -> Emerald) + Live Streak Card */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-stretch">
        <div className="qs-hero-gradient relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl shadow-blue-950/25 sm:p-8 lg:col-span-7">
          {/* Authentic Islamic 8-Point Rub el Hizb Star + Mihrab Arch */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 360"
            className="pointer-events-none absolute -right-10 -top-10 h-72 w-72 text-cyan-200/12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="92" y="92" width="176" height="176" />
            <rect x="92" y="92" width="176" height="176" transform="rotate(45 180 180)" />
            <circle cx="180" cy="180" r="132" />
            <path d="M88 350V182c0-66 44-112 92-146 48 34 92 80 92 146v168" />
          </svg>

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:h-full">
            <div>
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white shadow-lg shadow-blue-950/35 ring-2 ring-cyan-300/60">
                  <img
                    src="/pwa-512x512.png"
                    alt="Qalbe Salim"
                    className="h-full w-full rounded-full object-cover"
                  />
                </div>
                <div>
                  <p className="text-xs font-bold tracking-wide text-cyan-200">{CORE_AYAT.surah}</p>
                  <p className="text-base font-bold text-white">প্রশান্ত হৃদয়ের সঙ্গী</p>
                </div>
              </div>

              <p className="font-arabic mt-5 text-right text-3xl leading-[2.1] text-white drop-shadow-sm sm:text-4xl">
                {CORE_AYAT.arabic}
              </p>
              <p className="mt-2.5 text-sm font-bold text-cyan-200">
                “{CORE_AYAT.pronunciation}”
              </p>
              <p className="mt-1.5 max-w-2xl text-base leading-relaxed text-sky-50/95">
                {CORE_AYAT.meaningBn}
              </p>
            </div>

            {/* Dominant Primary Focal Button — Tactile Modern White-Emerald Taqwa Shield */}
            <div className="border-t border-white/15 pt-5">
              <button
                type="button"
                onClick={onOpenTaqwaShield}
                className="group flex min-h-[78px] w-full cursor-pointer items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4 text-left text-[#06204A] shadow-2xl shadow-blue-950/35 transition-all duration-150 hover:bg-[#F4FAFF] active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-blue-600 text-white shadow-lg shadow-teal-600/35">
                    <ShieldCheck className="h-7 w-7" />
                  </div>
                  <div>
                    <span className="block text-xl font-extrabold leading-tight text-[#06204A] sm:text-2xl">
                      তাকওয়া ঢাল - চাপুন
                    </span>
                    <span className="mt-0.5 block text-xs font-semibold text-[#355678] sm:text-sm">
                      তাড়না এলে সাথে সাথে চাপুন · ১০ মিনিটের শ্বাস-প্রশ্বাস, আয়াত ও কবর স্মরণ
                    </span>
                  </div>
                </div>
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E6F3FF] text-[#1D4ED8] transition-transform group-hover:translate-x-0.5">
                  <ChevronRight className="h-5 w-5" />
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Live Per-Second Purity Streak Card */}
        <div className="qs-surface flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8] dark:text-cyan-300">
                <Flame className="h-4 w-4 text-emerald-500" />
                <span>পবিত্র দিনের স্ট্রিক কাউন্টার</span>
              </div>
              <span className="rounded-xl bg-violet-100 px-2.5 py-1 text-xs font-bold text-violet-700 dark:bg-violet-950/60 dark:text-violet-300">
                {currentBadge}
              </span>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2.5 text-center">
              {[
                { val: days, label: 'দিন', accent: 'text-emerald-600 dark:text-emerald-300' },
                { val: hours, label: 'ঘণ্টা', accent: 'text-cyan-600 dark:text-cyan-300' },
                { val: minutes, label: 'মিনিট', accent: 'text-blue-600 dark:text-sky-300' },
                { val: seconds, label: 'সেকেন্ড', accent: 'text-violet-600 dark:text-violet-300' },
              ].map((unit) => (
                <div
                  key={unit.label}
                  className="rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] px-2 py-3.5 dark:border-[#1E3C69] dark:bg-[#08172E]"
                >
                  <div className={`font-display tabular-nums text-2xl font-extrabold sm:text-3xl ${unit.accent}`}>
                    {toBnDigits(String(unit.val).padStart(2, '0'))}
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-[#4D6988] dark:text-[#96B4D4]">
                    {unit.label}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#476586] dark:text-[#9BB6D3]">
                <span>পরবর্তী লক্ষ্য: {toBnDigits(nextMilestone)} দিন</span>
                <span className="tabular-nums">
                  সর্বোচ্চ: {toBnDigits(Math.max(days, vault.bestStreakDays))} দিন · বিজয়:{' '}
                  {toBnDigits(vault.taqwaVictories)}
                </span>
              </div>
              <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#DCEBF9] dark:bg-[#132B4D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-violet-500 transition-all duration-300"
                  style={{ width: `${Math.max(5, milestonePct)}%` }}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#476586] dark:text-[#9BB6D3]">
                <span className={days >= 7 ? 'font-bold text-emerald-600 dark:text-emerald-300' : ''}>
                  <Award className="mr-1 inline h-3.5 w-3.5" />৭ দিন: ১ সপ্তাহের যোদ্ধা
                </span>
                <span aria-hidden="true">·</span>
                <span className={days >= 30 ? 'font-bold text-violet-600 dark:text-violet-300' : ''}>
                  ৩০ দিন: ১ মাসের বিজয়ী
                </span>
              </div>
            </div>
          </div>

          <div className="mt-5 border-t border-[#DCE9F7] pt-4 dark:border-[#1D3B68]">
            <p className="text-sm font-extrabold text-[#081D38] dark:text-white">
              আজকে আপনি কি জিতেছেন?
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic([40, 30, 60]);
                  onNightlyCheckIn('won');
                }}
                className={`min-h-[46px] cursor-pointer rounded-2xl px-3 py-2.5 text-sm font-bold transition-all ${
                  todayCheckIn?.status === 'won'
                    ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow-md shadow-emerald-600/30'
                    : 'border border-[#CBE0F5] bg-[#F3F8FF] text-[#113054] hover:border-emerald-400 dark:border-[#23436D] dark:bg-[#0A1A30] dark:text-[#D5E6FA]'
                }`}
              >
                হ্যাঁ, আলহামদুলিল্লাহ
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(30);
                  onNightlyCheckIn('trying');
                }}
                className={`min-h-[46px] cursor-pointer rounded-2xl px-3 py-2.5 text-sm font-bold transition-all ${
                  todayCheckIn?.status === 'trying'
                    ? 'bg-gradient-to-r from-violet-600 to-blue-600 text-white shadow-md shadow-violet-600/30'
                    : 'border border-[#CBE0F5] bg-[#F3F8FF] text-[#113054] hover:border-violet-400 dark:border-[#23436D] dark:bg-[#0A1A30] dark:text-[#D5E6FA]'
                }`}
              >
                চেষ্টা করছি
              </button>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-xs text-[#54718F] dark:text-[#8FB0D2]">
              <span>সব ডাটা শুধু আপনার ফোনে, কেউ জানবে না</span>
              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex cursor-pointer items-center gap-1 font-bold text-blue-600 hover:underline dark:text-cyan-300"
                >
                  <RotateCcw className="h-3 w-3" />
                  রিসেট
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onResetStreak();
                      setConfirmReset(false);
                    }}
                    className="cursor-pointer font-bold text-rose-600 underline dark:text-rose-400"
                  >
                    নিশ্চিত রিসেট
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="cursor-pointer text-[#597592] dark:text-[#9BB6D3]"
                  >
                    বাতিল
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Islamic App Quick-Feature Action Tiles */}
      <section className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => {
            triggerHaptic(22);
            onOpenQibla();
          }}
          className="qs-surface group flex min-h-[86px] cursor-pointer items-center gap-3.5 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-emerald-400/70 active:scale-[0.985]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-600 text-white shadow-lg shadow-emerald-600/25">
            <Compass className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-extrabold leading-snug text-[#081D38] dark:text-white">
              কিবলা কম্পাস
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-[#4D6988] dark:text-[#9AB5D2]">
              কাবা শরীফের সঠিক দিক
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(20);
            onNavigateTab('library');
          }}
          className="qs-surface group flex min-h-[86px] cursor-pointer items-center gap-3.5 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-blue-400/70 active:scale-[0.985]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-600/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-extrabold leading-snug text-[#081D38] dark:text-white">
              ৯৯ নাম ও আয়াত
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-[#4D6988] dark:text-[#9AB5D2]">
              আসমাউল হুসনা ও মুজিযা
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(20);
            onNavigateTab('namaz');
          }}
          className="qs-surface group flex min-h-[86px] cursor-pointer items-center gap-3.5 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-400/70 active:scale-[0.985]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-600 to-teal-600 text-white shadow-lg shadow-cyan-600/25">
            <MoonStar className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-extrabold leading-snug text-[#081D38] dark:text-white">
              তাসবিহ ও জিকির
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-[#4D6988] dark:text-[#9AB5D2]">
              সকাল-সন্ধ্যার আমল
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            triggerHaptic(20);
            onNavigateTab('family');
          }}
          className="qs-surface group flex min-h-[86px] cursor-pointer items-center gap-3.5 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-violet-400/70 active:scale-[0.985]"
        >
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-600 text-white shadow-lg shadow-violet-600/25">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <span className="block text-sm font-extrabold leading-snug text-[#081D38] dark:text-white">
              নাম, সন্তান ও দাম্পত্য
            </span>
            <span className="mt-0.5 block text-xs leading-snug text-[#4D6988] dark:text-[#9AB5D2]">
              কোরআন, হাদিস ও বিজ্ঞান
            </span>
          </div>
        </button>
      </section>

      {/* Modern 5-Waqt Prayer Strip */}
      <section className="qs-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-[#081D38] dark:text-white">
              আজকের ৫ ওয়াক্ত নামাজ
            </h2>
            <p className="text-xs font-medium text-[#4D6988] dark:text-[#9AB5D2]">
              আদায় হয়েছে: {toBnDigits(completedNamazCount)} / ৫ ওয়াক্ত · নামাজ গুনাহ থেকে রক্ষা করে
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('namaz')}
            className="cursor-pointer text-sm font-bold text-[#1D4ED8] hover:underline dark:text-cyan-300"
          >
            জিকির ও তাসবিহ খুলুন
          </button>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {NAMAZ_ITEMS.map((item) => {
            const done = todayNamaz[item.key];
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  triggerHaptic(35);
                  onToggleNamaz(item.key);
                }}
                className={`flex min-h-[78px] cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all active:scale-[0.98] ${
                  done
                    ? 'border-transparent bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-600 text-white shadow-lg shadow-cyan-600/25'
                    : 'border-[#D1E3F7] bg-[#F3F8FF] text-[#081D38] hover:border-cyan-400 dark:border-[#1E3C69] dark:bg-[#08172E] dark:text-white'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon
                    className={`h-4 w-4 ${
                      done ? 'text-cyan-100' : 'text-[#0891B2] dark:text-cyan-300'
                    }`}
                  />
                  <span
                    className={`flex h-6 w-6 items-center justify-center rounded-full border ${
                      done
                        ? 'border-white/70 bg-white text-emerald-700'
                        : 'border-[#B6D0EC] dark:border-[#2C4F7D]'
                    }`}
                  >
                    {done && <Check className="h-3.5 w-3.5 stroke-[3]" />}
                  </span>
                </div>
                <div className="mt-2">
                  <span className="block text-base font-extrabold">{item.labelBn}</span>
                  <span
                    className={`block text-[11px] font-medium tabular-nums ${
                      done ? 'text-cyan-100' : 'text-[#526F8D] dark:text-[#91AFCF]'
                    }`}
                  >
                    {done ? 'আদায় হয়েছে' : vault.reminders.times[item.key]}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Daily Quran Miracle + Daily Ayat Reflection */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <article className="qs-surface p-6">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
            <span>সকালের কোরআনের মুজিযা · {dailyMiracle.surahRef}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    'miracle',
                    `${dailyMiracle.titleBn}\n${dailyMiracle.arabic}\n${dailyMiracle.meaningBn}`
                  )
                }
                className="inline-flex cursor-pointer items-center gap-1 text-[#1D4ED8] hover:underline dark:text-sky-300"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedId === 'miracle' ? 'কপি হয়েছে' : 'কপি'}
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('library')}
                className="cursor-pointer text-[#1D4ED8] hover:underline dark:text-sky-300"
              >
                সব মুজিযা
              </button>
            </div>
          </div>
          <h3 className="mt-2 text-lg font-extrabold text-[#081D38] dark:text-white">
            {dailyMiracle.titleBn}
          </h3>
          <p className="font-arabic mt-3 text-right text-2xl text-[#047857] dark:text-cyan-100">
            {dailyMiracle.arabic}
          </p>
          <p className="mt-2 text-sm text-[#2C4B6B] dark:text-[#C0D6EC]">
            {dailyMiracle.meaningBn}
          </p>
          <p className="mt-3 border-t border-[#DCE9F7] pt-3 text-sm leading-relaxed text-[#203D5A] dark:border-[#1D3B68] dark:text-[#D5E6FA]">
            {dailyMiracle.reflectionBn}
          </p>
        </article>

        <article className="qs-surface p-6">
          <div className="flex items-center justify-between gap-2 text-xs font-bold text-violet-700 dark:text-violet-300">
            <span>আজকের তাদাব্বুর আয়াত · {dailyAyat.surah}</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() =>
                  handleCopy('ayat', `${dailyAyat.arabic}\n${dailyAyat.meaningBn} (${dailyAyat.surah})`)
                }
                className="inline-flex cursor-pointer items-center gap-1 text-[#1D4ED8] hover:underline dark:text-cyan-300"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedId === 'ayat' ? 'কপি হয়েছে' : 'কপি'}
              </button>
              <button
                type="button"
                onClick={() => onNavigateTab('library')}
                className="inline-flex cursor-pointer items-center gap-1 text-[#1D4ED8] hover:underline dark:text-cyan-300"
              >
                <BookOpen className="h-3.5 w-3.5" />
                ৪১ আয়াত ও ৯৯ নাম
              </button>
            </div>
          </div>
          <p className="font-arabic mt-3 text-right text-2xl text-[#047857] dark:text-cyan-100">
            {dailyAyat.arabic}
          </p>
          <p className="mt-2 text-sm font-bold text-[#0891B2] dark:text-cyan-300">
            {dailyAyat.pronunciation}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#0C2645] dark:text-[#E5F1FC]">
            {dailyAyat.meaningBn}
          </p>
          <p className="mt-3 border-t border-[#DCE9F7] pt-3 text-sm leading-relaxed text-[#43607E] dark:border-[#1D3B68] dark:text-[#B5CEE8]">
            {dailyAyat.lessonBn}
          </p>
        </article>
      </section>

      {/* Integrated QS ASTRAVA Gaming Division Banner */}
      <section className="qs-surface flex flex-col justify-between gap-4 p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1D4ED8] via-[#0891B2] to-[#6D28D9] text-white shadow-lg shadow-cyan-600/25">
            <Gamepad2 className="h-6 w-6" />
          </div>
          <div>
            <div className="text-xs font-bold text-[#0891B2] dark:text-cyan-300">
              QS ASTRAVA · BEYOND THE LIMITS
            </div>
            <h3 className="mt-0.5 text-lg font-extrabold text-[#081D38] dark:text-white">
              ASTRAVA: THE LOST KINGDOM · ৩ডি গেমিং ইউনিভার্স
            </h3>
            <p className="mt-1 text-sm text-[#43607E] dark:text-[#A9C2DD]">
              ভাসমান আকাশ-দ্বীপ, অরণ্য, নদী ও ৫টি মূল ৩ডি চরিত্র (নাবিল সহ) নিয়ে নেক্সট-জেন ৩ডি অ্যাডভেঞ্চার — ক্বালবে সালীমের সাথেই সংযুক্ত।
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic(20);
            onNavigateTab('qsworld');
          }}
          className="qs-btn-sapphire shrink-0"
        >
          <Gamepad2 className="h-4 w-4" />
          QS ASTRAVA খুলুন
        </button>
      </section>
    </div>
  );
};
