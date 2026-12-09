import React, { useMemo, useState } from 'react';
import { Bell, BellOff, Check, Compass, RotateCcw, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { MASNOON_ZIKRS } from '../data/hadithDuaLibrary';
import {
  computeAstronomicalPrayers,
  playSoftZikrChime,
  pulseHaptic,
} from '../engine/qalbeJsEngine';
import {
  emptyNamazLog,
  getTodayKey,
  NamazKey,
  QalbeVaultState,
  toBnDigits,
  triggerHaptic,
} from '../storage/localVault';

const NAMAZ_LIST: { key: NamazKey; nameBn: string }[] = [
  { key: 'fajr', nameBn: 'ফজর' },
  { key: 'dhuhr', nameBn: 'যোহর' },
  { key: 'asr', nameBn: 'আসর' },
  { key: 'maghrib', nameBn: 'মাগরিব' },
  { key: 'isha', nameBn: 'এশা' },
];

const TASBIH_PRESETS = [
  { titleBn: 'সুবহানাল্লাহ', arabic: 'سُبْحَانَ اللَّهِ', target: 33 },
  { titleBn: 'আলহামদুলিল্লাহ', arabic: 'الْحَمْدُ لِلَّهِ', target: 33 },
  { titleBn: 'আল্লাহু আকবার', arabic: 'اللَّهُ أَكْبَرُ', target: 34 },
  { titleBn: 'আস্তাগফিরুল্লাহ', arabic: 'أَسْتَغْفِرُ اللَّهَ', target: 100 },
  { titleBn: 'লা ইলাহা ইল্লাল্লাহ', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ', target: 100 },
];

interface NamazZikrViewProps {
  vault: QalbeVaultState;
  onToggleNamaz: (key: NamazKey) => void;
  onIncrementZikr: (zikrId: string, target: number) => void;
  onTasbihTap: () => void;
  onTasbihReset: () => void;
  onTasbihPresetChange: (idx: number) => void;
  onUpdateReminders: (enabled: boolean, times: Record<NamazKey, string>) => void;
  onOpenQibla: () => void;
}

export const NamazZikrView: React.FC<NamazZikrViewProps> = ({
  vault,
  onToggleNamaz,
  onIncrementZikr,
  onTasbihTap,
  onTasbihReset,
  onTasbihPresetChange,
  onUpdateReminders,
  onOpenQibla,
}) => {
  const [zikrFilter, setZikrFilter] = useState<'morning' | 'evening'>('morning');
  const [notifMsg, setNotifMsg] = useState('');
  const [soundOn, setSoundOn] = useState(true);

  const handleSyncAstroTimes = () => {
    const calc = computeAstronomicalPrayers(23.8103, 90.4125, 6, 'ঢাকা');
    onUpdateReminders(vault.reminders.enabled, {
      fajr: calc.fajr,
      dhuhr: calc.dhuhr,
      asr: calc.asr,
      maghrib: calc.maghrib,
      isha: calc.isha,
    });
    pulseHaptic('milestone');
    setNotifMsg(`আজকের (${calc.cityNameBn}) অফলাইন জ্যোতির্বৈজ্ঞানিক নামাজের সময় সেট করা হয়েছে।`);
  };

  const todayKey = getTodayKey();
  const todayNamaz = vault.namazByDate[todayKey] || emptyNamazLog();
  const todayDone = NAMAZ_LIST.filter((n) => todayNamaz[n.key]).length;
  const todayZikr = vault.zikrDoneByDate[todayKey] || {};

  const last7Days = useMemo(() => {
    const arr: { dateKey: string; labelBn: string; count: number }[] = [];
    const dayNames = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহ', 'শুক্র', 'শনি'];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = getTodayKey(d);
      const log = vault.namazByDate[key] || emptyNamazLog();
      const count = NAMAZ_LIST.filter((n) => log[n.key]).length;
      arr.push({
        dateKey: key,
        labelBn: i === 0 ? 'আজ' : dayNames[d.getDay()],
        count,
      });
    }
    return arr;
  }, [vault.namazByDate]);

  const activePreset = TASBIH_PRESETS[vault.tasbihPresetIndex % TASBIH_PRESETS.length];
  const tasbihPct = Math.min(100, Math.round((vault.tasbihCount / activePreset.target) * 100));

  const visibleZikrs = MASNOON_ZIKRS.filter(
    (z) => z.period === 'both' || z.period === zikrFilter
  );

  const handleToggleReminder = async () => {
    setNotifMsg('');
    if (!vault.reminders.enabled) {
      if (typeof Notification === 'undefined') {
        setNotifMsg('এই ব্রাউজারে নোটিফিকেশন সমর্থিত নয় — অ্যাপ খোলা অবস্থায় রিমাইন্ডার দেখাবে।');
        onUpdateReminders(true, vault.reminders.times);
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === 'granted') {
        onUpdateReminders(true, vault.reminders.times);
        setNotifMsg('নামাজের রিমাইন্ডার চালু হয়েছে ইনশাআল্লাহ।');
        try {
          new Notification('ক্বালবে সালীম', {
            body: '৫ ওয়াক্ত নামাজের রিমাইন্ডার সক্রিয় হয়েছে।',
            icon: '/pwa-192x192.png',
          });
        } catch {
          // Restricted in some mobile browsers
        }
      } else {
        setNotifMsg('নোটিফিকেশন অনুমতি দেওয়া হয়নি। ব্রাউজার সেটিংস থেকে অনুমতি দিন।');
      }
    } else {
      onUpdateReminders(false, vault.reminders.times);
      setNotifMsg('নামাজের রিমাইন্ডার বন্ধ করা হয়েছে।');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-[#081D38] dark:text-white">
            ৫ ওয়াক্ত নামাজ, জিকির ও তাসবিহ
          </h1>
          <p className="mt-1 text-sm text-[#476586] dark:text-[#9AB5D2]">
            নিয়মিত নামাজ ও সকাল-সন্ধ্যার মাসনুন জিকির হৃদয়কে প্রশান্ত ও সুরক্ষিত রাখে
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSyncAstroTimes}
            className="qs-btn-ghost min-h-[44px]"
          >
            <Sparkles className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" />
            অটো সময় (JS)
          </button>
          <button
            type="button"
            onClick={() => {
              triggerHaptic(25);
              onOpenQibla();
            }}
            className="qs-btn-primary min-h-[44px]"
          >
            <Compass className="h-4 w-4" />
            কিবলা কম্পাস খুলুন
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 5-Waqt Namaz Checklist + 7-Day Consistency + Reminders */}
        <section className="qs-surface p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#0C213A] dark:text-white">
                দৈনিক নামাজ ট্র্যাকার
              </h2>
              <p className="text-xs text-[#54708C] dark:text-[#9AB5D2]">
                আজকের অগ্রগতি: {toBnDigits(todayDone)} / ৫ ওয়াক্ত
              </p>
            </div>
            <button
              type="button"
              onClick={handleToggleReminder}
              className={`inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold transition-all ${
                vault.reminders.enabled
                  ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-sm'
                  : 'border border-[#D5E4F4] bg-[#F5F9FE] text-[#173558] hover:border-cyan-400 dark:border-[#1E3A60] dark:bg-[#09182D] dark:text-[#D5E6FA]'
              }`}
            >
              {vault.reminders.enabled ? (
                <Bell className="h-4 w-4 text-cyan-200" />
              ) : (
                <BellOff className="h-4 w-4" />
              )}
              {vault.reminders.enabled ? 'রিমাইন্ডার চালু' : 'রিমাইন্ডার চালু করুন'}
            </button>
          </div>

          {notifMsg && (
            <p className="mt-3 text-xs font-semibold text-emerald-700 dark:text-cyan-300">
              {notifMsg}
            </p>
          )}

          <div className="mt-4 divide-y divide-[#E3EDF7] dark:divide-[#1B3559]">
            {NAMAZ_LIST.map((item) => {
              const done = todayNamaz[item.key];
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1"
                >
                  <button
                    type="button"
                    onClick={() => {
                      triggerHaptic(35);
                      onToggleNamaz(item.key);
                    }}
                    className="flex min-h-[46px] flex-1 cursor-pointer items-center gap-3 text-left"
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border transition-all ${
                        done
                          ? 'border-transparent bg-gradient-to-br from-emerald-500 to-cyan-600 text-white'
                          : 'border-[#BDD3EA] bg-[#F5FAFF] dark:border-[#284B78] dark:bg-[#09182D]'
                      }`}
                    >
                      {done && <Check className="h-4 w-4 stroke-[3]" />}
                    </span>
                    <div>
                      <span
                        className={`block text-base font-bold ${
                          done
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-[#0C213A] dark:text-white'
                        }`}
                      >
                        {item.nameBn}
                      </span>
                      <span className="text-xs text-[#597592] dark:text-[#92B0CF]">
                        {done ? 'আলহামদুলিল্লাহ, আদায় হয়েছে' : 'আদায়ের পর টিক দিন'}
                      </span>
                    </div>
                  </button>

                  <input
                    type="time"
                    value={vault.reminders.times[item.key]}
                    aria-label={`${item.nameBn} রিমাইন্ডার সময়`}
                    onChange={(e) =>
                      onUpdateReminders(vault.reminders.enabled, {
                        ...vault.reminders.times,
                        [item.key]: e.target.value,
                      })
                    }
                    className="rounded-xl border border-[#D5E4F4] bg-[#F5FAFF] px-3 py-1.5 text-xs font-semibold tabular-nums text-[#0C213A] dark:border-[#1E3A60] dark:bg-[#09182D] dark:text-[#E5F1FC]"
                  />
                </div>
              );
            })}
          </div>

          <div className="mt-5 border-t border-[#E3EDF7] pt-4 dark:border-[#1B3559]">
            <p className="text-xs font-bold text-[#4D6885] dark:text-[#9AB5D2]">
              গত ৭ দিনের নামাজের ধারাবাহিকতা
            </p>
            <div className="mt-3 grid grid-cols-7 gap-2 text-center">
              {last7Days.map((day) => (
                <div key={day.dateKey} className="flex flex-col items-center gap-1.5">
                  <div className="flex h-14 w-full items-end justify-center rounded-xl bg-[#F2F7FC] p-1 dark:bg-[#09182D]">
                    <div
                      className="w-full rounded-lg bg-gradient-to-t from-blue-600 via-cyan-500 to-emerald-400 transition-all"
                      style={{ height: `${Math.max(12, (day.count / 5) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-[#3B5773] dark:text-[#B4CCE6]">
                    {day.labelBn}
                  </span>
                  <span className="tabular-nums text-[10px] text-[#637F9B] dark:text-[#8CA9C7]">
                    {toBnDigits(day.count)}/৫
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Digital Tasbih Counter */}
        <section className="qs-surface flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-bold text-[#0C213A] dark:text-white">
                ডিজিটাল তাসবিহ কাউন্টার
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSoundOn((s) => !s)}
                  className="qs-btn-ghost min-h-[36px] px-2.5 py-1 text-xs"
                  aria-label={soundOn ? 'শব্দ বন্ধ করুন' : 'শব্দ চালু করুন'}
                  title={soundOn ? 'তাসবিহ শব্দ চালু' : 'তাসবিহ শব্দ বন্ধ'}
                >
                  {soundOn ? (
                    <Volume2 className="h-3.5 w-3.5 text-emerald-600 dark:text-cyan-300" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-[#64819E]" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(30);
                    onTasbihReset();
                  }}
                  className="qs-btn-ghost min-h-[36px] px-3 py-1 text-xs"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  রিসেট
                </button>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {TASBIH_PRESETS.map((p, idx) => (
                <button
                  key={p.titleBn}
                  type="button"
                  onClick={() => {
                    triggerHaptic(20);
                    onTasbihPresetChange(idx);
                  }}
                  className={`min-h-[36px] cursor-pointer rounded-xl px-3 py-1 text-xs font-semibold transition-colors ${
                    idx === vault.tasbihPresetIndex % TASBIH_PRESETS.length
                      ? 'bg-[#0B5ED7] text-white'
                      : 'border border-[#D5E4F4] bg-[#F5FAFF] text-[#2F4C6A] hover:border-cyan-400 dark:border-[#1E3A60] dark:bg-[#09182D] dark:text-[#BDD4EC]'
                  }`}
                >
                  {p.titleBn}
                </button>
              ))}
            </div>

            <div className="mt-6 text-center">
              <p className="font-arabic text-3xl text-[#0A5C48] dark:text-cyan-100">
                {activePreset.arabic}
              </p>
              <p className="mt-1 text-sm font-semibold text-[#0B5ED7] dark:text-cyan-300">
                {activePreset.titleBn} · লক্ষ্য {toBnDigits(activePreset.target)} বার
              </p>
            </div>
          </div>

          <div className="my-6 flex flex-col items-center">
            <button
              type="button"
              onClick={() => {
                const nextCount = vault.tasbihCount + 1;
                const hitTarget = nextCount === activePreset.target;
                pulseHaptic(hitTarget ? 'milestone' : 'tap');
                if (soundOn) {
                  playSoftZikrChime(hitTarget);
                }
                onTasbihTap();
              }}
              className="flex h-44 w-44 cursor-pointer flex-col items-center justify-center rounded-full border-4 border-cyan-300 bg-gradient-to-br from-[#0B3A75] via-[#087A7B] to-[#0A8754] text-white shadow-2xl shadow-cyan-700/30 transition-transform duration-100 hover:brightness-105 active:scale-95 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-cyan-400/50"
            >
              <span className="font-display tabular-nums text-5xl font-bold">
                {toBnDigits(vault.tasbihCount)}
              </span>
              <span className="mt-1 text-xs font-semibold text-cyan-200">ট্যাপ করে গুনুন</span>
            </button>

            <div className="mt-5 w-full">
              <div className="flex justify-between text-xs font-medium text-[#526D89] dark:text-[#9AB5D2]">
                <span>অগ্রগতি</span>
                <span className="tabular-nums">{toBnDigits(tasbihPct)}%</span>
              </div>
              <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-[#E3EFFA] dark:bg-[#132B4D]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-blue-600 transition-all duration-200"
                  style={{ width: `${tasbihPct}%` }}
                />
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Morning & Evening Masnoon Zikr */}
      <section className="qs-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-[#0C213A] dark:text-white">
              সকাল-সন্ধ্যার মাসনুন জিকির
            </h2>
            <p className="text-xs text-[#54708C] dark:text-[#9AB5D2]">
              প্রতিটি জিকিরে ট্যাপ করে দৈনিক সংখ্যা পূর্ণ করুন
            </p>
          </div>
          <div className="inline-flex rounded-2xl border border-[#D8E6F5] bg-[#F5FAFF] p-1 dark:border-[#1B3559] dark:bg-[#09182D]">
            <button
              type="button"
              onClick={() => setZikrFilter('morning')}
              className={`min-h-[38px] cursor-pointer rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors ${
                zikrFilter === 'morning'
                  ? 'bg-[#0891B2] text-white'
                  : 'text-[#395572] dark:text-[#B4CCE6]'
              }`}
            >
              সকালের জিকির
            </button>
            <button
              type="button"
              onClick={() => setZikrFilter('evening')}
              className={`min-h-[38px] cursor-pointer rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors ${
                zikrFilter === 'evening'
                  ? 'bg-violet-600 text-white'
                  : 'text-[#395572] dark:text-[#B4CCE6]'
              }`}
            >
              সন্ধ্যার জিকির
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {visibleZikrs.map((z) => {
            const count = todayZikr[z.id] || 0;
            const done = count >= z.targetCount;
            return (
              <div
                key={z.id}
                className="flex flex-col justify-between rounded-2xl border border-[#DCE8F5] bg-[#F7FBFF] p-5 dark:border-[#1C385E] dark:bg-[#09182D]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-[#0C213A] dark:text-white">
                      {z.titleBn}
                    </h3>
                    <span className="tabular-nums text-xs font-bold text-[#0B5ED7] dark:text-cyan-300">
                      {toBnDigits(count)} / {toBnDigits(z.targetCount)}
                    </span>
                  </div>
                  <p className="font-arabic mt-3 text-right text-xl text-[#0A5C48] dark:text-cyan-100">
                    {z.arabic}
                  </p>
                  <p className="mt-2 text-xs font-semibold text-[#0891B2] dark:text-cyan-300">
                    {z.pronunciation}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#25425E] dark:text-[#DCEBFA]">
                    {z.meaningBn}
                  </p>
                  <p className="mt-2 text-xs text-[#54708C] dark:text-[#96B4D4]">{z.virtueBn}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    triggerHaptic(done ? 15 : 28);
                    onIncrementZikr(z.id, z.targetCount);
                  }}
                  className={`mt-4 min-h-[44px] w-full cursor-pointer rounded-2xl px-4 py-2 text-sm font-semibold transition-all ${
                    done
                      ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white'
                      : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white hover:brightness-105'
                  }`}
                >
                  {done
                    ? 'সম্পন্ন হয়েছে — আলহামদুলিল্লাহ'
                    : `পড়েছি (+১) · বাকি ${toBnDigits(z.targetCount - count)}`}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
