import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Copy,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Wind,
  X,
} from 'lucide-react';
import { QURAN_AYATS } from '../data/quranLibrary';
import { GRAVE_REMINDERS, SAHIH_HADITHS } from '../data/hadithDuaLibrary';
import { toBnDigits, triggerHaptic } from '../storage/localVault';

const TOTAL_SECONDS = 10 * 60;

const SUNNAH_STEPS = [
  'অজু করুন অথবা চোখে-মুখে ঠান্ডা পানি দিন',
  'অবস্থান বদলান — বসা থাকলে উঠে দাঁড়ান',
  'পড়ুন: আউজুবিল্লাহি মিনাশ শাইতানির রাজীম',
];

interface TaqwaShieldModalProps {
  open: boolean;
  onClose: () => void;
  onVictory: () => void;
  totalVictories: number;
}

export const TaqwaShieldModal: React.FC<TaqwaShieldModalProps> = ({
  open,
  onClose,
  onVictory,
  totalVictories,
}) => {
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [running, setRunning] = useState(true);
  const [completed, setCompleted] = useState(false);
  const [seed, setSeed] = useState(0);
  const [breathTick, setBreathTick] = useState(0);
  const [sunnahDone, setSunnahDone] = useState<boolean[]>([false, false, false]);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    triggerHaptic([85, 45, 120, 45, 95]);
    setSecondsLeft(TOTAL_SECONDS);
    setRunning(true);
    setCompleted(false);
    setBreathTick(0);
    setSunnahDone([false, false, false]);
    setSeed(Math.floor(Math.random() * 1000));
  }, [open]);

  useEffect(() => {
    if (!open || !running || completed) return;
    const id = window.setInterval(() => {
      setBreathTick((b) => (b + 1) % 14);
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          setCompleted(true);
          triggerHaptic([100, 60, 100, 60, 180]);
          onVictory();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, running, completed, onVictory]);

  const taqwaAyats = useMemo(
    () =>
      QURAN_AYATS.filter(
        (a) => a.category === 'taqwa' || a.category === 'heart' || a.category === 'hereafter'
      ),
    []
  );

  const currentAyat = taqwaAyats[seed % taqwaAyats.length];
  const currentHadith = SAHIH_HADITHS[seed % SAHIH_HADITHS.length];
  const currentGrave = GRAVE_REMINDERS[seed % GRAVE_REMINDERS.length];

  if (!open) return null;

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formattedTime = `${toBnDigits(String(mins).padStart(2, '0'))}:${toBnDigits(
    String(secs).padStart(2, '0')
  )}`;
  const progress = 1 - secondsLeft / TOTAL_SECONDS;
  const radius = 78;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  const breathPhase =
    breathTick < 4
      ? 'ধীরে শ্বাস নিন (৪ সে.)'
      : breathTick < 8
      ? 'ধরে রাখুন ও ইস্তিগফার (৪ সে.)'
      : 'ধীরে শ্বাস ছাড়ুন · শান্ত হোন (৬ সে.)';

  const handleShuffle = () => {
    triggerHaptic(30);
    setSeed((prev) => prev + 1);
  };

  const handleCompleteEarly = () => {
    triggerHaptic([90, 50, 140]);
    setRunning(false);
    setSecondsLeft(0);
    setCompleted(true);
    onVictory();
  };

  const handleReset = () => {
    triggerHaptic(35);
    setSecondsLeft(TOTAL_SECONDS);
    setRunning(true);
    setCompleted(false);
    setBreathTick(0);
  };

  const handleCopyAyat = () => {
    triggerHaptic(20);
    try {
      void navigator.clipboard.writeText(
        `${currentAyat.arabic}\n${currentAyat.meaningBn} (${currentAyat.surah})`
      );
    } catch {
      // Clipboard unavailable
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-gradient-to-b from-[#05132B] via-[#09234A] to-[#063D49] text-white"
      role="dialog"
      aria-modal="true"
      aria-label="তাকওয়া ঢাল"
    >
      <div className="mx-auto flex min-h-screen max-w-5xl flex-col px-4 py-5 sm:px-8 sm:py-8">
        <div className="flex items-center justify-between gap-4 border-b border-white/15 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500 to-cyan-500 text-white shadow-lg shadow-cyan-500/30">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white">তাকওয়া ঢাল</h2>
              <p className="text-xs text-sky-200/85">
                মোট বিজয়: {toBnDigits(totalVictories)} বার · ১০০% অফলাইন নিরাপদ আশ্রয়
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-sky-100 transition-colors hover:bg-white/20"
            aria-label="বন্ধ করুন"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {completed ? (
          <div className="my-auto py-10 text-center">
            <div className="mx-auto flex h-22 w-22 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-cyan-400 text-[#051F35] shadow-2xl shadow-emerald-500/35">
              <CheckCircle2 className="h-12 w-12" />
            </div>
            <h3 className="text-balance mx-auto mt-6 max-w-2xl text-2xl font-extrabold leading-snug text-white sm:text-3xl">
              আলহামদুলিল্লাহ! আজকের একটা ‘না’ হতে পারে আপনার জীবনের সবচেয়ে বড় জয়!
            </h3>
            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-sky-100/90">
              আপনি প্রবৃত্তির তাড়না পেরিয়ে টিকে থেকেছেন। দুই রাকাত শুকরানা নফল নামাজ পড়ুন অথবা
              শান্তভাবে ঠান্ডা পানি পান করুন।
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button type="button" onClick={onClose} className="qs-btn-primary min-h-[48px] px-7">
                হোম স্ক্রিনে ফিরুন
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/20"
              >
                <RotateCcw className="h-4 w-4" />
                আবার ১০ মিনিট শুরু করুন
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="flex flex-col gap-4 lg:col-span-5">
              {/* Timer + Breathing Wave */}
              <div className="flex flex-col items-center justify-between rounded-3xl border border-white/18 bg-white/8 p-6 text-center backdrop-blur-md">
                <div>
                  <p className="text-xs font-bold text-cyan-300">১০ মিনিটের আত্মসংযম টাইমার</p>
                  <p className="text-balance mt-2 text-base font-bold leading-relaxed text-white">
                    ১০ মিনিট টিকে থাকুন, ইচ্ছাটা চলে যাবে ইনশাআল্লাহ
                  </p>
                </div>

                <div className="relative my-5 flex items-center justify-center">
                  {running && (
                    <div className="qs-breathe-ring pointer-events-none absolute h-48 w-48 rounded-full bg-cyan-400/15 blur-xl" />
                  )}
                  <svg className="relative h-48 w-48 -rotate-90" viewBox="0 0 180 180">
                    <defs>
                      <linearGradient id="taqwaRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#34D399" />
                        <stop offset="55%" stopColor="#22D3EE" />
                        <stop offset="100%" stopColor="#818CF8" />
                      </linearGradient>
                    </defs>
                    <circle
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke="rgba(255, 255, 255, 0.14)"
                      strokeWidth="10"
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r={radius}
                      fill="none"
                      stroke="url(#taqwaRingGrad)"
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      style={{ transition: 'stroke-dashoffset 600ms linear' }}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-4">
                    <span className="font-display tabular-nums text-4xl font-extrabold tracking-tight text-white">
                      {formattedTime}
                    </span>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-200">
                      <Wind className="h-3.5 w-3.5 shrink-0" />
                      {running ? breathPhase : 'বিরতিতে আছে'}
                    </span>
                  </div>
                </div>

                <div className="flex w-full flex-col gap-2.5">
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic(25);
                        setRunning((r) => !r);
                      }}
                      className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/25"
                    >
                      {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                      {running ? 'বিরতি' : 'চালু করুন'}
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-white/22 px-4 py-2.5 text-sm font-bold text-sky-100 transition-colors hover:bg-white/12"
                    >
                      <RotateCcw className="h-4 w-4" />
                      রিসেট
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleCompleteEarly}
                    className="qs-btn-primary min-h-[48px] w-full"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    তাড়না কেটে গেছে — আমি জিতেছি
                  </button>
                </div>
              </div>

              {/* 3 Instant Sunnah Steps */}
              <div className="rounded-3xl border border-cyan-400/30 bg-[#0B334E]/60 p-5 backdrop-blur-md">
                <p className="text-xs font-extrabold text-cyan-300">তাৎক্ষণিক ৩টি সুন্নাহ পদক্ষেপ</p>
                <div className="mt-3 space-y-2.5">
                  {SUNNAH_STEPS.map((step, i) => {
                    const checked = sunnahDone[i];
                    return (
                      <button
                        key={step}
                        type="button"
                        onClick={() => {
                          triggerHaptic(20);
                          setSunnahDone((prev) => prev.map((v, idx) => (idx === i ? !v : v)));
                        }}
                        className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-white/6 px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-white/12"
                      >
                        {checked ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
                        ) : (
                          <Circle className="h-5 w-5 shrink-0 text-sky-300/70" />
                        )}
                        <span className={checked ? 'text-emerald-200 line-through' : 'text-white'}>
                          {step}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="rounded-3xl border border-white/18 bg-white/8 p-5 backdrop-blur-md">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-cyan-300">
                    কোরআনের আয়াত · {currentAyat.surah}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyAyat}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
                    >
                      <Copy className="h-3.5 w-3.5" />
                      {copied ? 'কপি হয়েছে' : 'কপি'}
                    </button>
                    <button
                      type="button"
                      onClick={handleShuffle}
                      className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white transition-colors hover:bg-white/20"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      পরবর্তী
                    </button>
                  </div>
                </div>
                <p className="font-arabic mt-4 text-right text-2xl leading-[2.2] text-white sm:text-[26px]">
                  {currentAyat.arabic}
                </p>
                <p className="mt-3 text-sm font-semibold text-emerald-300">
                  {currentAyat.pronunciation}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-sky-50">{currentAyat.meaningBn}</p>
              </div>

              <div className="rounded-3xl border border-white/18 bg-white/8 p-5 backdrop-blur-md">
                <p className="text-xs font-bold text-sky-300">
                  সহিহ হাদিস · {currentHadith.source}
                </p>
                <h4 className="mt-1.5 text-base font-extrabold text-white">{currentHadith.titleBn}</h4>
                <p className="mt-2 text-sm leading-relaxed text-sky-100/90">
                  {currentHadith.textBn}
                </p>
              </div>

              <div className="rounded-3xl border border-violet-400/35 bg-violet-950/50 p-5 backdrop-blur-md">
                <p className="text-xs font-bold text-violet-300">কবরের কথা স্মরণ</p>
                <h4 className="mt-1 text-base font-extrabold text-white">{currentGrave.titleBn}</h4>
                <p className="mt-2 text-sm leading-relaxed text-violet-100/90">
                  {currentGrave.bodyBn}
                </p>
                <p className="mt-2.5 text-sm font-bold text-cyan-200">
                  {currentGrave.closingBn}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
