import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  Compass,
  Cpu,
  Flame,
  Gamepad2,
  Hammer,
  Play,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Trophy,
  UserCheck,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {
  AccessoryId,
  CameraMode,
  CharacterId,
  GameModeId,
  GraphicsQuality,
  OutfitThemeId,
  PlayerSaveState,
} from '../types';
import {
  defaultSaveState,
  getLevelFromPoints,
  loadGameSave,
  persistGameSave,
  QS_ACHIEVEMENTS,
  QS_CHARACTERS,
  QS_OUTFITS,
  QS_QUESTS,
  QS_UPGRADES,
  QS_WORLDS,
  toBnNumber,
} from '../storage/gameSave';
import { gameSynth } from '../audio/soundSynth';
import { QS_ACCESSORIES } from './QSHubMenus';

type HomeSectionTab = 'worlds' | 'customize' | 'profile' | 'settings';

interface QSGamingHomeProps {
  onLaunchWorld: (mode: GameModeId) => void;
  onBackToQalbeSalim: () => void;
}

export const QSGamingHome: React.FC<QSGamingHomeProps> = ({
  onLaunchWorld,
  onBackToQalbeSalim,
}) => {
  const [save, setSave] = useState<PlayerSaveState>(() => loadGameSave());
  const [tab, setTab] = useState<HomeSectionTab>('worlds');

  const isBn = save.language === 'bn';
  const fmt = (n: number | string) => (isBn ? toBnNumber(n) : String(n));
  const levelInfo = useMemo(() => getLevelFromPoints(save.noorPoints), [save.noorPoints]);
  const activeHero = useMemo(
    () => QS_CHARACTERS.find((c) => c.id === save.selectedCharacter) ?? QS_CHARACTERS[0],
    [save.selectedCharacter]
  );
  const activeOutfit = useMemo(
    () => QS_OUTFITS.find((o) => o.id === save.selectedOutfit) ?? QS_OUTFITS[0],
    [save.selectedOutfit]
  );

  const updateAndSave = (updater: (prev: PlayerSaveState) => PlayerSaveState) => {
    setSave((prev) => {
      const next = updater(prev);
      persistGameSave(next);
      gameSynth.configure(next.sfxEnabled, next.musicEnabled);
      return next;
    });
  };

  const getQuestCurrent = (questId: string): number => {
    switch (questId) {
      case 'q_noor_150':
        return Math.min(150, save.noorPoints);
      case 'q_openworld_elders':
        return save.npcMet.length;
      case 'q_racing_lap':
        return save.racesCompleted;
      case 'q_puzzle_master':
        return save.puzzlesSolved;
      case 'q_creative_builder':
        return save.creativeStructures.length;
      default:
        return save.questProgress[questId] ?? 0;
    }
  };

  return (
    <div className="space-y-6">
      {/* Gaming Division Hero Banner (Harmonized with Qalbe Salim Palette) */}
      <section className="qs-hero-gradient relative overflow-hidden rounded-3xl p-6 text-white shadow-2xl shadow-blue-950/25 sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-cyan-200">
              <span>QS WORLD</span>
              <span aria-hidden="true">·</span>
              <span>NEXT-GEN GAMING UNIVERSE</span>
              <span aria-hidden="true">·</span>
              <span>Explore • Learn • Play • Discover</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
              {isBn
                ? 'ক্বালবে সালীম ৩ডি গেমিং ইউনিভার্স'
                : 'Qalbe Salim Integrated 3D Gaming Universe'}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-sky-100/95 sm:text-base">
              {isBn
                ? 'অ্যাডভেঞ্চার, এক্সপ্লোরেশন, রেসিং, পাজল, ক্রিয়েটিভ ৩ডি স্যান্ডবক্স ও মহাজাগতিক বিজ্ঞান অন্বেষণ—সবই একটি নিরাপদ, শালীন ও মূল অ্যাপের সাথে সংযুক্ত অভিজ্ঞতায়।'
                : 'Seven connected 3D realms—Adventure, Exploration, Racing, Puzzle, Creative Builder, Educational Discovery, and Co-Op Staging—built seamlessly inside Qalbe Salim.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  gameSynth.unlock();
                  gameSynth.play('win');
                  onLaunchWorld('adventure');
                }}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-extrabold text-[#06204A] shadow-xl transition-transform hover:bg-sky-50 active:scale-95"
              >
                <Play className="h-4 w-4 fill-current text-emerald-600" />
                {isBn ? '৩ডি গেমে প্রবেশ করুন' : 'Launch 3D Adventure'}
              </button>

              <button
                type="button"
                onClick={onBackToQalbeSalim}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-bold text-white transition-colors hover:bg-white/20"
              >
                <ArrowLeft className="h-4 w-4" />
                {isBn ? 'মূল অ্যাপে ফিরুন' : 'Return to Qalbe Salim'}
              </button>
            </div>
          </div>

          {/* Player Snapshot Card */}
          <div className="w-full shrink-0 rounded-2xl border border-white/20 bg-[#061838]/75 p-5 lg:w-72">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-cyan-300">
                {isBn ? 'অভিযাত্রী প্রোফাইল' : 'Explorer Status'}
              </span>
              <span className="text-xs font-extrabold text-emerald-300 tabular-nums">
                Lv {fmt(levelInfo.level)}
              </span>
            </div>
            <div className="mt-1 text-lg font-extrabold text-white">{save.playerName}</div>
            <div className="text-xs text-sky-200">
              {isBn ? activeHero.nameBn : activeHero.nameEn} ·{' '}
              {isBn ? activeOutfit.labelBn : activeOutfit.labelEn}
            </div>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-xl bg-[#041026] p-2.5">
                <div className="text-[11px] text-cyan-300">
                  {isBn ? 'নূর পয়েন্ট' : 'Noor Points'}
                </div>
                <div className="text-lg font-extrabold text-white tabular-nums">
                  {fmt(save.noorPoints)}
                </div>
              </div>
              <div className="rounded-xl bg-[#041026] p-2.5">
                <div className="text-[11px] text-emerald-300">
                  {isBn ? 'ক্রিয়েটিভ স্থাপনা' : '3D Builds'}
                </div>
                <div className="text-lg font-extrabold text-white tabular-nums">
                  {fmt(save.creativeStructures.length)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gaming Section Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'worlds', bn: '৭টি গেমিং ওয়ার্ল্ড', en: '7 Gaming Worlds', icon: Gamepad2 },
              { id: 'customize', bn: 'চরিত্র ও ইনভেন্টরি', en: 'Characters & Gear', icon: UserCheck },
              { id: 'profile', bn: 'মিশন ও অর্জন', en: 'Quests & Profile', icon: Trophy },
              { id: 'settings', bn: 'সেটিংস ও আর্কিটেকচার', en: 'Settings & Tech', icon: Sliders },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  gameSynth.play('ui');
                  setTab(item.id);
                }}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] text-white shadow-md'
                    : 'qs-btn-ghost'
                }`}
              >
                <Icon className="h-4 w-4" />
                {isBn ? item.bn : item.en}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            updateAndSave((prev) => ({
              ...prev,
              language: prev.language === 'bn' ? 'en' : 'bn',
            }))
          }
          className="qs-btn-ghost px-3.5 py-2 text-xs font-bold"
        >
          {isBn ? 'English View' : 'বাংলা সংস্করণ'}
        </button>
      </div>

      {/* TAB 1: 7 WORLDS SELECTION GRID */}
      {tab === 'worlds' && (
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {QS_WORLDS.map((world) => (
            <article key={world.id} className="qs-surface flex flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                  <span>{isBn ? world.badgeBn : world.badgeEn}</span>
                  <span>WebGL 3D</span>
                </div>
                <h2 className="mt-1.5 text-lg font-extrabold text-[#081D38] dark:text-white">
                  {isBn ? world.titleBn : world.titleEn}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#3B5978] dark:text-[#A9C2DD]">
                  {isBn ? world.subtitleBn : world.subtitleEn}
                </p>
                <p className="mt-3 rounded-xl border border-[#DCE9F7] bg-[#F3F8FF] px-3 py-2 text-xs text-[#315070] dark:border-[#1B3763] dark:bg-[#07152C] dark:text-[#9CB7D4]">
                  {isBn ? world.controlsHintBn : world.controlsHintEn}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  gameSynth.unlock();
                  gameSynth.play('win');
                  onLaunchWorld(world.id);
                }}
                className="qs-btn-sapphire mt-4 w-full"
              >
                <Play className="h-4 w-4 fill-current" />
                {isBn ? 'এই ওয়ার্ল্ড খেলুন' : 'Play World'}
              </button>
            </article>
          ))}
        </section>
      )}

      {/* TAB 2: CHARACTERS, OUTFITS, ACCESSORIES & INVENTORY */}
      {tab === 'customize' && (
        <section className="space-y-6">
          <div className="qs-surface p-6">
            <h2 className="text-lg font-extrabold text-[#081D38] dark:text-white">
              {isBn ? 'মূল ৩ডি চরিত্র নির্বাচন' : 'Original 3D Characters'}
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {QS_CHARACTERS.map((char) => {
                const selected = save.selectedCharacter === char.id;
                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => {
                      gameSynth.play('ui');
                      updateAndSave((p) => ({ ...p, selectedCharacter: char.id as CharacterId }));
                    }}
                    className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                      selected
                        ? 'border-[#0891B2] bg-[#E8F4FE] dark:border-cyan-400 dark:bg-[#0E274D]'
                        : 'border-[#CEE1F6] bg-[#F5FAFF] hover:border-cyan-400 dark:border-[#1B3763] dark:bg-[#08172E]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-base font-extrabold text-[#081D38] dark:text-white">
                          {isBn ? char.nameBn : char.nameEn}
                        </span>
                        {selected && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                            <Check className="h-3.5 w-3.5" />
                            {isBn ? 'সক্রিয়' : 'Active'}
                          </span>
                        )}
                      </div>
                      <div className="mt-0.5 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                        {isBn ? char.roleBn : char.roleEn}
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[#355678] dark:text-[#A9C2DD]">
                        {isBn ? char.backstoryBn : char.backstoryEn}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                      <Sparkles className="h-3.5 w-3.5" />
                      {isBn ? char.abilityBn : char.abilityEn}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="qs-surface p-6">
              <h3 className="text-base font-extrabold text-[#081D38] dark:text-white">
                {isBn ? 'পোশাক ও অ্যাক্সেসরি' : 'Outfits & Accessories'}
              </h3>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
                {QS_OUTFITS.map((out) => (
                  <button
                    key={out.id}
                    type="button"
                    onClick={() => {
                      gameSynth.play('ui');
                      updateAndSave((p) => ({ ...p, selectedOutfit: out.id as OutfitThemeId }));
                    }}
                    className={`flex cursor-pointer flex-col items-center gap-2 rounded-2xl border p-3 ${
                      save.selectedOutfit === out.id
                        ? 'border-cyan-500 bg-[#E6F4FE] dark:bg-[#0E274D]'
                        : 'border-[#CEE1F6] bg-[#F5FAFF] dark:border-[#1B3763] dark:bg-[#08172E]'
                    }`}
                  >
                    <span
                      className="h-8 w-8 rounded-full ring-2 ring-white/40"
                      style={{ background: out.cssSwatch }}
                    />
                    <span className="text-center text-[11px] font-bold text-[#081D38] dark:text-slate-100">
                      {isBn ? out.labelBn : out.labelEn}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                {QS_ACCESSORIES.map((acc) => (
                  <button
                    key={acc.id}
                    type="button"
                    onClick={() => {
                      gameSynth.play('ui');
                      updateAndSave((p) => ({ ...p, selectedAccessory: acc.id as AccessoryId }));
                    }}
                    className={`cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold ${
                      save.selectedAccessory === acc.id
                        ? 'border-cyan-500 bg-[#1D4ED8] text-white'
                        : 'border-[#CEE1F6] bg-[#F5FAFF] text-[#113054] dark:border-[#1B3763] dark:bg-[#08172E] dark:text-slate-200'
                    }`}
                  >
                    {isBn ? acc.bn : acc.en}
                  </button>
                ))}
              </div>
            </div>

            <div className="qs-surface p-6">
              <h3 className="text-base font-extrabold text-[#081D38] dark:text-white">
                {isBn ? 'ইনভেন্টরি ও গিয়ার আপগ্রেড' : 'Inventory & Gear Upgrades'}
              </h3>
              <div className="mt-4 space-y-3">
                {QS_UPGRADES.map((up) => {
                  const curLvl = save.upgrades[up.id];
                  const maxed = curLvl >= up.maxLevel;
                  const cost = up.baseCost * curLvl;
                  const canAfford = save.noorPoints >= cost;
                  return (
                    <div
                      key={up.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] p-3.5 dark:border-[#1B3763] dark:bg-[#08172E]"
                    >
                      <div>
                        <div className="flex items-center gap-1.5 text-sm font-bold text-[#081D38] dark:text-white">
                          {up.id === 'lantern' && <Flame className="h-4 w-4 text-cyan-500" />}
                          {up.id === 'boots' && <Wind className="h-4 w-4 text-emerald-500" />}
                          {up.id === 'shield' && <Shield className="h-4 w-4 text-violet-500" />}
                          <span>{isBn ? up.nameBn : up.nameEn}</span>
                          <span className="text-xs text-[#0891B2] dark:text-cyan-300 tabular-nums">
                            Lv {fmt(curLvl)}/{fmt(up.maxLevel)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#4D6988] dark:text-[#9CB7D4]">
                          {isBn ? up.descBn : up.descEn}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={maxed || !canAfford}
                        onClick={() => {
                          gameSynth.play('win');
                          updateAndSave((prev) => {
                            const lv = prev.upgrades[up.id];
                            const c = up.baseCost * lv;
                            if (lv >= up.maxLevel || prev.noorPoints < c) return prev;
                            return {
                              ...prev,
                              noorPoints: prev.noorPoints - c,
                              upgrades: { ...prev.upgrades, [up.id]: lv + 1 },
                            };
                          });
                        }}
                        className={`shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold tabular-nums ${
                          maxed
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300'
                            : canAfford
                              ? 'cursor-pointer bg-[#1D4ED8] text-white hover:bg-blue-600'
                              : 'cursor-not-allowed bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-500'
                        }`}
                      >
                        {maxed
                          ? isBn
                            ? 'সর্বোচ্চ'
                            : 'Max'
                          : `${fmt(cost)} ${isBn ? 'পয়েন্ট' : 'pts'}`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: PROFILE, QUESTS & ACHIEVEMENTS */}
      {tab === 'profile' && (
        <section className="space-y-6">
          <div className="qs-surface grid gap-4 p-6 sm:grid-cols-4">
            <div>
              <div className="text-xs font-bold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'মোট নূর পয়েন্ট' : 'Total Noor Points'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#1D4ED8] dark:text-cyan-300 tabular-nums">
                {fmt(save.noorPoints)}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'সংগৃহীত অরব ও রিলিক' : 'Orbs & Relics'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {fmt(save.totalCollectedOrbs + save.relicsFound)}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'ধাঁধা ও রেস জয়' : 'Puzzles & Races'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-violet-600 dark:text-violet-300 tabular-nums">
                {fmt(save.puzzlesSolved + save.racesCompleted)}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'ক্রিয়েটিভ স্থাপনা' : 'Creative Builds'}
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold text-[#0891B2] dark:text-cyan-300 tabular-nums">
                <Hammer className="h-5 w-5" />
                {fmt(save.creativeStructures.length)}
              </div>
            </div>
          </div>

          <div className="qs-surface p-6">
            <h3 className="text-lg font-extrabold text-[#081D38] dark:text-white">
              {isBn ? 'মিশন ও কোয়েস্ট ড্যাশবোর্ড' : 'Missions & Quests'}
            </h3>
            <div className="mt-4 space-y-3">
              {QS_QUESTS.map((q) => {
                const current = Math.min(q.target, getQuestCurrent(q.id));
                const pct = Math.round((current / q.target) * 100);
                const claimed = save.claimedQuests.includes(q.id);
                const ready = current >= q.target && !claimed;
                return (
                  <div
                    key={q.id}
                    className="flex flex-col justify-between gap-3 rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] p-4 sm:flex-row sm:items-center dark:border-[#1B3763] dark:bg-[#08172E]"
                  >
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-extrabold text-[#081D38] dark:text-white">
                          {isBn ? q.titleBn : q.titleEn}
                        </span>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                          +{fmt(q.rewardPoints)} {isBn ? 'পয়েন্ট' : 'pts'}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#4D6988] dark:text-[#9CB7D4]">
                        {isBn ? q.descBn : q.descEn}
                      </p>
                      <div className="mt-2.5 flex items-center gap-3">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#DCEBF9] dark:bg-[#132B4D]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-cyan-500"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-[#0891B2] dark:text-cyan-300 tabular-nums">
                          {fmt(current)}/{fmt(q.target)}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={!ready}
                      onClick={() => {
                        gameSynth.play('win');
                        updateAndSave((prev) =>
                          prev.claimedQuests.includes(q.id)
                            ? prev
                            : {
                                ...prev,
                                noorPoints: prev.noorPoints + q.rewardPoints,
                                claimedQuests: [...prev.claimedQuests, q.id],
                              }
                        );
                      }}
                      className={`shrink-0 rounded-xl px-4 py-2 text-xs font-bold ${
                        claimed
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                          : ready
                            ? 'cursor-pointer bg-emerald-600 text-white hover:bg-emerald-500'
                            : 'bg-[#E1EFFD] text-[#355678] dark:bg-[#102546] dark:text-[#9CB7D4]'
                      }`}
                    >
                      {claimed
                        ? isBn
                          ? 'সংগৃহীত'
                          : 'Claimed'
                        : ready
                          ? isBn
                            ? 'পুরস্কার নিন'
                            : 'Claim Reward'
                          : isBn
                            ? 'চলমান'
                            : 'In Progress'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="qs-surface p-6">
            <h3 className="text-lg font-extrabold text-[#081D38] dark:text-white">
              {isBn ? 'অর্জন ও মেডেল' : 'Achievements'}
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {QS_ACHIEVEMENTS.map((ach) => {
                const unlocked = save.unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-start gap-3 rounded-2xl border p-4 ${
                      unlocked
                        ? 'border-emerald-400/60 bg-emerald-50 dark:border-emerald-500/40 dark:bg-emerald-950/30'
                        : 'border-[#D4E6F9] bg-[#F3F8FF] dark:border-[#1B3763] dark:bg-[#08172E]'
                    }`}
                  >
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        unlocked
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-500 dark:bg-slate-800'
                      }`}
                    >
                      <Award className="h-4 w-4" />
                    </div>
                    <div>
                      <div className="text-sm font-extrabold text-[#081D38] dark:text-white">
                        {isBn ? ach.titleBn : ach.titleEn}
                      </div>
                      <p className="mt-0.5 text-xs text-[#4D6988] dark:text-[#9CB7D4]">
                        {isBn ? ach.descBn : ach.descEn}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* TAB 4: SETTINGS & TECHNICAL INTEGRATION NOTE */}
      {tab === 'settings' && (
        <section className="space-y-6">
          <div className="qs-surface grid gap-6 p-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                {isBn ? 'অভিযাত্রীর নাম' : 'Explorer Display Name'}
              </label>
              <input
                type="text"
                value={save.playerName}
                maxLength={24}
                onChange={(e) => updateAndSave((p) => ({ ...p, playerName: e.target.value }))}
                className="qs-input mt-2"
              />

              <div className="mt-5 grid grid-cols-3 gap-2">
                {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => updateAndSave((p) => ({ ...p, graphics: q }))}
                    className={`cursor-pointer rounded-xl py-2.5 text-xs font-bold capitalize ${
                      save.graphics === q
                        ? 'bg-[#0891B2] text-white'
                        : 'qs-btn-ghost'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn
                  ? 'Android লো-এন্ড ডিভাইসের জন্য Low বা Medium গ্রাফিক্স নির্বাচন করুন।'
                  : 'Select Low or Medium for optimal battery & thermal stability on mobile devices.'}
              </p>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {(['follow', 'wide', 'cinematic'] as CameraMode[]).map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => updateAndSave((p) => ({ ...p, cameraMode: cm }))}
                    className={`cursor-pointer rounded-xl py-2.5 text-xs font-bold capitalize ${
                      save.cameraMode === cm ? 'bg-[#6D28D9] text-white' : 'qs-btn-ghost'
                    }`}
                  >
                    {cm}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => updateAndSave((p) => ({ ...p, sfxEnabled: !p.sfxEnabled }))}
                className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] px-4 py-3 text-xs font-bold dark:border-[#1B3763] dark:bg-[#08172E]"
              >
                <span className="flex items-center gap-2">
                  {save.sfxEnabled ? (
                    <Volume2 className="h-4 w-4 text-cyan-500" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-slate-400" />
                  )}
                  {isBn ? 'গেম সাউন্ড এফেক্ট' : 'Sound Effects'}
                </span>
                <span>{save.sfxEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => updateAndSave((p) => ({ ...p, musicEnabled: !p.musicEnabled }))}
                className="flex w-full cursor-pointer items-center justify-between rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] px-4 py-3 text-xs font-bold dark:border-[#1B3763] dark:bg-[#08172E]"
              >
                <span className="flex items-center gap-2">
                  <Compass className="h-4 w-4 text-emerald-500" />
                  {isBn ? 'শান্ত অ্যাম্বিয়েন্ট সুর' : 'Ambient Synth'}
                </span>
                <span>{save.musicEnabled ? 'ON' : 'OFF'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  gameSynth.play('taubah');
                  const fresh = defaultSaveState();
                  setSave(fresh);
                  persistGameSave(fresh);
                }}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {isBn ? 'গেম প্রগ্রেস রিসেট করুন' : 'Reset Game Save'}
              </button>
            </div>
          </div>

          <div className="qs-surface p-6">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8] dark:text-cyan-300">
              <Cpu className="h-4 w-4" />
              {isBn
                ? 'টেকনিক্যাল ইন্টিগ্রেশন মূল্যায়ন (Three.js WebGL2 + Qalbe Salim)'
                : 'Technical Integration Architecture (Three.js WebGL2 inside Qalbe Salim)'}
            </div>
            <p className="mt-2 text-xs leading-relaxed text-[#355678] dark:text-[#A9C2DD]">
              {isBn
                ? 'এই প্রোজেক্টটি React + TypeScript + Vite + PWA + Android Capacitor/WebView আর্কিটেকচারে নির্মিত। তাই অতিরিক্ত ভারী Unity বা Unreal বাইনারি না ঢুকিয়ে হালকা ও দ্রুতগতির Three.js WebGL2 ইঞ্জিন সরাসরি Qalbe Salim-এর নেভিগেশন ও লাইফসাইকেল (background pause/resume, localStorage save, zero-external asset 404)-এর সাথে যুক্ত করা হয়েছে।'
                : 'Because Qalbe Salim runs on React + TypeScript + Vite + Android-ready PWA, embedding lightweight modular Three.js (WebGL2) delivers native 3D worlds without bloating APK size with a separate Unity/Unreal runtime, while keeping Quran, Namaz, Zikr, and Diary completely isolated and safe.'}
            </p>
          </div>
        </section>
      )}
    </div>
  );
};
