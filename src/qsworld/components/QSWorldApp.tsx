import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Hammer,
  Heart,
  Home,
  RotateCcw,
  Trash2,
  Trophy,
  Undo2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  AccessoryId,
  CharacterId,
  CreativeProp,
  CreativePropKind,
  GameModeId,
  LiveSessionStats,
  OutfitThemeId,
  PlayerSaveState,
} from '../types';
import {
  defaultSaveState,
  getLevelFromPoints,
  loadGameSave,
  persistGameSave,
  QS_UPGRADES,
  QS_WORLDS,
  toBnNumber,
} from '../storage/gameSave';
import { COSMOS_NODES } from '../data/worldContent';
import { gameSynth } from '../audio/soundSynth';
import { QSViewport, VirtualInputState } from './QSViewport';
import { HubOverlayTab, QSHubMenus } from './QSHubMenus';

interface QSWorldAppProps {
  initialMode?: GameModeId;
  onExitToGamingHome: () => void;
  onExitToCompanion: () => void;
}

const INITIAL_STATS: LiveSessionStats = {
  mode: 'adventure',
  sessionScore: 0,
  hearts: 3,
  maxHearts: 3,
  speedKmh: 0,
  lap: 1,
  totalLaps: 3,
  lapTimeSec: 0,
  puzzleStep: 0,
  puzzleTotal: 3,
  creativeCount: 3,
  combo: 0,
  chapterBn: 'অধ্যায় ১ · ভোরের উপত্যকা',
  chapterEn: 'Chapter 1 · Dawn Trail',
  promptBn: null,
  promptEn: null,
  trapped: false,
  victory: false,
};

const CREATIVE_PIECES: { id: CreativePropKind; bn: string; en: string }[] = [
  { id: 'arch', bn: 'খিলান', en: 'Arch' },
  { id: 'pavilion', bn: 'গম্বুজ মণ্ডপ', en: 'Pavilion' },
  { id: 'fountain', bn: 'ফোয়ারা', en: 'Fountain' },
  { id: 'lantern', bn: 'লণ্ঠন', en: 'Lantern' },
  { id: 'tree', bn: 'গাছ', en: 'Tree' },
];

const CREATIVE_COLORS = ['#06B6D4', '#1D4ED8', '#059669', '#6D28D9'];

