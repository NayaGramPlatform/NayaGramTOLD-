import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Award,
  Backpack,
  BookOpen,
  Check,
  Compass,
  Cpu,
  Flame,
  Gamepad2,
  Hammer,
  Info,
  MessageSquare,
  Mic,
  Mountain,
  Play,
  RotateCcw,
  Shield,
  Sliders,
  Sparkles,
  Square,
  Trophy,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Wind,
} from 'lucide-react';
import {
  AccessoryId,
  BackpackStyleId,
  CameraMode,
  CharacterAnimState,
  CharacterExpression,
  CharacterId,
  GameModeId,
  GraphicsQuality,
  HairStyleId,
  OutfitStyleId,
  OutfitThemeId,
  PlayerSaveState,
  ShoeStyleId,
} from '../types';
import {
  defaultSaveState,
  getDefaultCustomizationForCharacter,
  getLevelFromPoints,
  loadGameSave,
  persistGameSave,
  QS_ACHIEVEMENTS,
  QS_BACKPACK_STYLES,
  QS_CHARACTERS,
  QS_HAIRSTYLES,
  QS_INVENTORY_ITEMS,
  QS_OUTFIT_STYLES,
  QS_OUTFITS,
  QS_QUESTS,
  QS_SHOE_STYLES,
  QS_UPGRADES,
  QS_WORLDS,
  toBnNumber,
} from '../storage/gameSave';
import { COSMOS_NODES } from '../data/worldContent';
import {
  CHARACTER_ANIMATION_LIST,
  CHARACTER_EXPRESSION_LIST,
  CHARACTER_STORIES,
  INTERCONNECTED_STORY_CHAPTERS,
} from '../data/characterUniverse';
import { characterVoice, VoicePlaybackState } from '../audio/characterVoice';
import { gameSynth } from '../audio/soundSynth';
import { QS_ACCESSORIES } from './QSHubMenus';
import { QSCharacterPreview } from './QSCharacterPreview';

type HomeSectionTab = 'worlds' | 'customize' | 'profile' | 'settings';

interface QSGamingHomeProps {
  onLaunchWorld: (mode: GameModeId, resumeCheckpoint?: boolean) => void;
  onBackToQalbeSalim: () => void;
}

