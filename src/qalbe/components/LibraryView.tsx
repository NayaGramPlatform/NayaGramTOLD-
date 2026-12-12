import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, Search, Sparkles } from 'lucide-react';
import { QURAN_AYATS, QURAN_MIRACLES, QuranAyat } from '../data/quranLibrary';
import { SAHIH_HADITHS } from '../data/hadithDuaLibrary';
import { ASMAUL_HUSNA } from '../data/asmaulHusna';
import { toBnDigits, triggerHaptic } from '../storage/localVault';
import { playClickSound } from '../engine/soundEngine';

type SectionTab = 'ayats' | 'hadiths' | 'miracles' | 'names';
type AyatCategory = 'all' | QuranAyat['category'];

const CATEGORY_LABELS: Record<AyatCategory, string> = {
  all: 'সব (৪১)',
  taqwa: 'তাকওয়া',
  heart: 'হৃদয়ের প্রশান্তি',
  repentance: 'তাওবা ও ক্ষমা',
  patience: 'ধৈর্য ও দৃঢ়তা',
  hereafter: 'আখিরাত',
};

export const LibraryView: React.FC = () => {
  const [section, setSection] = useState<SectionTab>('ayats');
  const [category, setCategory] = useState<AyatCategory>('all');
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

  const filteredAyats = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QURAN_AYATS.filter((a) => {
      if (category !== 'all' && a.category !== category) return false;
      if (!q) return true;
      return (
        a.surah.toLowerCase().includes(q) ||
        a.meaningBn.toLowerCase().includes(q) ||
        a.pronunciation.toLowerCase().includes(q) ||
        a.lessonBn.toLowerCase().includes(q)
      );
    });
  }, [category, query]);

  const filteredHadiths = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return SAHIH_HADITHS;
    return SAHIH_HADITHS.filter(
      (h) =>
        h.titleBn.toLowerCase().includes(q) ||
        h.textBn.toLowerCase().includes(q) ||
        h.source.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredNames = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ASMAUL_HUSNA;
    return ASMAUL_HUSNA.filter(
      (n) =>
        n.bnName.toLowerCase().includes(q) ||
        n.meaningBn.toLowerCase().includes(q) ||
        n.arabic.includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#081D38] dark:text-white">
            কোরআন, হাদিস ও আসমাউল হুসনা
          </h1>
          <p className="mt-1 text-sm text-[#476586] dark:text-[#9AB5D2]">
            ৪১টি আয়াত · ২৪টি সহিহ হাদিস · ৮টি কোরআনের মুজিযা · আল্লাহর ৯৯ নাম — সম্পূর্ণ অফলাইন
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-2xl border border-[#CBE0F5] bg-white p-1 dark:border-[#1D3B68] dark:bg-[#0A1A34]">
          {(
            [
              { id: 'ayats', label: '৪১ আয়াত' },
              { id: 'hadiths', label: '২৪ হাদিস' },
              { id: 'miracles', label: 'মুজিযা' },
              { id: 'names', label: '৯৯ নাম' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playClickSound('click');
                setSection(tab.id);
              }}
              className={`min-h-[40px] cursor-pointer rounded-xl px-3.5 py-2 text-xs font-bold whitespace-nowrap transition-all sm:text-sm ${
                section === tab.id
                  ? 'bg-gradient-to-r from-emerald-600 to-cyan-600 text-white shadow-sm'
                  : 'text-[#355270] hover:text-[#1D4ED8] dark:text-[#B4CCE6] dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {section !== 'miracles' && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#64819E]" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                section === 'ayats'
                  ? 'সূরা বা অর্থ খুঁজুন (যেমন: তাকওয়া, তাওবা, ধৈর্য)...'
                  : section === 'hadiths'
                  ? 'সহিহ হাদিস খুঁজুন (যেমন: বুখারী, নামাজ, অন্তর)...'
                  : 'আল্লাহর নাম বা অর্থ খুঁজুন (যেমন: রাহমান, শান্তি, ক্ষমা)...'
              }
              className="qs-input pl-10"
            />
          </div>

          {section === 'ayats' && (
            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(CATEGORY_LABELS) as AyatCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    playClickSound('click');
                    setCategory(cat);
                  }}
                  className={`min-h-[38px] cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors ${
                    category === cat
                      ? 'bg-[#1D4ED8] text-white shadow-sm'
                      : 'border border-[#CBE0F5] bg-white text-[#2E4D6B] hover:border-cyan-400 dark:border-[#1E3D6A] dark:bg-[#0A1A34] dark:text-[#BDD4EC]'
                  }`}
                >
                  {CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {section === 'names' && (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {filteredNames.map((n) => {
            const key = `name_${n.number}`;
            const isCopied = copiedKey === key;
            return (
              <button
                key={n.number}
                type="button"
                onClick={() => handleCopy(key, `${n.arabic} — ${n.bnName} (${n.meaningBn})`)}
                className="qs-surface group flex cursor-pointer flex-col justify-between p-4 text-center transition-all duration-150 hover:-translate-y-0.5 hover:border-cyan-400"
              >
                <div className="flex w-full items-center justify-between">
                  <span className="rounded-lg bg-gradient-to-r from-emerald-600 to-cyan-600 px-2 py-0.5 text-[11px] font-extrabold text-white">
                    {toBnDigits(n.number)}
                  </span>
                  {isCopied ? (
                    <Check className="h-4 w-4 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5 text-[#6987A6] opacity-70 group-hover:text-cyan-600 group-hover:opacity-100" />
                  )}
                </div>
                <p className="font-arabic my-3 text-3xl text-[#06214E] dark:text-cyan-200">
                  {n.arabic}
                </p>
                <div>
                  <p className="text-sm font-extrabold text-[#081D38] dark:text-white">
                    {n.bnName}
                  </p>
                  <p className="mt-0.5 text-xs leading-snug text-[#4D6988] dark:text-[#9BB6D3]">
                    {n.meaningBn}
                  </p>
                </div>
              </button>
            );
          })}
          {filteredNames.length === 0 && (
            <div className="qs-surface col-span-full p-8 text-center text-sm text-[#54708C] dark:text-[#9AB5D2]">
              এই শব্দে কোনো নাম পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {section === 'miracles' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {QURAN_MIRACLES.map((m, idx) => {
            const key = `mir_${m.id}`;
            return (
              <article key={m.id} className="qs-surface p-6">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5" />
                    মুজিযা {toBnDigits(idx + 1)} · {m.surahRef}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(key, `${m.titleBn}\n${m.arabic}\n${m.meaningBn}`)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[#1D4ED8] hover:underline dark:text-sky-300"
                  >
                    {copiedKey === key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedKey === key ? 'কপি হয়েছে' : 'কপি'}
                  </button>
                </div>
                <h2 className="mt-2 text-lg font-extrabold text-[#081D38] dark:text-white">{m.titleBn}</h2>
                <p className="font-arabic mt-3 text-right text-2xl text-[#047857] dark:text-cyan-100">
                  {m.arabic}
                </p>
                <p className="mt-2 text-xs font-bold text-[#1D4ED8] dark:text-sky-300">
                  {m.pronunciation}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#14304E] dark:text-[#E5F1FC]">
                  {m.meaningBn}
                </p>
                <div className="mt-4 space-y-2 border-t border-[#DCE9F7] pt-3 text-sm dark:border-[#1D3B68]">
                  <p className="leading-relaxed text-[#35526E] dark:text-[#C0D6EC]">
                    <strong className="font-bold text-emerald-700 dark:text-emerald-300">
                      বিজ্ঞান ও নিদর্শন:{' '}
                    </strong>
                    {m.scienceNoteBn}
                  </p>
                  <p className="leading-relaxed text-[#466380] dark:text-[#A9C4E0]">
                    <strong className="font-bold text-violet-700 dark:text-violet-300">
                      হৃদয়ের শিক্ষা:{' '}
                    </strong>
                    {m.reflectionBn}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {section === 'ayats' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredAyats.map((ayat) => {
            const key = `ayat_${ayat.id}`;
            return (
              <article key={ayat.id} className="qs-surface p-6">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#1D4ED8] dark:text-cyan-300">
                  <span>
                    {toBnDigits(ayat.id)}. {ayat.surah}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-violet-700 dark:text-violet-300">
                      {CATEGORY_LABELS[ayat.category]}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(key, `${ayat.arabic}\n${ayat.meaningBn} (${ayat.surah})`)}
                      className="inline-flex cursor-pointer items-center gap-1 text-[#0891B2] hover:underline"
                    >
                      {copiedKey === key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <p className="font-arabic mt-4 text-right text-2xl text-[#047857] dark:text-cyan-100">
                  {ayat.arabic}
                </p>
                <p className="mt-3 text-sm font-bold text-[#0891B2] dark:text-cyan-300">
                  {ayat.pronunciation}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#081D38] dark:text-[#EEF5FC]">
                  {ayat.meaningBn}
                </p>
                <p className="mt-3 border-t border-[#DCE9F7] pt-3 text-xs leading-relaxed text-[#466380] dark:border-[#1D3B68] dark:text-[#B8D0E8] sm:text-sm">
                  <strong className="font-bold text-emerald-700 dark:text-emerald-300">
                    সহজ শিক্ষা:{' '}
                  </strong>
                  {ayat.lessonBn}
                </p>
              </article>
            );
          })}
          {filteredAyats.length === 0 && (
            <div className="qs-surface col-span-full p-8 text-center text-sm text-[#54708C] dark:text-[#9AB5D2]">
              এই শব্দে কোনো আয়াত পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}

      {section === 'hadiths' && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {filteredHadiths.map((h) => {
            const key = `hadith_${h.id}`;
            return (
              <article key={h.id} className="qs-surface p-6">
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                  <span className="inline-flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5" />
                    হাদিস {toBnDigits(h.id)}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="text-[#54708C] dark:text-[#9AB5D2]">{h.source}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(key, `${h.titleBn}\n${h.textBn} (${h.source})`)}
                      className="inline-flex cursor-pointer items-center gap-1 text-[#1D4ED8] hover:underline dark:text-sky-300"
                    >
                      {copiedKey === key ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <h3 className="mt-2 text-base font-extrabold text-[#081D38] dark:text-white">
                  {h.titleBn}
                </h3>
                <p className="font-arabic mt-3 text-right text-xl text-[#047857] dark:text-cyan-100">
                  {h.arabic}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#1E3B58] dark:text-[#E1EEF9]">
                  {h.textBn}
                </p>
              </article>
            );
          })}
          {filteredHadiths.length === 0 && (
            <div className="qs-surface col-span-full p-8 text-center text-sm text-[#54708C] dark:text-[#9AB5D2]">
              এই শব্দে কোনো হাদিস পাওয়া যায়নি।
            </div>
          )}
        </div>
      )}
    </div>
  );
};