export const QSWorldApp: React.FC<QSWorldAppProps> = ({
  initialMode = 'adventure',
  onExitToGamingHome,
  onExitToCompanion,
}) => {
  const [save, setSave] = useState<PlayerSaveState>(() => loadGameSave());
  const [mode, setMode] = useState<GameModeId>(initialMode);
  const [overlay, setOverlay] = useState<HubOverlayTab>('none');
  const [stats, setStats] = useState<LiveSessionStats>(INITIAL_STATS);
  const [restartNonce, setRestartNonce] = useState(0);
  const [dockOpen, setDockOpen] = useState(true);
  const [inspectedCosmosId, setInspectedCosmosId] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState('QS-7429');
  const [roomCopied, setRoomCopied] = useState(false);

  const [creativeKind, setCreativeKind] = useState<CreativePropKind>('arch');
  const [creativeColor, setCreativeColor] = useState<string>('#06B6D4');

  const virtualInputRef = useRef<VirtualInputState>({
    moveX: 0,
    moveY: 0,
    jumpQueued: false,
    laneDelta: 0,
    placeQueued: false,
  });

  const isBn = save.language === 'bn';
  const fmt = useCallback((n: number | string) => (isBn ? toBnNumber(n) : String(n)), [isBn]);

  useEffect(() => {
    persistGameSave(save);
    gameSynth.configure(save.sfxEnabled, save.musicEnabled);
  }, [save]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'KeyH') {
        setDockOpen((prev) => !prev);
      } else if (e.code === 'Escape') {
        setOverlay('none');
        setInspectedCosmosId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const updateSave = useCallback((updater: (prev: PlayerSaveState) => PlayerSaveState) => {
    setSave((prev) => {
      const next = updater(prev);
      const unlocked = new Set(next.unlockedAchievements);
      let bonus = 0;
      if (next.noorPoints >= 200 && !unlocked.has('ach_first_steps')) {
        unlocked.add('ach_first_steps');
        bonus += 75;
      }
      if (next.relicsFound >= 4 && !unlocked.has('ach_relic_hunter')) {
        unlocked.add('ach_relic_hunter');
        bonus += 100;
      }
      if (next.racesCompleted >= 1 && !unlocked.has('ach_racer')) {
        unlocked.add('ach_racer');
        bonus += 125;
      }
      if (next.creativeStructures.length >= 5 && !unlocked.has('ach_architect')) {
        unlocked.add('ach_architect');
        bonus += 150;
      }
      if (unlocked.size !== next.unlockedAchievements.length) {
        return {
          ...next,
          noorPoints: next.noorPoints + bonus,
          unlockedAchievements: Array.from(unlocked),
        };
      }
      return next;
    });
  }, []);

  const handleCollectPoints = useCallback(
    (amount: number, source: 'orb' | 'relic' | 'puzzle' | 'race' | 'npc') => {
      updateSave((prev) => ({
        ...prev,
        noorPoints: prev.noorPoints + amount,
        totalCollectedOrbs:
          source === 'orb' ? prev.totalCollectedOrbs + 1 : prev.totalCollectedOrbs,
        relicsFound: source === 'relic' ? prev.relicsFound + 1 : prev.relicsFound,
        puzzlesSolved: source === 'puzzle' ? prev.puzzlesSolved + 1 : prev.puzzlesSolved,
      }));
    },
    [updateSave]
  );

  const handleInspectCosmos = useCallback(
    (cosmosId: string) => {
      setInspectedCosmosId(cosmosId);
      updateSave((prev) =>
        prev.cosmosDiscovered.includes(cosmosId)
          ? prev
          : { ...prev, cosmosDiscovered: [...prev.cosmosDiscovered, cosmosId] }
      );
    },
    [updateSave]
  );

  const handleMeetNpc = useCallback(
    (npcId: string) => {
      updateSave((prev) => {
        if (prev.npcMet.includes(npcId)) return prev;
        return {
          ...prev,
          noorPoints: prev.noorPoints + 35,
          npcMet: [...prev.npcMet, npcId],
        };
      });
    },
    [updateSave]
  );

  const handleRaceFinish = useCallback(
    (lapTimeSec: number) => {
      updateSave((prev) => ({
        ...prev,
        racesCompleted: prev.racesCompleted + 1,
        bestRaceLapSec:
          prev.bestRaceLapSec === null ? lapTimeSec : Math.min(prev.bestRaceLapSec, lapTimeSec),
      }));
    },
    [updateSave]
  );

  const handlePlaceCreativeProp = useCallback(
    (prop: CreativeProp) => {
      updateSave((prev) => ({
        ...prev,
        creativeStructures: [...prev.creativeStructures.slice(-39), prop],
      }));
    },
    [updateSave]
  );

  const handleUndoCreativeProp = () => {
    gameSynth.play('ui');
    updateSave((prev) => ({
      ...prev,
      creativeStructures: prev.creativeStructures.slice(0, -1),
    }));
  };

  const handleClearCreativeProps = () => {
    gameSynth.play('ui');
    updateSave((prev) => ({
      ...prev,
      creativeStructures: [],
    }));
  };

  const handlePurchaseUpgrade = useCallback(
    (upgradeId: 'lantern' | 'boots' | 'shield') => {
      const def = QS_UPGRADES.find((u) => u.id === upgradeId);
      if (!def) return;
      updateSave((prev) => {
        const cur = prev.upgrades[upgradeId];
        if (cur >= def.maxLevel) return prev;
        const cost = def.baseCost * cur;
        if (prev.noorPoints < cost) return prev;
        gameSynth.play('win');
        return {
          ...prev,
          noorPoints: prev.noorPoints - cost,
          upgrades: {
            ...prev.upgrades,
            [upgradeId]: cur + 1,
          },
        };
      });
    },
    [updateSave]
  );

  const handleClaimQuest = useCallback(
    (questId: string, reward: number) => {
      gameSynth.play('win');
      updateSave((prev) => {
        if (prev.claimedQuests.includes(questId)) return prev;
        return {
          ...prev,
          noorPoints: prev.noorPoints + reward,
          claimedQuests: [...prev.claimedQuests, questId],
        };
      });
    },
    [updateSave]
  );

  const handleSelectMode = useCallback((nextMode: GameModeId) => {
    gameSynth.play('ui');
    setInspectedCosmosId(null);
    setMode(nextMode);
    setRestartNonce((n) => n + 1);
  }, []);

  const handleRetryRestart = useCallback(() => {
    gameSynth.unlock();
    gameSynth.play('taubah');
    setRestartNonce((n) => n + 1);
  }, []);

  const handleCycleCamera = useCallback(() => {
    gameSynth.play('ui');
    setSave((prev) => {
      const order: PlayerSaveState['cameraMode'][] = ['follow', 'wide', 'cinematic'];
      const next = order[(order.indexOf(prev.cameraMode) + 1) % order.length];
      return { ...prev, cameraMode: next };
    });
  }, []);

  const currentWorld = useMemo(
    () => QS_WORLDS.find((w) => w.id === mode) ?? QS_WORLDS[0],
    [mode]
  );
  const inspectedCosmos = useMemo(
    () => COSMOS_NODES.find((c) => c.id === inspectedCosmosId) ?? null,
    [inspectedCosmosId]
  );
  const levelInfo = useMemo(() => getLevelFromPoints(save.noorPoints), [save.noorPoints]);

  const setMoveDir = (x: number, y: number) => {
    gameSynth.unlock();
    virtualInputRef.current.moveX = x;
    virtualInputRef.current.moveY = y;
  };

  const generateNewRoomCode = () => {
    gameSynth.play('ui');
    const code = `QS-${Math.floor(1000 + Math.random() * 9000)}`;
    setRoomCode(code);
    setRoomCopied(false);
  };

  const copyRoomCode = () => {
    gameSynth.play('ui');
    try {
      void navigator.clipboard.writeText(roomCode);
      setRoomCopied(true);
      window.setTimeout(() => setRoomCopied(false), 1800);
    } catch {
      setRoomCopied(true);
    }
  };

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#040E1F] text-slate-100 select-none">
      {/* Top Bar */}
      <header className="z-40 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-cyan-500/25 bg-[#06162D] px-3 sm:px-5">
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              gameSynth.play('ui');
              onExitToGamingHome();
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-[#0B2244] px-2.5 py-1.5 text-xs font-bold text-cyan-200 hover:border-cyan-400 hover:text-white"
            title={isBn ? 'গেমিং হোম' : 'Gaming Home'}
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isBn ? 'গেমিং হোম' : 'Game Home'}</span>
          </button>
          <span className="font-display text-sm font-extrabold tracking-wide text-white whitespace-nowrap">
            QS WORLD
          </span>
        </div>

        <nav className="flex items-center gap-1 sm:gap-1.5" aria-label="QS World Menu">
          {(
            [
              { id: 'worlds', bn: 'ওয়ার্ল্ড', en: 'Worlds' },
              { id: 'characters', bn: 'চরিত্র', en: 'Hero' },
              { id: 'quests', bn: 'মিশন', en: 'Quests' },
              { id: 'settings', bn: 'সেটিংস', en: 'Settings' },
            ] as const
          ).map((t) => {
            const active = overlay === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  gameSynth.unlock();
                  gameSynth.play('ui');
                  setOverlay((cur) => (cur === t.id ? 'none' : t.id));
                }}
                className={`cursor-pointer whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors sm:px-3 ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                    : 'bg-[#0B2244] text-slate-200 hover:bg-[#102E5C]'
                }`}
              >
                {isBn ? t.bn : t.en}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              gameSynth.unlock();
              setSave((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }));
            }}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-slate-600/70 bg-[#0B2244] text-cyan-300 hover:border-cyan-400"
            aria-label="Toggle Sound"
          >
            {save.sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => {
              gameSynth.play('ui');
              onExitToCompanion();
            }}
            className="flex cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-700/85 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 sm:px-3"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{isBn ? 'ক্বালবে সালীম' : 'Main App'}</span>
          </button>
        </div>
      </header>

      {/* Main 3D Playable Viewport Stage */}
      <main className="relative flex-1 overflow-hidden">
        <QSViewport
          save={save}
          mode={mode}
          restartNonce={restartNonce}
          selectedCreativeKind={creativeKind}
          selectedCreativeColor={creativeColor}
          virtualInputRef={virtualInputRef}
          onStatsChange={setStats}
          onCollectPoints={handleCollectPoints}
          onInspectCosmos={handleInspectCosmos}
          onMeetNpc={handleMeetNpc}
          onRaceFinish={handleRaceFinish}
          onPlaceCreativeProp={handlePlaceCreativeProp}
        />

        {/* Top-Left HUD Readout (Zero backdrop-blur) */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-wrap items-center gap-2 sm:left-4 sm:top-4">
          <div className="flex items-center gap-3 rounded-xl border border-cyan-400/30 bg-[#06162D]/92 px-3.5 py-2 shadow-lg">
            <div>
              <div className="text-[10px] font-bold tracking-wider text-cyan-300">
                {isBn ? 'নূর পয়েন্ট' : 'Noor Points'}
              </div>
              <div className="text-base font-extrabold text-white tabular-nums">
                {fmt(save.noorPoints)}
              </div>
            </div>
            <div className="h-7 w-px bg-slate-600/70" />
            <div>
              <div className="text-[10px] font-bold tracking-wider text-emerald-300">
                {isBn ? stats.chapterBn : stats.chapterEn}
              </div>
              <div className="text-xs font-bold text-slate-200 tabular-nums">
                Lv {fmt(levelInfo.level)} · +{fmt(stats.sessionScore)}
              </div>
            </div>
          </div>

          {mode === 'adventure' && (
            <div
              className="flex items-center gap-1 rounded-xl border border-cyan-400/30 bg-[#06162D]/92 px-3 py-2 shadow-lg"
              aria-label="Shields"
            >
              {Array.from({ length: stats.maxHearts }).map((_, idx) => {
                const full = idx < stats.hearts;
                return (
                  <Heart
                    key={idx}
                    className={`h-4 w-4 ${
                      full ? 'fill-emerald-400 text-emerald-400' : 'text-slate-600'
                    }`}
                  />
                );
              })}
            </div>
          )}
        </div>

        {/* Top-Right Mode Metrics + Restart */}
        <div className="absolute right-3 top-3 z-20 flex items-center gap-2 sm:right-4 sm:top-4">
          <div className="rounded-xl border border-cyan-400/30 bg-[#06162D]/92 px-3.5 py-2 text-right shadow-lg">
            <div className="text-[10px] font-bold tracking-wider text-cyan-300">
              {isBn ? currentWorld.badgeBn : currentWorld.badgeEn}
            </div>
            <div className="text-xs font-extrabold text-white tabular-nums">
              {mode === 'racing' &&
                `${isBn ? 'ল্যাপ' : 'Lap'} ${fmt(stats.lap)}/${fmt(stats.totalLaps)} · ${fmt(
                  stats.speedKmh
                )} km/h · ${stats.lapTimeSec.toFixed(1)}s`}
              {mode === 'puzzle' &&
                `${isBn ? 'ধাপ' : 'Step'} ${fmt(stats.puzzleStep)}/${fmt(stats.puzzleTotal)}`}
              {mode === 'creative' &&
                `${isBn ? 'স্থাপনা' : 'Builds'} ${fmt(save.creativeStructures.length)}`}
              {mode === 'education' &&
                `${isBn ? 'পর্যবেক্ষণ' : 'Observed'} ${fmt(save.cosmosDiscovered.length)}/${fmt(
                  COSMOS_NODES.length
                )}`}
              {mode === 'openworld' &&
                `${isBn ? 'গাইড' : 'Elders'} ${fmt(save.npcMet.length)}/4`}
              {mode === 'adventure' && `${fmt(stats.speedKmh)} km/h`}
              {mode === 'multiplayer' && `${isBn ? 'রুম' : 'Room'}: ${roomCode}`}
            </div>
          </div>

          <button
            type="button"
            onClick={handleRetryRestart}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-cyan-400/30 bg-[#06162D]/92 text-cyan-200 shadow-lg hover:border-cyan-400 hover:text-white"
            title={isBn ? 'পুনরায় শুরু করুন' : 'Restart Current Mode'}
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Context Prompt Banner */}
        {(stats.promptBn || stats.promptEn) && !stats.trapped && !stats.victory && (
          <div className="pointer-events-none absolute inset-x-4 bottom-28 z-20 flex justify-center sm:bottom-24">
            <div className="max-w-xl rounded-xl border border-cyan-400/40 bg-[#071934]/95 px-4 py-2.5 text-center text-xs font-semibold leading-relaxed text-cyan-50 shadow-xl sm:text-sm">
              {isBn ? stats.promptBn : stats.promptEn}
            </div>
          </div>
        )}

        {/* Education Cosmos Optional Reflective Card (Zero Gamified Points) */}
        {mode === 'education' && inspectedCosmos && (
          <div className="absolute bottom-24 right-3 z-20 w-[calc(100%-1.5rem)] max-w-sm rounded-2xl border border-cyan-400/45 bg-[#071936]/96 p-4 shadow-2xl sm:right-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="font-arabic text-lg font-bold text-cyan-300">
                  {inspectedCosmos.arabic}
                </div>
                <h3 className="text-base font-extrabold text-white">
                  {isBn ? inspectedCosmos.nameBn : inspectedCosmos.nameEn}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setInspectedCosmosId(null)}
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#0D2750] text-slate-300 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-2 rounded-xl bg-[#051126] p-3">
              <div className="text-[11px] font-bold text-emerald-300">
                {isBn ? inspectedCosmos.reflectionTitleBn : inspectedCosmos.reflectionTitleEn}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-slate-100">
                {isBn ? inspectedCosmos.ayahRefBn : inspectedCosmos.ayahRefEn}
              </p>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-200">
              {isBn ? inspectedCosmos.factBn : inspectedCosmos.factEn}
            </p>
          </div>
        )}

        {/* Multiplayer Hub Staged Card */}
        {mode === 'multiplayer' && (
          <div className="absolute bottom-24 left-3 z-20 w-[calc(100%-1.5rem)] max-w-sm rounded-2xl border border-indigo-400/45 bg-[#09183A]/95 p-4 shadow-2xl sm:left-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Users className="h-4 w-4 text-cyan-300" />
                {isBn ? 'কো-অপ মিশন লবি (ভবিষ্যৎ-প্রস্তুত)' : 'Co-Op Mission Hub (Staged)'}
              </div>
              <span className="text-[10px] font-bold text-indigo-300">LOCAL STAGING</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {isBn
                ? 'এই প্লাজায় দলবদ্ধ কো-অপ আর্কিটেকচার প্রস্তুত রয়েছে। লাইভ রিয়েল-টাইম সেশন চালু করতে পরবর্তীতে সার্ভার-সিঙ্ক যুক্ত করা যাবে।'
                : 'Future-ready Co-Op relay plaza. Generate a session code below to prepare squad lobbies; cross-device rooms activate once real-time sync is linked.'}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 rounded-xl border border-slate-600 bg-[#050F24] px-3 py-2 font-mono text-sm font-bold text-cyan-300">
                {roomCode}
              </div>
              <button
                type="button"
                onClick={copyRoomCode}
                className="flex cursor-pointer items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-500"
              >
                {roomCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {roomCopied ? (isBn ? 'কপি' : 'Copied') : isBn ? 'কপি' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={generateNewRoomCode}
                className="cursor-pointer rounded-xl bg-[#102956] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-[#173975]"
              >
                {isBn ? 'নতুন' : 'New'}
              </button>
            </div>
          </div>
        )}

        {/* Compassionate Retry Modal */}
        {stats.trapped && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#040E1F]/84 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-cyan-400/35 bg-[#081A36] p-6 text-center shadow-2xl">
              <h2 className="text-2xl font-extrabold text-white">
                {isBn ? 'ফাঁদে পড়ে গেছো' : 'Caught in an Obstacle'}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-cyan-100/90">
                {isBn
                  ? 'চিন্তা নেই, ধৈর্য ধরে নতুন উদ্যমে আবার চেষ্টা করো।'
                  : 'Stay calm, take a breath, and try the course again.'}
              </p>
              <div className="mt-3 text-xs font-bold text-emerald-300 tabular-nums">
                {isBn
                  ? `সেশন পয়েন্ট: +${fmt(stats.sessionScore)}`
                  : `Session Points: +${stats.sessionScore}`}
              </div>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={handleRetryRestart}
                  className="w-full cursor-pointer rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 py-3 text-sm font-bold text-white shadow-lg hover:from-blue-500 hover:to-cyan-500"
                >
                  {isBn ? 'আবার খেলি' : 'Play Again'}
                </button>
                <button
                  type="button"
                  onClick={() => setOverlay('worlds')}
                  className="w-full cursor-pointer rounded-xl border border-slate-600 bg-[#0D2347] py-2.5 text-xs font-bold text-slate-200 hover:border-cyan-400"
                >
                  {isBn ? 'অন্য ওয়ার্ল্ড বেছে নিন' : 'Choose Another World'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mode Victory Modal */}
        {stats.victory && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#040E1F]/84 p-4">
            <div className="w-full max-w-sm rounded-2xl border border-emerald-400/45 bg-[#071D35] p-6 text-center shadow-2xl">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                <Trophy className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-extrabold text-white">
                {isBn ? 'চমৎকার! ধাপ সম্পন্ন হয়েছে' : 'Stage Complete!'}
              </h2>
              <p className="mt-1.5 text-xs text-cyan-100/90">
                {isBn
                  ? `${currentWorld.titleBn} সফলভাবে সম্পন্ন হয়েছে।`
                  : `${currentWorld.titleEn} completed cleanly.`}
              </p>
              <div className="mt-3 rounded-xl bg-[#041122] py-2.5 text-sm font-extrabold text-emerald-300 tabular-nums">
                {isBn
                  ? `অর্জিত পয়েন্ট: +${fmt(stats.sessionScore)}`
                  : `Points Earned: +${stats.sessionScore}`}
              </div>
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={handleRetryRestart}
                  className="flex-1 cursor-pointer rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
                >
                  {isBn ? 'আবার খেলুন' : 'Play Again'}
                </button>
                <button
                  type="button"
                  onClick={() => setOverlay('worlds')}
                  className="flex-1 cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  {isBn ? 'পরবর্তী ওয়ার্ল্ড' : 'Next World'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Bottom Control Dock */}
        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-col items-center gap-2">
          {dockOpen ? (
            <div className="pointer-events-auto flex w-full max-w-4xl flex-col gap-2 rounded-2xl border border-cyan-400/30 bg-[#06162D]/94 p-2.5 shadow-2xl">
              {/* Row 1: Controls + Camera + Collapse */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {mode === 'adventure' && (
                    <>
                      <button
                        type="button"
                        onPointerDown={() => {
                          gameSynth.unlock();
                          virtualInputRef.current.laneDelta = -1;
                        }}
                        className="flex h-9 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#0D2852] text-cyan-200 hover:bg-blue-600 hover:text-white"
                        aria-label="Move Left Lane"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={() => {
                          gameSynth.unlock();
                          virtualInputRef.current.jumpQueued = true;
                        }}
                        className="flex h-9 cursor-pointer items-center gap-1 rounded-xl bg-cyan-600 px-3 text-xs font-bold text-white hover:bg-cyan-500"
                      >
                        <ArrowUp className="h-4 w-4" />
                        {isBn ? 'লাফ' : 'Jump'}
                      </button>
                      <button
                        type="button"
                        onPointerDown={() => {
                          gameSynth.unlock();
                          virtualInputRef.current.laneDelta = 1;
                        }}
                        className="flex h-9 w-11 cursor-pointer items-center justify-center rounded-xl bg-[#0D2852] text-cyan-200 hover:bg-blue-600 hover:text-white"
                        aria-label="Move Right Lane"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </>
                  )}

                  {(mode === 'openworld' || mode === 'racing' || mode === 'creative') && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onPointerDown={() => setMoveDir(-1, 0)}
                        onPointerUp={() => setMoveDir(0, 0)}
                        onPointerLeave={() => setMoveDir(0, 0)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#0D2852] text-cyan-200 hover:bg-blue-600"
                        aria-label="Left"
                      >
                        <ArrowLeft className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={() => setMoveDir(0, -1)}
                        onPointerUp={() => setMoveDir(0, 0)}
                        onPointerLeave={() => setMoveDir(0, 0)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-cyan-600 text-white hover:bg-cyan-500"
                        aria-label="Forward"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={() => setMoveDir(0, 1)}
                        onPointerUp={() => setMoveDir(0, 0)}
                        onPointerLeave={() => setMoveDir(0, 0)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#0D2852] text-cyan-200 hover:bg-blue-600"
                        aria-label="Backward"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onPointerDown={() => setMoveDir(1, 0)}
                        onPointerUp={() => setMoveDir(0, 0)}
                        onPointerLeave={() => setMoveDir(0, 0)}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#0D2852] text-cyan-200 hover:bg-blue-600"
                        aria-label="Right"
                      >
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}

                  {mode === 'creative' && (
                    <div className="flex flex-wrap items-center gap-1.5 border-l border-slate-700 pl-2">
                      {CREATIVE_PIECES.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setCreativeKind(p.id)}
                          className={`cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold ${
                            creativeKind === p.id
                              ? 'bg-cyan-600 text-white'
                              : 'bg-[#0D2852] text-slate-300'
                          }`}
                        >
                          {isBn ? p.bn : p.en}
                        </button>
                      ))}
                      {CREATIVE_COLORS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => setCreativeColor(hex)}
                          className={`h-5 w-5 cursor-pointer rounded-full border-2 ${
                            creativeColor === hex ? 'border-white' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Color ${hex}`}
                        />
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          gameSynth.unlock();
                          virtualInputRef.current.placeQueued = true;
                        }}
                        className="flex cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                      >
                        <Hammer className="h-3 w-3" />
                        {isBn ? 'বসান (E)' : 'Place'}
                      </button>
                      <button
                        type="button"
                        onClick={handleUndoCreativeProp}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-[#0D2852] text-slate-200 hover:text-white"
                        title="Undo"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={handleClearCreativeProps}
                        className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg bg-rose-950/70 text-rose-300 hover:bg-rose-900"
                        title="Clear All"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}

                  {(mode === 'puzzle' || mode === 'education' || mode === 'multiplayer') && (
                    <span className="px-2 text-[11px] font-semibold text-cyan-200/90">
                      {isBn ? currentWorld.controlsHintBn : currentWorld.controlsHintEn}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCycleCamera}
                    className="flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0D2852] px-2.5 text-[11px] font-bold text-cyan-200 hover:bg-[#133870]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span className="capitalize">{save.cameraMode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockOpen(false)}
                    className="flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-[#0D2852] px-2.5 text-[11px] font-bold text-slate-300 hover:text-white"
                    title="Hide Dock (H)"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{isBn ? 'লুকান' : 'Hide'}</span>
                  </button>
                </div>
              </div>

              {/* Row 2: 7-World Quick Switch Strip */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {QS_WORLDS.map((w) => {
                  const active = mode === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => handleSelectMode(w.id)}
                      className={`shrink-0 cursor-pointer rounded-xl px-3 py-1.5 text-[11px] font-bold transition-colors ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                          : 'bg-[#0A2042] text-slate-300 hover:bg-[#102E5C] hover:text-white'
                      }`}
                    >
                      {isBn ? w.badgeBn : w.badgeEn}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setDockOpen(true)}
              className="pointer-events-auto flex cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-[#06162D]/92 px-4 py-1.5 text-xs font-bold text-cyan-200 shadow-lg hover:text-white"
            >
              <ChevronUp className="h-3.5 w-3.5" />
              {isBn ? 'কন্ট্রোল ও ৭টি ওয়ার্ল্ড' : 'Controls & Realms (H)'}
            </button>
          )}
        </div>

        <QSHubMenus
          activeOverlay={overlay}
          save={save}
          activeMode={mode}
          onClose={() => setOverlay('none')}
          onSelectMode={handleSelectMode}
          onSelectCharacter={(charId: CharacterId) => {
            gameSynth.play('ui');
            updateSave((prev) => ({ ...prev, selectedCharacter: charId }));
          }}
          onSelectOutfit={(outfitId: OutfitThemeId) => {
            gameSynth.play('ui');
            updateSave((prev) => ({ ...prev, selectedOutfit: outfitId }));
          }}
          onSelectAccessory={(acc: AccessoryId) => {
            gameSynth.play('ui');
            updateSave((prev) => ({ ...prev, selectedAccessory: acc }));
          }}
          onPurchaseUpgrade={handlePurchaseUpgrade}
          onClaimQuest={handleClaimQuest}
          onUpdateSettings={(patch) => updateSave((prev) => ({ ...prev, ...patch }))}
          onResetSave={() => {
            gameSynth.play('taubah');
            const fresh = defaultSaveState();
            setSave(fresh);
            setRestartNonce((n) => n + 1);
          }}
        />
      </main>
    </div>
  );
};
