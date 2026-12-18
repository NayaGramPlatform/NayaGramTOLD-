import React, { useMemo, useState } from 'react';
import { Baby, BookOpen, Check, Copy, HeartHandshake, Search, ShieldCheck, Sparkles } from 'lucide-react';
import {
  ISLAMIC_BABY_NAMES,
  MARITAL_INTIMACY_GUIDE,
  NAMING_RULES,
  POST_BIRTH_GUIDE,
  PRE_BIRTH_GUIDE,
  SunnahGuideItem,
} from '../data/familySunnahLibrary';
import { toBnDigits, triggerHaptic } from '../storage/localVault';
import { playClickSound } from '../engine/soundEngine';

type FamilyTab = 'names' | 'birth' | 'marital';
type GenderFilter = 'all' | 'boy' | 'girl';

export const FamilySunnahView: React.FC = () => {
  const [tab, setTab] = useState<FamilyTab>('names');
  const [gender, setGender] = useState<GenderFilter>('all');
  const [birthStage, setBirthStage] = useState<'pre' | 'post'>('pre');
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    triggerHaptic(18);
    playClickSound('click');
    try {
      void navigator.clipboard.writeText(text);
    } catch {
      // Clipboard unavailable
    }
    setCopiedKey(key);
    window.setTimeout(() => setCopiedKey(null), 1600);
  };

  const filteredNames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ISLAMIC_BABY_NAMES.filter((n) => {
      if (gender !== 'all' && n.gender !== gender) return false;
      if (!q) return true;
      return (
        n.bnName.toLowerCase().includes(q) ||
        n.meaningBn.toLowerCase().includes(q) ||
        n.noteBn.toLowerCase().includes(q) ||
        n.arabic.includes(q)
      );
    });
  }, [gender, query]);

  const renderGuideCard = (item: SunnahGuideItem, idx: number, accentLabel: string) => {
    const key = `guide_${item.id}`;
    const isCopied = copiedKey === key;
    return (
      <article key={item.id} className="qs-surface p-6">
        <div className="flex items-start justify-between gap-3 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
          <span className="leading-snug">
            {accentLabel} {toBnDigits(idx + 1)} · {item.reference}
          </span>
          <button
            type="button"
            onClick={() =>
              handleCopy(
                key,
                `${item.titleBn}\n${item.arabic ? item.arabic + '\n' : ''}${item.quranHadithBn}\nবিজ্ঞান: ${item.scienceNoteBn} (${item.reference})`
              )
            }
            className="inline-flex shrink-0 cursor-pointer items-center gap-1 text-[#1D4ED8] hover:underline dark:text-sky-300"
          >
            {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {isCopied ? 'কপি হয়েছে' : 'কপি'}
          </button>
        </div>

        <h3 className="mt-2 text-lg font-extrabold text-[#081D38] dark:text-white">
          {item.titleBn}
        </h3>

        {item.arabic && (
          <p className="font-arabic mt-3 text-right text-2xl leading-[2.0] text-[#047857] dark:text-cyan-100">
            {item.arabic}
          </p>
        )}

        {item.pronunciation && (
          <p className="mt-2 text-xs font-bold text-[#1D4ED8] dark:text-sky-300 sm:text-sm">
            {item.pronunciation}
          </p>
        )}

        <div className="mt-3 space-y-3 border-t border-[#DCE9F7] pt-3 text-sm leading-relaxed dark:border-[#1D3B68]">
          <p className="text-[#0E2A4A] dark:text-[#E5F1FC]">
            <strong className="font-extrabold text-[#1D4ED8] dark:text-cyan-300">
              কোরআন ও সহিহ হাদিস:{' '}
            </strong>
            {item.quranHadithBn}
          </p>
          <p className="text-[#264666] dark:text-[#C0D6EC]">
            <strong className="font-extrabold text-emerald-700 dark:text-emerald-300">
              আধুনিক বিজ্ঞান ও চিকিৎসা:{' '}
            </strong>
            {item.scienceNoteBn}
          </p>
          <p className="text-[#466380] dark:text-[#A9C4E0]">
            <strong className="font-extrabold text-violet-700 dark:text-violet-300">
              আমল ও করণীয়:{' '}
            </strong>
            {item.actionTipBn}
          </p>
        </div>
      </article>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header + 3 Interactive Category Tabs */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#081D38] dark:text-white">
            ইসলামি পরিবার, সন্তান ও দাম্পত্য গাইড
          </h1>
          <p className="mt-1 text-sm text-[#476586] dark:text-[#9AB5D2]">
            পবিত্র কোরআন · সহিহ হাদিস · আধুনিক চিকিৎসা বিজ্ঞান — ১০০% অফলাইন
          </p>
        </div>

        <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-[#CBE0F5] bg-white p-1 dark:border-[#1D3B68] dark:bg-[#0A1A34]">
          {(
            [
              { id: 'names', label: 'সন্তানের নাম ও নিয়ম', icon: Sparkles },
              { id: 'birth', label: 'জন্মের আগে ও পরে', icon: Baby },
              { id: 'marital', label: 'হালাল দাম্পত্য ও সহবাস', icon: HeartHandshake },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  triggerHaptic(18);
                  playClickSound('click');
                  setTab(item.id);
                }}
                className={`inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-all sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-sm'
                    : 'text-[#355270] hover:text-[#1D4ED8] dark:text-[#B4CCE6] dark:hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: Baby Naming Rules + 44 Authentic Islamic Names */}
      {tab === 'names' && (
        <div className="space-y-6">
          <section className="space-y-4">
            <h2 className="text-base font-extrabold text-[#081D38] dark:text-white">
              ইসলামি নাম রাখার নিয়ম ও সুন্নাহ
            </h2>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
              {NAMING_RULES.map((item, idx) => renderGuideCard(item, idx, 'নিয়ম'))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-extrabold text-[#081D38] dark:text-white">
                  ৪৪টি সুন্দর অর্থবহ ইসলামি নাম
                </h2>
                <p className="text-xs text-[#4D6988] dark:text-[#9AB5D2]">
                  যেকোনো নামের কার্ডে চাপলেই আরবি ও অর্থসহ কপি হবে
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[210px] flex-1 sm:w-64">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64819E]" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="নাম বা অর্থ খুঁজুন..."
                    className="qs-input pl-10"
                  />
                </div>
                <div className="inline-flex rounded-xl border border-[#CBE0F5] bg-white p-1 dark:border-[#1D3B68] dark:bg-[#0A1A34]">
                  {(
                    [
                      { id: 'all', label: 'সব (৪৪)' },
                      { id: 'boy', label: 'ছেলে (২২)' },
                      { id: 'girl', label: 'মেয়ে (২২)' },
                    ] as const
                  ).map((g) => (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => {
                        triggerHaptic(15);
                        playClickSound('click');
                        setGender(g.id);
                      }}
                      className={`min-h-[36px] cursor-pointer rounded-lg px-3 py-1 text-xs font-bold whitespace-nowrap transition-colors ${
                        gender === g.id
                          ? 'bg-[#1D4ED8] text-white'
                          : 'text-[#355270] hover:text-[#1D4ED8] dark:text-[#B4CCE6]'
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredNames.map((n) => {
                const key = `bname_${n.id}`;
                const isCopied = copiedKey === key;
                return (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() =>
                      handleCopy(key, `${n.bnName} (${n.arabic}) — অর্থ: ${n.meaningBn}`)
                    }
                    className="qs-surface group flex cursor-pointer flex-col justify-between p-5 text-left transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-400"
                  >
                    <div className="flex w-full items-center justify-between text-xs font-bold">
                      <span
                        className={
                          n.gender === 'boy'
                            ? 'text-[#1D4ED8] dark:text-sky-300'
                            : 'text-emerald-700 dark:text-emerald-300'
                        }
                      >
                        {toBnDigits(n.id)}. {n.gender === 'boy' ? 'ছেলে শিশুর নাম' : 'মেয়ে শিশুর নাম'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[#5A7896] group-hover:text-cyan-600 dark:text-[#9AB5D2]">
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-500" />
                            কপি হয়েছে
                          </>
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </div>

                    <div className="my-3 flex items-baseline justify-between gap-3">
                      <span className="text-lg font-extrabold text-[#081D38] dark:text-white">
                        {n.bnName}
                      </span>
                      <span className="font-arabic text-2xl text-[#047857] dark:text-cyan-200">
                        {n.arabic}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-[#0891B2] dark:text-cyan-300">
                      অর্থ: {n.meaningBn}
                    </p>
                    <p className="mt-1.5 border-t border-[#DCE9F7] pt-2 text-xs leading-relaxed text-[#4D6988] dark:border-[#1D3B68] dark:text-[#9BB6D3]">
                      {n.noteBn}
                    </p>
                  </button>
                );
              })}
              {filteredNames.length === 0 && (
                <div className="qs-surface col-span-full p-8 text-center text-sm text-[#54708C] dark:text-[#9AB5D2]">
                  এই শব্দে কোনো নাম পাওয়া যায়নি।
                </div>
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: Pre-Birth & Post-Birth Sunnah + Medical Science */}
      {tab === 'birth' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-semibold text-[#355270] dark:text-[#B4CCE6]">
              সন্তান গর্ভে আসার পর থেকে জন্মের পর প্রথম ২ বছর পর্যন্ত সুন্নাহ ও বিজ্ঞানসম্মত করণীয়
            </p>
            <div className="inline-flex rounded-xl border border-[#CBE0F5] bg-white p-1 dark:border-[#1D3B68] dark:bg-[#0A1A34]">
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(18);
                  playClickSound('click');
                  setBirthStage('pre');
                }}
                className={`min-h-[40px] cursor-pointer rounded-lg px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                  birthStage === 'pre'
                    ? 'bg-[#1D4ED8] text-white'
                    : 'text-[#355270] hover:text-[#1D4ED8] dark:text-[#B4CCE6]'
                }`}
              >
                জন্মের আগে (গর্ভাবস্থায়)
              </button>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic(18);
                  playClickSound('click');
                  setBirthStage('post');
                }}
                className={`min-h-[40px] cursor-pointer rounded-lg px-4 py-1.5 text-xs font-bold whitespace-nowrap transition-colors sm:text-sm ${
                  birthStage === 'post'
                    ? 'bg-emerald-600 text-white'
                    : 'text-[#355270] hover:text-emerald-700 dark:text-[#B4CCE6]'
                }`}
              >
                জন্মের পর (সুন্নাহ ও আকিকা)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {(birthStage === 'pre' ? PRE_BIRTH_GUIDE : POST_BIRTH_GUIDE).map((item, idx) =>
              renderGuideCard(item, idx, birthStage === 'pre' ? 'গর্ভকালীন' : 'জন্ম-পরবর্তী')
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Halal Marital Intimacy — Quran, Sahih Hadith & Medical Science */}
      {tab === 'marital' && (
        <div className="space-y-5">
          <div className="qs-surface flex items-start gap-3.5 p-5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-600 to-cyan-600 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#081D38] dark:text-white">
                শালীন, পবিত্র ও বিশুদ্ধ কোরআন-হাদিস ও বিজ্ঞানভিত্তিক দাম্পত্য শিক্ষা
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#476586] dark:text-[#9AB5D2] sm:text-sm">
                ইসলামে হালাল দাম্পত্য জীবনের আদব, দোয়া, পবিত্রতা ও সীমারেখা জানা প্রতিটি বিবাহিত মুসলিমের জন্য ফরজে আইন ইলমের অংশ। এখানে প্রতিটি বিষয় পবিত্র কোরআন, সহিহ হাদিস ও আধুনিক চিকিৎসা বিজ্ঞানের আলোকে শালীনভাবে সাজানো হয়েছে।
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
            {MARITAL_INTIMACY_GUIDE.map((item, idx) => renderGuideCard(item, idx, 'দাম্পত্য আদব'))}
          </div>

          <div className="flex items-center gap-2 text-xs text-[#54708C] dark:text-[#9AB5D2]">
            <BookOpen className="h-4 w-4 shrink-0 text-[#0891B2]" />
            <span>
              সূত্র: পবিত্র আল-কোরআন, সহিহ বুখারী, সহিহ মুসলিম, সুনানে আবু দাউদ, সুনানে তিরমিজি ও আধুনিক চিকিৎসা বিজ্ঞান (WHO / ACOG)।
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