export const QSGamingHome: React.FC<QSGamingHomeProps> = ({
  onLaunchWorld,
  onBackToQalbeSalim,
}) => {
  const [save, setSave] = useState<PlayerSaveState>(() => loadGameSave());
  const [tab, setTab] = useState<HomeSectionTab>('worlds');
  const [confirmReset, setConfirmReset] = useState(false);
  const [previewAnim, setPreviewAnim] = useState<CharacterAnimState>('idle_signature');
  const [previewExpr, setPreviewExpr] = useState<CharacterExpression>('friendly');
  const [voiceState, setVoiceState] = useState<VoicePlaybackState>({
    speaking: false,
    characterId: null,
    subtitle: '',
    lipLevel: 0,
  });

  useEffect(() => {
    const unsub = characterVoice.subscribe(setVoiceState);
    return () => {
      unsub();
      characterVoice.stop();
    };
  }, []);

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
  const lastWorldDef = useMemo(
    () => QS_WORLDS.find((w) => w.id === save.lastPlayedWorld) ?? QS_WORLDS[0],
    [save.lastPlayedWorld]
  );
  const featuredWorld = useMemo(
    () => QS_WORLDS.find((w) => w.featured) ?? QS_WORLDS[0],
    []
  );
  const secondaryWorlds = useMemo(
    () => QS_WORLDS.filter((w) => w.id !== featuredWorld.id),
    [featuredWorld.id]
  );

  const updateAndSave = (updater: (prev: PlayerSaveState) => PlayerSaveState) => {
    setSave((prev) => {
      const next = updater(prev);
      persistGameSave(next);
      gameSynth.configure(next.sfxEnabled, next.musicEnabled, {
        ambient: next.ambientEnabled,
        sfxVolume: next.sfxVolume,
        musicVolume: next.musicVolume,
      });
      return next;
    });
  };

  const getQuestCurrent = (questId: string): number => {
    switch (questId) {
      case 'q_noor_150':
        return Math.min(150, save.noorPoints);
      case 'q_adventure_clear':
        return save.adventureCompletions;
      case 'q_openworld_elders':
        return save.npcMet.length;
      case 'q_cast_reunion':
        return save.alliesMet.length;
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

  const xpPct = Math.round((levelInfo.currentXp / levelInfo.nextLevelXp) * 100);
  const hasSavedAdventure =
    save.adventureSavedRun !== null && save.adventureSavedRun.checkpoint > 0;

  return (
    <div className="space-y-6">
      {/* QS ASTRAVA Flagship Hero Banner with Live Interactive 3D Rig */}
      <section className="relative overflow-hidden rounded-3xl border border-cyan-400/30 bg-gradient-to-br from-[#040E1F] via-[#0B224B] to-[#1E1B4B] p-6 text-white shadow-2xl shadow-blue-950/35 sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold tracking-widest text-cyan-300">
              <span>QS ASTRAVA</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-300">BEYOND THE LIMITS</span>
              <span aria-hidden="true">·</span>
              <span className="text-violet-300">3D ADVENTURE UNIVERSE</span>
            </div>
            <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl text-balance">
              {isBn
                ? 'QS ASTRAVA · ক্বালবে সালীম ৩ডি অ্যাডভেঞ্চার ইউনিভার্স'
                : 'QS ASTRAVA — Next-Gen 3D Adventure Inside Qalbe Salim'}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-sky-100/90 sm:text-base">
              {isBn
                ? 'ভাসমান আকাশ-দ্বীপ, অরণ্য, নদী ও প্রাচীন দুর্গ নিয়ে ASTRAVA: THE LOST KINGDOM — সাথে ৫ জন স্কেলেটাল রিগড ৩ডি নায়ক (রায়ান, আইরা, জায়েন, মীরা এবং বাংলাদেশের নাবিল)।'
                : 'Explore ASTRAVA: THE LOST KINGDOM across sculpted hills, rivers, waterfalls, ruins, and floating sky islands with 5 rigged 3D heroes—including Bangladeshi architect Nabil.'}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  gameSynth.unlock();
                  gameSynth.play('win');
                  onLaunchWorld('adventure', false);
                }}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-sm font-extrabold text-white shadow-xl shadow-cyan-500/25 transition-transform hover:opacity-95 active:scale-95"
              >
                <Play className="h-4 w-4 fill-current" />
                {isBn ? 'দ্য লস্ট কিংডম খেলুন (3D)' : 'Play Lost Kingdom (3D)'}
              </button>

              {hasSavedAdventure && save.adventureSavedRun && (
                <button
                  type="button"
                  onClick={() => {
                    gameSynth.unlock();
                    gameSynth.play('puzzle');
                    onLaunchWorld('adventure', true);
                  }}
                  className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-2.5 text-sm font-extrabold text-white shadow-lg transition-transform hover:bg-emerald-500 active:scale-95"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {isBn
                    ? `চেকপয়েন্ট ${fmt(save.adventureSavedRun.checkpoint)} থেকে চালু`
                    : `Resume CP ${save.adventureSavedRun.checkpoint}`}
                </button>
              )}

              <button
                type="button"
                onClick={onBackToQalbeSalim}
                className="inline-flex min-h-[46px] cursor-pointer items-center gap-2 rounded-2xl border border-cyan-300/30 bg-[#0A1E40]/80 px-4 py-2.5 text-sm font-bold text-cyan-100 transition-colors hover:border-cyan-300 hover:text-white"
              >
                <ArrowLeft className="h-4 w-4" />
                {isBn ? 'ক্বালবে সালীমে ফিরুন' : 'Return to Qalbe Salim'}
              </button>
            </div>
          </div>

          {/* Live 3D Character Snapshot Card */}
          <div className="w-full shrink-0 rounded-2xl border border-cyan-400/25 bg-[#051229]/90 p-4 lg:w-80">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 text-xs font-extrabold text-white">
                  {activeHero.codeName.slice(0, 2)}
                </span>
                <span className="text-xs font-bold text-cyan-300">
                  {save.playerName} · {isBn ? activeHero.nameBn.split(' ')[0] : activeHero.nameEn.split(' ')[0]}
                </span>
              </div>
              <span className="text-xs font-extrabold text-emerald-300 tabular-nums">
                Lv {fmt(levelInfo.level)}
              </span>
            </div>
            <div className="mt-2 h-44 w-full">
              <QSCharacterPreview
                characterId={save.selectedCharacter}
                outfitId={save.selectedOutfit}
                accessoryId={save.selectedAccessory}
                customization={save.customization}
                graphics={save.graphics}
                animState="idle_signature"
                interactiveControls={true}
                reducedMotion={save.reducedMotion}
                label={`${activeHero.codeName} · ${isBn ? activeHero.titleBn : activeHero.titleEn}`}
                className="h-full w-full"
              />
            </div>
            <div className="mt-3">
              <div className="flex items-center justify-between text-[11px] text-sky-200 tabular-nums">
                <span>{isBn ? activeOutfit.labelBn : activeOutfit.labelEn}</span>
                <span>
                  {fmt(levelInfo.currentXp)}/{fmt(levelInfo.nextLevelXp)} XP
                </span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-[#030A18]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-blue-400 to-emerald-400 transition-all"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div className="rounded-xl bg-[#040E21] p-2.5">
                <div className="text-[11px] text-cyan-300">
                  {isBn ? 'আস্ত্রাভা পয়েন্ট' : 'Astrava Points'}
                </div>
                <div className="text-base font-extrabold text-white tabular-nums">
                  {fmt(save.noorPoints)}
                </div>
              </div>
              <div className="rounded-xl bg-[#040E21] p-2.5">
                <div className="text-[11px] text-emerald-300">
                  {isBn ? 'শ্রাইন / রাজ্য জয়' : 'Shrines / Clears'}
                </div>
                <div className="text-base font-extrabold text-white tabular-nums">
                  {fmt(save.shrinesActivated.length)} · {fmt(save.adventureCompletions)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Continue Playing & Progress Strip */}
      <section className="grid gap-4 lg:grid-cols-12">
        <div className="qs-surface flex flex-col justify-between p-5 lg:col-span-5">
          <div>
            <div className="text-xs font-bold text-[#0891B2] dark:text-cyan-300">
              {isBn ? 'সর্বশেষ অভিযান' : 'CONTINUE PLAYING'}
            </div>
            <h2 className="mt-1 text-lg font-extrabold text-[#081D38] dark:text-white">
              {hasSavedAdventure
                ? isBn
                  ? 'আস্ত্রাভা: দ্য লস্ট কিংডম · সংরক্ষিত চেকপয়েন্ট'
                  : 'ASTRAVA: THE LOST KINGDOM · Checkpoint Saved'
                : isBn
                  ? lastWorldDef.titleBn
                  : lastWorldDef.titleEn}
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#3B5978] dark:text-[#A9C2DD]">
              {hasSavedAdventure && save.adventureSavedRun
                ? isBn
                  ? `চেকপয়েন্ট ${fmt(save.adventureSavedRun.checkpoint)}/৩ · শ্রাইন ${fmt(
                      save.adventureSavedRun.activatedShrineIds.length
                    )}/৩ · স্কোর +${fmt(save.adventureSavedRun.sessionScore)}`
                  : `Saved Checkpoint ${save.adventureSavedRun.checkpoint}/3 · ${save.adventureSavedRun.activatedShrineIds.length}/3 Shrines · Score +${save.adventureSavedRun.sessionScore}`
                : isBn
                  ? lastWorldDef.subtitleBn
                  : lastWorldDef.subtitleEn}
            </p>
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            {hasSavedAdventure ? (
              <button
                type="button"
                onClick={() => {
                  gameSynth.unlock();
                  gameSynth.play('win');
                  onLaunchWorld('adventure', true);
                }}
                className="qs-btn-sapphire flex-1"
              >
                <Play className="h-4 w-4 fill-current" />
                {isBn ? 'চেকপয়েন্ট থেকে চালান' : 'Resume Checkpoint'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  gameSynth.unlock();
                  gameSynth.play('win');
                  onLaunchWorld(lastWorldDef.id, false);
                }}
                className="qs-btn-sapphire flex-1"
              >
                <Play className="h-4 w-4 fill-current" />
                {isBn ? 'অভিযান শুরু করুন' : 'Continue Realm'}
              </button>
            )}
          </div>
        </div>

        <div className="qs-surface p-5 lg:col-span-7">
          <div className="text-xs font-bold text-[#0891B2] dark:text-cyan-300">
            {isBn ? 'খেলার পরিসংখ্যান' : 'ASTRAVA EXPLORER TELEMETRY'}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#DCE9F7] bg-[#F3F8FF] p-3 dark:border-[#1B3763] dark:bg-[#07152C]">
              <div className="text-[11px] font-semibold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'সেরা অ্যাডভেঞ্চার' : 'Best Adventure'}
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-[#081D38] dark:text-white tabular-nums">
                {fmt(save.bestAdventureScore)}
              </div>
            </div>
            <div className="rounded-2xl border border-[#DCE9F7] bg-[#F3F8FF] p-3 dark:border-[#1B3763] dark:bg-[#07152C]">
              <div className="text-[11px] font-semibold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'শ্রাইন ও রিলিক' : 'Shrines & Relics'}
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {fmt(save.shrinesActivated.length)} · {fmt(save.collectedRelicIds.length)}/8
              </div>
            </div>
            <div className="rounded-2xl border border-[#DCE9F7] bg-[#F3F8FF] p-3 dark:border-[#1B3763] dark:bg-[#07152C]">
              <div className="text-[11px] font-semibold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'সেরা রেস ল্যাপ' : 'Best Glider Lap'}
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-[#1D4ED8] dark:text-cyan-300 tabular-nums">
                {save.bestRaceLapSec ? `${save.bestRaceLapSec.toFixed(1)}s` : '--'}
              </div>
            </div>
            <div className="rounded-2xl border border-[#DCE9F7] bg-[#F3F8FF] p-3 dark:border-[#1B3763] dark:bg-[#07152C]">
              <div className="text-[11px] font-semibold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'ধাঁধা সমাধান' : 'Puzzles Solved'}
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-violet-600 dark:text-violet-300 tabular-nums">
                {fmt(save.puzzlesSolved)}
              </div>
            </div>
            <div className="rounded-2xl border border-[#DCE9F7] bg-[#F3F8FF] p-3 dark:border-[#1B3763] dark:bg-[#07152C]">
              <div className="text-[11px] font-semibold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'ক্রিয়েটিভ স্থাপনা' : '3D Structures'}
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-[#0891B2] dark:text-cyan-300 tabular-nums">
                {fmt(save.creativeStructures.length)}
              </div>
            </div>
            <div className="rounded-2xl border border-[#DCE9F7] bg-[#F3F8FF] p-3 dark:border-[#1B3763] dark:bg-[#07152C]">
              <div className="text-[11px] font-semibold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'মহাকাশ পর্যবেক্ষণ' : 'Cosmos Observed'}
              </div>
              <div className="mt-0.5 text-lg font-extrabold text-teal-600 dark:text-teal-300 tabular-nums">
                {fmt(save.cosmosDiscovered.length)}/{fmt(COSMOS_NODES.length)}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gaming Sub-Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'worlds', bn: 'লস্ট কিংডম ও ওয়ার্ল্ড', en: 'Worlds & Kingdom', icon: Gamepad2 },
              { id: 'customize', bn: '৫টি চরিত্র, ৩ডি স্টুডিও ও গিয়ার', en: 'Heroes, 3D Rig & Inventory', icon: UserCheck },
              { id: 'profile', bn: 'প্রোফাইল, মিশন ও অর্জন', en: 'Profile, Missions & Awards', icon: Trophy },
              { id: 'settings', bn: 'সেটিংস ও সম্পর্কে', en: 'Settings & About', icon: Sliders },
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
                className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all sm:text-sm ${
                  active
                    ? 'bg-gradient-to-r from-[#1D4ED8] via-[#0891B2] to-[#6D28D9] text-white shadow-md'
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
          className="qs-btn-ghost min-h-[44px] px-3.5 py-2 text-xs font-bold"
        >
          {isBn ? 'English View' : 'বাংলা সংস্করণ'}
        </button>
      </div>

      {/* TAB 1: FLAGSHIP ASTRAVA: THE LOST KINGDOM + 6 REALMS */}
      {tab === 'worlds' && (
        <section className="space-y-5">
          {/* Featured Flagship Showcase */}
          <article className="relative overflow-hidden rounded-3xl border border-cyan-400/40 bg-gradient-to-r from-[#071836] via-[#0B2854] to-[#1D1E4F] p-6 text-white shadow-xl sm:p-7">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-extrabold tracking-widest text-cyan-300">
                  <Mountain className="h-4 w-4 text-emerald-400" />
                  <span>{isBn ? featuredWorld.badgeBn : featuredWorld.badgeEn}</span>
                  <span>·</span>
                  <span className="text-emerald-300">
                    {isBn ? featuredWorld.statusBn : featuredWorld.statusEn}
                  </span>
                </div>
                <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                  {isBn ? featuredWorld.titleBn : featuredWorld.titleEn}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-sky-100/90">
                  {isBn ? featuredWorld.subtitleBn : featuredWorld.subtitleEn}
                </p>
                <p className="mt-3 rounded-xl border border-cyan-400/25 bg-[#041024]/80 px-3.5 py-2 text-xs text-cyan-200">
                  {isBn ? featuredWorld.controlsHintBn : featuredWorld.controlsHintEn}
                </p>
              </div>
              <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
                <button
                  type="button"
                  onClick={() => {
                    gameSynth.unlock();
                    gameSynth.play('win');
                    onLaunchWorld('adventure', false);
                  }}
                  className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg hover:opacity-95"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {isBn ? 'দ্য লস্ট কিংডম শুরু করুন' : 'Enter Lost Kingdom'}
                </button>
                {hasSavedAdventure && (
                  <button
                    type="button"
                    onClick={() => {
                      gameSynth.unlock();
                      gameSynth.play('puzzle');
                      onLaunchWorld('adventure', true);
                    }}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-2xl border border-cyan-300/40 bg-[#081F44] px-5 py-2.5 text-xs font-bold text-cyan-100 hover:bg-[#0D2E63]"
                  >
                    {isBn ? 'চেকপয়েন্ট থেকে চালান' : 'Continue Checkpoint'}
                  </button>
                )}
              </div>
            </div>
          </article>

          {/* 6 Additional Connected Realms */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {secondaryWorlds.map((world) => (
              <article key={world.id} className="qs-surface flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                    <span>{isBn ? world.badgeBn : world.badgeEn}</span>
                    <span className="text-emerald-600 dark:text-emerald-300">
                      {isBn ? world.statusBn : world.statusEn}
                    </span>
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
                    onLaunchWorld(world.id, false);
                  }}
                  className="qs-btn-sapphire mt-4 min-h-[44px] w-full"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {isBn ? 'এই ওয়ার্ল্ড খেলুন' : 'Play Realm'}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 2: 3D CHARACTER STUDIO, ANIMATIONMIXER TESTER, 5 CAST HEROES & INVENTORY */}
      {tab === 'customize' && (
        <section className="space-y-6">
          <div className="qs-surface grid gap-6 p-5 sm:p-6 lg:grid-cols-12">
            {/* Left Column: Live 360° Rigged 3D Preview + AnimationMixer Clips + Voice */}
            <div className="flex flex-col gap-4 lg:col-span-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold text-[#081D38] dark:text-white">
                    {isBn ? '৩ডি স্কেলেটাল চরিত্র স্টুডিও' : '3D Rigged Character Studio'}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#4D6988] dark:text-[#9CB7D4]">
                    {isBn
                      ? '৩৬০° ঘুরিয়ে দেখুন, জুম করুন এবং AnimationMixer-এর সব এনিমেশন পরীক্ষা করুন।'
                      : 'Drag to orbit 360°, zoom closer, test AnimationMixer clips & voice lip-sync.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    gameSynth.play('ui');
                    updateAndSave((p) => ({
                      ...p,
                      selectedOutfit: activeHero.defaultOutfit,
                      selectedAccessory: activeHero.defaultAccessory,
                      customization: getDefaultCustomizationForCharacter(activeHero.id),
                    }));
                  }}
                  className="qs-btn-ghost shrink-0 px-2.5 py-1.5 text-[11px] font-bold"
                >
                  {isBn ? 'ডিফল্ট লুক' : 'Signature Look'}
                </button>
              </div>

              <div className="h-80 w-full">
                <QSCharacterPreview
                  characterId={save.selectedCharacter}
                  outfitId={save.selectedOutfit}
                  accessoryId={save.selectedAccessory}
                  customization={save.customization}
                  graphics={save.graphics}
                  animState={previewAnim}
                  expression={previewExpr}
                  interactiveControls={true}
                  reducedMotion={save.reducedMotion}
                  label={`${activeHero.codeName} · ${isBn ? activeHero.nameBn : activeHero.nameEn}`}
                  className="h-full w-full"
                />
              </div>

              {/* Voice Greeting & Live Lip-Sync Subtitle Box */}
              <div className="rounded-2xl border border-[#CEE1F6] bg-[#F3F8FF] p-3.5 dark:border-[#1B3763] dark:bg-[#07152C]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                    {isBn ? activeHero.voice.labelBn : activeHero.voice.labelEn}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        gameSynth.unlock();
                        const story = CHARACTER_STORIES[activeHero.id];
                        const line = isBn ? story.greetingBn : story.greetingEn;
                        setPreviewAnim('wave');
                        setPreviewExpr('happy');
                        characterVoice.speak(activeHero, line, {
                          enabled: save.voiceEnabled,
                          volume: save.voiceVolume,
                          lang: save.language,
                        });
                      }}
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1D4ED8] to-[#0891B2] px-3.5 py-1.5 text-xs font-bold text-white shadow-sm hover:opacity-95"
                    >
                      <Mic className="h-3.5 w-3.5" />
                      {isBn ? 'কণ্ঠ ও অভিবাদন শুনুন' : 'Play Voice Greeting'}
                    </button>
                    {voiceState.speaking && (
                      <button
                        type="button"
                        onClick={() => characterVoice.stop()}
                        className="inline-flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white"
                        aria-label="Stop Voice"
                      >
                        <Square className="h-3 w-3 fill-current" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-2.5 rounded-xl bg-white px-3 py-2 text-xs leading-relaxed text-[#143356] dark:bg-[#041026] dark:text-cyan-100">
                  <span className="font-bold text-[#0891B2] dark:text-cyan-300">
                    {isBn ? 'সাবটাইটেল: ' : 'Subtitle: '}
                  </span>
                  {voiceState.subtitle
                    ? voiceState.subtitle
                    : isBn
                      ? CHARACTER_STORIES[activeHero.id].greetingBn
                      : CHARACTER_STORIES[activeHero.id].greetingEn}
                </div>
              </div>

              {/* AnimationMixer Clip Tester */}
              <div className="rounded-2xl border border-[#CEE1F6] bg-[#F5FAFF] p-3.5 dark:border-[#1B3763] dark:bg-[#08172E]">
                <div className="mb-2 text-xs font-extrabold text-[#081D38] dark:text-white">
                  {isBn
                    ? `এনিমেশন সিস্টেম (${fmt(CHARACTER_ANIMATION_LIST.length)}টি ক্লিপ)`
                    : `${CHARACTER_ANIMATION_LIST.length} Rigged Animation Clips`}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CHARACTER_ANIMATION_LIST.map((anim) => (
                    <button
                      key={anim.id}
                      type="button"
                      onClick={() => {
                        gameSynth.play('ui');
                        setPreviewAnim(anim.id);
                      }}
                      className={`min-h-[32px] cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        previewAnim === anim.id
                          ? 'bg-[#0891B2] text-white'
                          : 'border border-[#D4E6F9] bg-white text-[#1E3B5C] hover:border-cyan-400 dark:border-[#1B3763] dark:bg-[#041026] dark:text-slate-200'
                      }`}
                    >
                      {isBn ? anim.labelBn : anim.labelEn}
                    </button>
                  ))}
                </div>
              </div>

              {/* 7 Facial Expressions */}
              <div className="rounded-2xl border border-[#CEE1F6] bg-[#F5FAFF] p-3.5 dark:border-[#1B3763] dark:bg-[#08172E]">
                <div className="mb-2 text-xs font-extrabold text-[#081D38] dark:text-white">
                  {isBn ? 'মুখভঙ্গি ও অভিব্যক্তি' : 'Facial Expressions'}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {CHARACTER_EXPRESSION_LIST.map((expr) => (
                    <button
                      key={expr.id}
                      type="button"
                      onClick={() => {
                        gameSynth.play('ui');
                        setPreviewExpr(expr.id);
                      }}
                      className={`min-h-[32px] cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-bold transition-colors ${
                        previewExpr === expr.id
                          ? 'bg-[#6D28D9] text-white'
                          : 'border border-[#D4E6F9] bg-white text-[#1E3B5C] hover:border-violet-400 dark:border-[#1B3763] dark:bg-[#041026] dark:text-slate-200'
                      }`}
                    >
                      {isBn ? expr.labelBn : expr.labelEn}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: 5 Original Main Characters Cast */}
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#081D38] dark:text-white">
                  {isBn
                    ? 'QS ASTRAVA-এর ৫ জন মূল চরিত্র (Cast)'
                    : '5 Original Main Characters'}
                </h2>
                <span className="text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                  {isBn
                    ? `অভিযানে পরিচিত: ${fmt(save.alliesMet.length)}/৪`
                    : `Allies Met: ${save.alliesMet.length}/4`}
                </span>
              </div>
              <div className="mt-4 grid gap-3.5 sm:grid-cols-2">
                {QS_CHARACTERS.map((char) => {
                  const selected = save.selectedCharacter === char.id;
                  const story = CHARACTER_STORIES[char.id];
                  const outfitSwatch =
                    QS_OUTFITS.find((o) => o.id === char.defaultOutfit)?.cssSwatch ??
                    'linear-gradient(135deg, #1D4ED8, #38BDF8)';
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => {
                        gameSynth.unlock();
                        gameSynth.play('ui');
                        setPreviewAnim('idle_signature');
                        updateAndSave((p) => ({
                          ...p,
                          selectedCharacter: char.id as CharacterId,
                          selectedOutfit: char.defaultOutfit,
                          selectedAccessory: char.defaultAccessory,
                          customization: getDefaultCustomizationForCharacter(char.id),
                        }));
                      }}
                      className={`flex cursor-pointer flex-col justify-between rounded-2xl border p-4 text-left transition-all ${
                        selected
                          ? 'border-[#0891B2] bg-[#E8F4FE] shadow-md dark:border-cyan-400 dark:bg-[#0E274D]'
                          : 'border-[#CEE1F6] bg-[#F5FAFF] hover:border-cyan-400 dark:border-[#1B3763] dark:bg-[#08172E]'
                      }`}
                    >
                      <div className="flex gap-3">
                        <div
                          className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl font-display text-lg font-extrabold text-white shadow-md ring-2 ring-cyan-400/40"
                          style={{ background: outfitSwatch }}
                        >
                          {char.codeName.slice(0, 2)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-extrabold tracking-wider text-[#0891B2] dark:text-cyan-300">
                              {char.codeName} · {isBn ? char.originBn : char.originEn}
                            </span>
                            {selected && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                                <Check className="h-3.5 w-3.5" />
                                {isBn ? 'সক্রিয়' : 'Active'}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 text-base font-extrabold text-[#081D38] dark:text-white">
                            {isBn ? char.nameBn : char.nameEn}
                          </div>
                          <div className="mt-0.5 text-xs font-bold text-[#1D4ED8] dark:text-cyan-200">
                            {isBn ? char.roleBn : char.roleEn}
                          </div>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#355678] dark:text-[#A9C2DD]">
                            {isBn ? char.backstoryBn : char.backstoryEn}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2.5 space-y-1.5">
                        <div className="rounded-lg bg-white/80 px-2.5 py-1.5 text-[11px] text-[#355678] dark:bg-[#041026] dark:text-sky-200">
                          <strong>{isBn ? 'স্বভাব: ' : 'Trait: '}</strong>
                          {isBn ? char.personalityBn : char.personalityEn}
                        </div>
                        <div className="text-[11px] text-[#4D6988] dark:text-[#9CB7D4]">
                          <strong>{isBn ? 'সিগনেচার মুভ: ' : 'Signature: '}</strong>
                          {isBn ? char.idleBehaviorBn : char.idleBehaviorEn}
                        </div>
                        <div className="text-[11px] text-[#4D6988] dark:text-[#9CB7D4]">
                          <strong>{isBn ? 'লক্ষ্য: ' : 'Goal: '}</strong>
                          {isBn ? story.objectiveBn : story.objectiveEn}
                        </div>
                      </div>
                      <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5 shrink-0" />
                        <span>{isBn ? char.abilityBn : char.abilityEn}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Customization Workshop + Inventory & Upgrades */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="qs-surface space-y-5 p-6">
              <h3 className="text-base font-extrabold text-[#081D38] dark:text-white">
                {isBn
                  ? 'চুল/হেডওয়্যার, পোশাক, জুতা ও ব্যাকপ্যাক কাস্টমাইজেশন'
                  : 'Hairstyle, Outfit Silhouette, Footwear, Backpack & Gear'}
              </h3>

              {/* Color Swatches */}
              <div>
                <div className="mb-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                  {isBn ? 'পোশাকের রঙ থিম' : 'Color Palette'}
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {QS_OUTFITS.map((out) => (
                    <button
                      key={out.id}
                      type="button"
                      onClick={() => {
                        gameSynth.play('ui');
                        updateAndSave((p) => ({ ...p, selectedOutfit: out.id as OutfitThemeId }));
                      }}
                      className={`flex min-h-[64px] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 ${
                        save.selectedOutfit === out.id
                          ? 'border-cyan-500 bg-[#E6F4FE] dark:bg-[#0E274D]'
                          : 'border-[#CEE1F6] bg-[#F5FAFF] dark:border-[#1B3763] dark:bg-[#08172E]'
                      }`}
                    >
                      <span
                        className="h-7 w-7 rounded-full ring-2 ring-white/40"
                        style={{ background: out.cssSwatch }}
                      />
                      <span className="text-center text-[10px] font-bold text-[#081D38] dark:text-slate-100">
                        {isBn ? out.labelBn : out.labelEn}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Hairstyles / Modest Hijab */}
              <div>
                <div className="mb-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                  {isBn ? 'চুলের স্টাইল ও শালীন হেডওয়্যার' : 'Hairstyle & Modest Headwear'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {QS_HAIRSTYLES.map((hs) => (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => {
                        gameSynth.play('ui');
                        updateAndSave((p) => ({
                          ...p,
                          customization: {
                            ...p.customization,
                            hairStyle: hs.id as HairStyleId,
                          },
                        }));
                      }}
                      className={`min-h-[40px] cursor-pointer rounded-xl border px-3 py-2 text-left text-xs font-bold ${
                        save.customization.hairStyle === hs.id
                          ? 'border-cyan-500 bg-[#1D4ED8] text-white'
                          : 'border-[#CEE1F6] bg-[#F5FAFF] text-[#113054] dark:border-[#1B3763] dark:bg-[#08172E] dark:text-slate-200'
                      }`}
                    >
                      {isBn ? hs.bn : hs.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Outfit Silhouette */}
              <div>
                <div className="mb-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                  {isBn ? 'পোশাকের গঠন (Silhouette)' : 'Outfit Style'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {QS_OUTFIT_STYLES.map((os) => (
                    <button
                      key={os.id}
                      type="button"
                      onClick={() => {
                        gameSynth.play('ui');
                        updateAndSave((p) => ({
                          ...p,
                          customization: {
                            ...p.customization,
                            outfitStyle: os.id as OutfitStyleId,
                          },
                        }));
                      }}
                      className={`min-h-[40px] cursor-pointer rounded-xl border px-3 py-2 text-left text-xs font-bold ${
                        save.customization.outfitStyle === os.id
                          ? 'border-cyan-500 bg-[#0891B2] text-white'
                          : 'border-[#CEE1F6] bg-[#F5FAFF] text-[#113054] dark:border-[#1B3763] dark:bg-[#08172E] dark:text-slate-200'
                      }`}
                    >
                      {isBn ? os.bn : os.en}
                    </button>
                  ))}
                </div>
              </div>

              {/* Footwear & Backpack */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                    {isBn ? 'জুতা' : 'Footwear'}
                  </div>
                  <div className="space-y-1.5">
                    {QS_SHOE_STYLES.map((sh) => (
                      <button
                        key={sh.id}
                        type="button"
                        onClick={() => {
                          gameSynth.play('ui');
                          updateAndSave((p) => ({
                            ...p,
                            customization: {
                              ...p.customization,
                              shoeStyle: sh.id as ShoeStyleId,
                            },
                          }));
                        }}
                        className={`min-h-[38px] w-full cursor-pointer rounded-xl border px-3 py-1.5 text-left text-xs font-bold ${
                          save.customization.shoeStyle === sh.id
                            ? 'border-emerald-500 bg-emerald-600 text-white'
                            : 'border-[#CEE1F6] bg-[#F5FAFF] text-[#113054] dark:border-[#1B3763] dark:bg-[#08172E] dark:text-slate-200'
                        }`}
                      >
                        {isBn ? sh.bn : sh.en}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="mb-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                    {isBn ? 'ব্যাকপ্যাক' : 'Backpack'}
                  </div>
                  <div className="space-y-1.5">
                    {QS_BACKPACK_STYLES.map((bp) => (
                      <button
                        key={bp.id}
                        type="button"
                        onClick={() => {
                          gameSynth.play('ui');
                          updateAndSave((p) => ({
                            ...p,
                            customization: {
                              ...p.customization,
                              backpackStyle: bp.id as BackpackStyleId,
                            },
                          }));
                        }}
                        className={`min-h-[38px] w-full cursor-pointer rounded-xl border px-3 py-1.5 text-left text-xs font-bold ${
                          save.customization.backpackStyle === bp.id
                            ? 'border-cyan-500 bg-[#1D4ED8] text-white'
                            : 'border-[#CEE1F6] bg-[#F5FAFF] text-[#113054] dark:border-[#1B3763] dark:bg-[#08172E] dark:text-slate-200'
                        }`}
                      >
                        {isBn ? bp.bn : bp.en}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Accessories */}
              <div>
                <div className="mb-2 text-xs font-bold text-[#0891B2] dark:text-cyan-300">
                  {isBn ? 'গ্যাজেট ও অ্যাক্সেসরি' : 'Accessories'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {QS_ACCESSORIES.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        gameSynth.play('ui');
                        updateAndSave((p) => ({ ...p, selectedAccessory: acc.id as AccessoryId }));
                      }}
                      className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-xs font-bold ${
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
            </div>

            {/* Right Card: Inventory + Gear Upgrades + Story Chapters */}
            <div className="space-y-6">
              <div className="qs-surface p-6">
                <h3 className="flex items-center gap-2 text-base font-extrabold text-[#081D38] dark:text-white">
                  <Backpack className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" />
                  {isBn ? 'অভিযাত্রীর ইনভেন্টরি (Inventory)' : 'Explorer Inventory'}
                </h3>
                <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                  {QS_INVENTORY_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[#D4E6F9] bg-[#F3F8FF] p-3 dark:border-[#1B3763] dark:bg-[#08172E]"
                    >
                      <div className="text-xs font-extrabold text-[#081D38] dark:text-white">
                        {isBn ? item.nameBn : item.nameEn}
                      </div>
                      <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
                        {isBn ? item.categoryBn : item.categoryEn}
                      </div>
                      <p className="mt-1 text-[11px] leading-relaxed text-[#4D6988] dark:text-[#9CB7D4]">
                        {isBn ? item.descBn : item.descEn}
                      </p>
                    </div>
                  ))}
                </div>

                <h3 className="mt-6 text-base font-extrabold text-[#081D38] dark:text-white">
                  {isBn ? 'গিয়ার ও ক্ষমতা আপগ্রেড' : 'Gear & Ability Upgrades'}
                </h3>
                <div className="mt-3 space-y-3">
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
                          className={`min-h-[44px] shrink-0 rounded-xl px-3.5 py-2 text-xs font-bold tabular-nums ${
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

              {/* Interconnected Story Chapters */}
              <div className="qs-surface p-6">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-[#0891B2] dark:text-cyan-300" />
                    <h3 className="text-base font-extrabold text-[#081D38] dark:text-white">
                      {isBn ? 'আস্ত্রাভা চরিত্রগুলোর গল্প' : 'Astrava Cast Storyline'}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-300">
                    <Users className="h-3.5 w-3.5" />
                    {fmt(save.alliesMet.length)}/{fmt(4)}
                  </span>
                </div>
                <div className="mt-3 space-y-2.5">
                  {INTERCONNECTED_STORY_CHAPTERS.map((ch) => {
                    const unlocked = save.unlockedStoryBeats.includes(ch.id);
                    return (
                      <div
                        key={ch.id}
                        className={`rounded-2xl border p-3.5 ${
                          unlocked
                            ? 'border-emerald-400/50 bg-emerald-50/70 dark:border-emerald-500/40 dark:bg-emerald-950/25'
                            : 'border-[#D4E6F9] bg-[#F3F8FF] dark:border-[#1B3763] dark:bg-[#08172E]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#081D38] dark:text-white">
                            {isBn ? ch.titleBn : ch.titleEn}
                          </span>
                          <span className="text-[11px] font-bold text-[#0891B2] dark:text-cyan-300">
                            {unlocked
                              ? isBn
                                ? 'উন্মুক্ত'
                                : 'Unlocked'
                              : isBn
                                ? 'রাজ্যে সাক্ষাৎ করুন'
                                : 'Meet allies in Kingdom'}
                          </span>
                        </div>
                        <p className="mt-1 flex items-start gap-1.5 text-xs leading-relaxed text-[#355678] dark:text-[#A9C2DD]">
                          <MessageSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-500" />
                          <span>{isBn ? ch.dialogueBn : ch.dialogueEn}</span>
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: PLAYER PROFILE, MISSIONS & ACHIEVEMENTS */}
      {tab === 'profile' && (
        <section className="space-y-6">
          <div className="qs-surface grid gap-4 p-6 sm:grid-cols-4">
            <div>
              <div className="text-xs font-bold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'অভিযাত্রী ও লেভেল' : 'Explorer & Level'}
              </div>
              <div className="mt-1 text-xl font-extrabold text-[#081D38] dark:text-white">
                {save.playerName} · Lv {fmt(levelInfo.level)}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'মোট আস্ত্রাভা পয়েন্ট' : 'Astrava Points'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-[#1D4ED8] dark:text-cyan-300 tabular-nums">
                {fmt(save.noorPoints)}
              </div>
            </div>
            <div>
              <div className="text-xs font-bold text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn ? 'শ্রাইন, অরব ও রিলিক' : 'Shrines, Orbs & Relics'}
              </div>
              <div className="mt-1 text-2xl font-extrabold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {fmt(save.shrinesActivated.length)} ·{' '}
                {fmt(save.totalCollectedOrbs + save.relicsFound)}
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
                      className={`min-h-[44px] shrink-0 rounded-xl px-4 py-2 text-xs font-bold ${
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

      {/* TAB 4: SETTINGS, INDEPENDENT AUDIO MIXER & ABOUT QS ASTRAVA */}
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
                    className={`min-h-[44px] cursor-pointer rounded-xl py-2.5 text-xs font-bold capitalize ${
                      save.graphics === q ? 'bg-[#0891B2] text-white' : 'qs-btn-ghost'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-xs text-[#4D6988] dark:text-[#9CB7D4]">
                {isBn
                  ? 'মোবাইলে মসৃণ পারফরম্যান্সের জন্য Low বা Medium গ্রাফিক্স নির্বাচন করুন।'
                  : 'Select Low or Medium for optimal battery & thermal stability on mobile devices.'}
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2">
                {(['follow', 'wide', 'cinematic'] as CameraMode[]).map((cm) => (
                  <button
                    key={cm}
                    type="button"
                    onClick={() => updateAndSave((p) => ({ ...p, cameraMode: cm }))}
                    className={`min-h-[44px] cursor-pointer rounded-xl py-2.5 text-xs font-bold capitalize ${
                      save.cameraMode === cm ? 'bg-[#6D28D9] text-white' : 'qs-btn-ghost'
                    }`}
                  >
                    {cm}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {/* SFX Volume */}
              <div className="rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] px-4 py-3 dark:border-[#1B3763] dark:bg-[#08172E]">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#081D38] dark:text-white">
                    {save.sfxEnabled ? (
                      <Volume2 className="h-4 w-4 text-cyan-500" />
                    ) : (
                      <VolumeX className="h-4 w-4 text-slate-400" />
                    )}
                    {isBn ? 'সাউন্ড এফেক্ট (SFX)' : 'Sound Effects'}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateAndSave((p) => ({ ...p, sfxEnabled: !p.sfxEnabled }))}
                    className="cursor-pointer text-xs font-extrabold text-[#0891B2] dark:text-cyan-300"
                  >
                    {save.sfxEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={save.sfxVolume}
                    onChange={(e) =>
                      updateAndSave((p) => ({ ...p, sfxVolume: Number(e.target.value) }))
                    }
                    className="h-1.5 flex-1 accent-cyan-500"
                    aria-label="SFX Volume"
                  />
                  <span className="text-[11px] font-bold tabular-nums text-[#081D38] dark:text-white">
                    {Math.round(save.sfxVolume * 100)}%
                  </span>
                </div>
              </div>

              {/* Music & Nature Ambient */}
              <div className="rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] px-4 py-3 dark:border-[#1B3763] dark:bg-[#08172E]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#081D38] dark:text-white">
                    <Compass className="h-4 w-4 text-emerald-500" />
                    {isBn ? 'সুর ও প্রকৃতির শব্দ' : 'Music & Nature Ambient'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => updateAndSave((p) => ({ ...p, musicEnabled: !p.musicEnabled }))}
                      className="cursor-pointer text-xs font-extrabold text-[#0891B2] dark:text-cyan-300"
                    >
                      {isBn ? 'সুর:' : 'Music:'} {save.musicEnabled ? 'ON' : 'OFF'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateAndSave((p) => ({ ...p, ambientEnabled: !p.ambientEnabled }))
                      }
                      className="cursor-pointer text-xs font-extrabold text-emerald-600 dark:text-emerald-300"
                    >
                      {isBn ? 'বাতাস:' : 'Wind:'} {save.ambientEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={save.musicVolume}
                    onChange={(e) =>
                      updateAndSave((p) => ({ ...p, musicVolume: Number(e.target.value) }))
                    }
                    className="h-1.5 flex-1 accent-emerald-500"
                    aria-label="Music Volume"
                  />
                  <span className="text-[11px] font-bold tabular-nums text-[#081D38] dark:text-white">
                    {Math.round(save.musicVolume * 100)}%
                  </span>
                </div>
              </div>

              {/* Character Voice */}
              <div className="rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] px-4 py-3 dark:border-[#1B3763] dark:bg-[#08172E]">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 text-xs font-bold text-[#081D38] dark:text-white">
                    <Mic className="h-4 w-4 text-[#0891B2] dark:text-cyan-400" />
                    {isBn ? 'চরিত্রের ভয়েস ও সংলাপ' : 'Character Voice & Dialogue'}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateAndSave((p) => ({ ...p, voiceEnabled: !p.voiceEnabled }))}
                    className="cursor-pointer text-xs font-extrabold text-[#0891B2] dark:text-cyan-300"
                  >
                    {save.voiceEnabled ? 'ON' : 'OFF'}
                  </button>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={save.voiceVolume}
                    onChange={(e) =>
                      updateAndSave((p) => ({ ...p, voiceVolume: Number(e.target.value) }))
                    }
                    className="h-1.5 flex-1 accent-cyan-500"
                    aria-label="Character Voice Volume"
                  />
                  <span className="text-[11px] font-bold tabular-nums text-[#081D38] dark:text-white">
                    {Math.round(save.voiceVolume * 100)}%
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => updateAndSave((p) => ({ ...p, showFps: !p.showFps }))}
                  className="flex min-h-[46px] cursor-pointer items-center justify-between rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] px-4 py-3 text-xs font-bold dark:border-[#1B3763] dark:bg-[#08172E]"
                >
                  <span className="flex items-center gap-1.5">
                    <Activity className="h-4 w-4 text-blue-500" />
                    {isBn ? 'FPS মিটার' : 'FPS Monitor'}
                  </span>
                  <span>{save.showFps ? 'ON' : 'OFF'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => updateAndSave((p) => ({ ...p, reducedMotion: !p.reducedMotion }))}
                  className="flex min-h-[46px] cursor-pointer items-center justify-between rounded-2xl border border-[#D4E6F9] bg-[#F3F8FF] px-4 py-3 text-xs font-bold dark:border-[#1B3763] dark:bg-[#08172E]"
                >
                  <span className="flex items-center gap-1.5">
                    <Wind className="h-4 w-4 text-teal-500" />
                    {isBn ? 'কম এনিমেশন' : 'Reduced Motion'}
                  </span>
                  <span>{save.reducedMotion ? 'ON' : 'OFF'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!confirmReset) {
                    setConfirmReset(true);
                    window.setTimeout(() => setConfirmReset(false), 3200);
                    return;
                  }
                  setConfirmReset(false);
                  gameSynth.play('taubah');
                  const fresh = defaultSaveState();
                  setSave(fresh);
                  persistGameSave(fresh);
                }}
                className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-700 hover:bg-rose-100 dark:border-rose-500/40 dark:bg-rose-950/50 dark:text-rose-200"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                {confirmReset
                  ? isBn
                    ? 'নিশ্চিত করতে আবার চাপুন'
                    : 'Tap Again to Confirm Reset'
                  : isBn
                    ? 'গেম প্রগ্রেস রিসেট করুন'
                    : 'Reset Game Save'}
              </button>
            </div>
          </div>

          <div className="qs-surface space-y-2 p-6">
            <div className="flex items-center gap-2 text-sm font-extrabold text-[#1D4ED8] dark:text-cyan-300">
              <Info className="h-4 w-4" />
              QS ASTRAVA — BEYOND THE LIMITS
            </div>
            <p className="text-xs leading-relaxed text-[#355678] dark:text-[#A9C2DD]">
              {isBn
                ? 'QS ASTRAVA ক্বালবে সালীম অ্যাপের ভেতরেই তৈরি একটি সম্পূর্ণ WebGL2/Three.js ৩ডি অ্যাডভেঞ্চার গেমিং প্ল্যাটফর্ম। এটি ক্বালবে সালীমের কোরআন, নামাজ ও ডায়েরি Vault-কে সম্পূর্ণ অক্ষত রেখে আলাদা localStorage স্কিমা (v5)-এ গেমের সেভ সংরক্ষণ করে।'
                : 'QS ASTRAVA — BEYOND THE LIMITS runs natively in Three.js WebGL2 inside Qalbe Salim with skeletal AnimationMixer characters, heightmap terrain, instanced forests, water & waterfall mist, and isolated localStorage persistence (schema v5).'}
            </p>
            <div className="flex items-center gap-2 pt-1 text-[11px] font-semibold text-[#4D6988] dark:text-cyan-300/80">
              <Cpu className="h-3.5 w-3.5" />
              {isBn
                ? 'ইঞ্জিন: React 18 · TypeScript · Three.js Skeletal AnimationMixer · Web Audio Synth'
                : 'Engine: React 18 · TypeScript · Three.js Skeletal AnimationMixer · Web Audio Synth'}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
