import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Compass,
  Copy,
  FolderOpen,
  Hammer,
  Heart,
  Home,
  Minus,
  Pause,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  RotateCw,
  ShieldCheck,
  Sparkles,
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
  AdventureSavedRun,
  CharacterId,
  CreativeProp,
  CreativePropKind,
  GameModeId,
  LiveSessionStats,
  OutfitThemeId,
  PlayerSaveState,
} from '../types';
import {
  DEFAULT_CREATIVE_PROPS,
  defaultSaveState,
  getDefaultCustomizationForCharacter,
  getLevelFromPoints,
  loadGameSave,
  persistGameSave,
  QS_CHARACTERS,
  QS_UPGRADES,
  QS_WORLDS,
  toBnNumber,
} from '../storage/gameSave';
import { COSMOS_NODES } from '../data/worldContent';
import {
  MULTIPLAYER_ARCHITECTURE_SPECS,
  MULTIPLAYER_SECURITY_CHECKLIST,
} from '../data/multiplayerArchitecture';
import { characterVoice, VoicePlaybackState } from '../audio/characterVoice';
import { gameSynth } from '../audio/soundSynth';
import { QSViewport, VirtualInputState } from './QSViewport';
import { HubOverlayTab, QSHubMenus } from './QSHubMenus';
import { AstravaTouchControls } from './AstravaTouchControls';

interface QSWorldAppProps {
  initialMode?: GameModeId;
  initialResumeSaved?: boolean;
  onExitToGamingHome: () => void;
  onExitToCompanion: () => void;
}

const INITIAL_STATS: LiveSessionStats = {
  mode: 'adventure',
  sessionScore: 0,
  hearts: 3,
  maxHearts: 3,
  speedKmh: 0,
  fps: 60,
  lap: 1,
  totalLaps: 3,
  lapTimeSec: 0,
  raceRank: 1,
  raceTotalRacers: 4,
  puzzleStep: 0,
  puzzleTotal: 3,
  puzzleRound: 1,
  creativeCount: 3,
  combo: 0,
  adventureProgressPct: 0,
  adventureCheckpoint: 0,
  adventureTotalCheckpoints: 3,
  adventureOrbsCollected: 0,
  adventureOrbTarget: 24,
  shrinesActivatedCount: 0,
  shrinesTotalCount: 3,
  openRelicsCollected: 0,
  openRelicsTotal: 8,
  zoneNameBn: 'সিটাডেল উদ্যান',
  zoneNameEn: 'Citadel Courtyard',
  canInteract: false,
  interactLabelBn: null,
  interactLabelEn: null,
  chapterBn: 'সিটাডেল উদ্যান',
  chapterEn: 'Citadel Courtyard',
  objectiveBn: null,
  objectiveEn: null,
  promptBn: null,
  promptEn: null,
  paused: false,
  trapped: false,
  victory: false,
};

const CREATIVE_PIECES: { id: CreativePropKind; bn: string; en: string }[] = [
  { id: 'arch', bn: 'খিলান', en: 'Arch' },
  { id: 'pavilion', bn: 'মণ্ডপ', en: 'Pavilion' },
  { id: 'fountain', bn: 'ফোয়ারা', en: 'Fountain' },
  { id: 'lantern', bn: 'লণ্ঠন', en: 'Lantern' },
  { id: 'tree', bn: 'গাছ', en: 'Tree' },
  { id: 'courtyard', bn: 'চত্বর', en: 'Courtyard' },
];

const CREATIVE_COLORS = ['#06B6D4', '#1D4ED8', '#10B981', '#6D28D9', '#0EA5E9', '#8B5CF6'];

export const QSWorldApp: React.FC<QSWorldAppProps> = ({
  initialMode = 'adventure',
  initialResumeSaved = false,
  onExitToGamingHome,
  onExitToCompanion,
}) => {
  const [save, setSave] = useState<PlayerSaveState>(() => {
    const loaded = loadGameSave();
    return {
      ...loaded,
      lastPlayedWorld: initialMode,
      lastPlayedAt: Date.now(),
    };
  });
  const [mode, setMode] = useState<GameModeId>(initialMode);
  const [overlay, setOverlay] = useState<HubOverlayTab>('none');
  const [stats, setStats] = useState<LiveSessionStats>(INITIAL_STATS);
  const [userPaused, setUserPaused] = useState(false);
  const [restartNonce, setRestartNonce] = useState(0);
  const [resumeSavedNonce, setResumeSavedNonce] = useState(initialResumeSaved ? 1 : 0);
  const [dockOpen, setDockOpen] = useState(initialMode !== 'adventure');
  const [inspectedCosmosId, setInspectedCosmosId] = useState<string | null>(null);
  const [roomCode, setRoomCode] = useState('ASTR-7429');
  const [roomCopied, setRoomCopied] = useState(false);
  const [localCompanion, setLocalCompanion] = useState(true);
  const [archModalOpen, setArchModalOpen] = useState(false);

  const [loadingState, setLoadingState] = useState<{
    pct: number;
    stageBn: string;
    stageEn: string;
  }>({
    pct: 12,
    stageBn: 'QS ASTRAVA ৩ডি ইঞ্জিন প্রস্তুত হচ্ছে...',
    stageEn: 'Initializing QS ASTRAVA 3D Engine...',
  });

  // Creative Editor State
  const [creativeKind, setCreativeKind] = useState<CreativePropKind>('arch');
  const [creativeColor, setCreativeColor] = useState<string>('#06B6D4');
  const [creativeRotation, setCreativeRotation] = useState<number>(0);
  const [creativeScale, setCreativeScale] = useState<number>(1);
  const [redoStack, setRedoStack] = useState<CreativeProp[]>([]);
  const [projectsOpen, setProjectsOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [confirmClearCreative, setConfirmClearCreative] = useState(false);
  const [voiceState, setVoiceState] = useState<VoicePlaybackState>({
    speaking: false,
    characterId: null,
    subtitle: '',
    lipLevel: 0,
  });

  const virtualInputRef = useRef<VirtualInputState>({
    moveX: 0,
    moveY: 0,
    jumpQueued: false,
    crouching: false,
    sprintHeld: false,
    waveQueued: false,
    interactQueued: false,
    lookDeltaX: 0,
    lookDeltaY: 0,
    laneDelta: 0,
    placeQueued: false,
    puzzlePickQueued: null,
    puzzleReplayQueued: false,
  });

  const isBn = save.language === 'bn';
  const fmt = useCallback((n: number | string) => (isBn ? toBnNumber(n) : String(n)), [isBn]);

  const effectivePaused = userPaused || overlay !== 'none' || archModalOpen || projectsOpen;

  useEffect(() => {
    const unsub = characterVoice.subscribe(setVoiceState);
    return () => {
      unsub();
      characterVoice.stop();
    };
  }, []);

  useEffect(() => {
    persistGameSave(save);
    gameSynth.configure(save.sfxEnabled, save.musicEnabled, {
      ambient: save.ambientEnabled,
      sfxVolume: save.sfxVolume,
      musicVolume: save.musicVolume,
    });
  }, [save]);

  useEffect(() => {
    if (loadingState.pct >= 100) return;
    const timer = window.setTimeout(() => {
      setLoadingState((prev) =>
        prev.pct < 100 ? { ...prev, pct: 100 } : prev
      );
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [loadingState.pct]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.code === 'KeyH') {
        setDockOpen((prev) => !prev);
      } else if (e.code === 'KeyP') {
        setUserPaused((p) => !p);
      } else if (e.code === 'Escape') {
        if (overlay !== 'none' || archModalOpen || projectsOpen || inspectedCosmosId) {
          setOverlay('none');
          setArchModalOpen(false);
          setProjectsOpen(false);
          setInspectedCosmosId(null);
        } else {
          setUserPaused((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlay, archModalOpen, projectsOpen, inspectedCosmosId]);

  const updateSave = useCallback((updater: (prev: PlayerSaveState) => PlayerSaveState) => {
    setSave((prev) => {
      const next = updater(prev);
      const unlocked = new Set(next.unlockedAchievements);
      let bonus = 0;
      if (next.noorPoints >= 200 && !unlocked.has('ach_first_steps')) {
        unlocked.add('ach_first_steps');
        bonus += 75;
      }
      if (next.adventureCompletions >= 1 && !unlocked.has('ach_adventure_champion')) {
        unlocked.add('ach_adventure_champion');
        bonus += 160;
      }
      if (next.relicsFound >= 4 && !unlocked.has('ach_relic_hunter')) {
        unlocked.add('ach_relic_hunter');
        bonus += 110;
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

  const handleLoadingProgress = useCallback((pct: number, stageBn: string, stageEn: string) => {
    setLoadingState({ pct, stageBn, stageEn });
  }, []);

  const handleCollectPoints = useCallback(
    (amount: number, source: 'orb' | 'relic' | 'puzzle' | 'race' | 'npc' | 'shrine') => {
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

  const handleCollectRelicId = useCallback(
    (relicId: string) => {
      updateSave((prev) =>
        prev.collectedRelicIds.includes(relicId)
          ? prev
          : { ...prev, collectedRelicIds: [...prev.collectedRelicIds, relicId] }
      );
    },
    [updateSave]
  );

  const handleActivateShrine = useCallback(
    (shrineId: string) => {
      updateSave((prev) =>
        prev.shrinesActivated.includes(shrineId)
          ? prev
          : { ...prev, shrinesActivated: [...prev.shrinesActivated, shrineId] }
      );
    },
    [updateSave]
  );

  const handleAdventureCheckpoint = useCallback(
    (run: AdventureSavedRun) => {
      updateSave((prev) => ({
        ...prev,
        bestAdventureScore: Math.max(prev.bestAdventureScore, run.sessionScore),
        adventureSavedRun: run,
      }));
    },
    [updateSave]
  );

  const handleAdventureVictory = useCallback(
    (finalScore: number) => {
      updateSave((prev) => ({
        ...prev,
        bestAdventureScore: Math.max(prev.bestAdventureScore, finalScore),
        adventureCompletions: prev.adventureCompletions + 1,
        adventureSavedRun: null,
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

  const handleMeetAlly = useCallback(
    (allyId: CharacterId) => {
      updateSave((prev) => {
        const nextAllies = prev.alliesMet.includes(allyId)
          ? prev.alliesMet
          : [...prev.alliesMet, allyId];
        const nextBeats = new Set(prev.unlockedStoryBeats);
        nextBeats.add('story_ch1');
        if (nextAllies.length >= 2) nextBeats.add('story_ch2');
        if (nextAllies.length >= 3) nextBeats.add('story_ch3');

        if (prev.alliesMet.includes(allyId) && nextBeats.size === prev.unlockedStoryBeats.length) {
          return prev;
        }
        return {
          ...prev,
          noorPoints: prev.noorPoints + (prev.alliesMet.includes(allyId) ? 0 : 45),
          alliesMet: nextAllies,
          unlockedStoryBeats: Array.from(nextBeats),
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

  const syncStructuresWithActiveProject = (
    prev: PlayerSaveState,
    nextStructures: CreativeProp[]
  ): PlayerSaveState => {
    const nextProjects = prev.creativeProjects.map((proj) =>
      proj.id === prev.activeCreativeProjectId
        ? { ...proj, updatedAt: Date.now(), structures: nextStructures }
        : proj
    );
    return {
      ...prev,
      creativeStructures: nextStructures,
      creativeProjects: nextProjects,
    };
  };

  const handlePlaceCreativeProp = useCallback(
    (prop: CreativeProp) => {
      setRedoStack([]);
      setConfirmClearCreative(false);
      updateSave((prev) => {
        const synced = syncStructuresWithActiveProject(prev, [
          ...prev.creativeStructures.slice(-49),
          prop,
        ]);
        const buildPts = prev.selectedCharacter === 'nabil' ? 12 : 10;
        return {
          ...synced,
          noorPoints: synced.noorPoints + buildPts,
        };
      });
    },
    [updateSave]
  );

  const handleUndoCreativeProp = () => {
    if (save.creativeStructures.length === 0) return;
    gameSynth.play('ui');
    const last = save.creativeStructures[save.creativeStructures.length - 1];
    setRedoStack((r) => [...r, last]);
    updateSave((prev) =>
      syncStructuresWithActiveProject(prev, prev.creativeStructures.slice(0, -1))
    );
  };

  const handleRedoCreativeProp = () => {
    if (redoStack.length === 0) return;
    gameSynth.play('puzzle');
    const restored = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    updateSave((prev) =>
      syncStructuresWithActiveProject(prev, [...prev.creativeStructures, restored])
    );
  };

  const handleClearCreativeProps = () => {
    if (!confirmClearCreative) {
      setConfirmClearCreative(true);
      window.setTimeout(() => setConfirmClearCreative(false), 3000);
      return;
    }
    gameSynth.play('ui');
    setConfirmClearCreative(false);
    setRedoStack([]);
    updateSave((prev) => syncStructuresWithActiveProject(prev, []));
  };

  const handleResetStarterPlaza = () => {
    gameSynth.play('taubah');
    setRedoStack([]);
    setConfirmClearCreative(false);
    const cloned = DEFAULT_CREATIVE_PROPS.map((p) => ({ ...p, id: `${p.id}_${Date.now()}` }));
    updateSave((prev) => syncStructuresWithActiveProject(prev, cloned));
  };

  const handleSaveNewProject = () => {
    const clean = newProjectName.trim();
    if (!clean) return;
    gameSynth.play('win');
    const newId = `proj_${Date.now()}`;
    updateSave((prev) => ({
      ...prev,
      activeCreativeProjectId: newId,
      creativeProjects: [
        ...prev.creativeProjects,
        {
          id: newId,
          name: clean.slice(0, 28),
          updatedAt: Date.now(),
          structures: prev.creativeStructures.map((s) => ({ ...s })),
        },
      ],
    }));
    setNewProjectName('');
    setProjectsOpen(false);
  };

  const handleLoadProject = (projectId: string) => {
    gameSynth.play('ui');
    setRedoStack([]);
    updateSave((prev) => {
      const target = prev.creativeProjects.find((p) => p.id === projectId);
      if (!target) return prev;
      return {
        ...prev,
        activeCreativeProjectId: target.id,
        creativeStructures: target.structures.map((s) => ({ ...s })),
      };
    });
    setProjectsOpen(false);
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

  const handleSelectMode = useCallback(
    (nextMode: GameModeId) => {
      gameSynth.play('ui');
      setInspectedCosmosId(null);
      setUserPaused(false);
      setMode(nextMode);
      setDockOpen(nextMode !== 'adventure');
      setRestartNonce((n) => n + 1);
      updateSave((prev) => ({
        ...prev,
        lastPlayedWorld: nextMode,
        lastPlayedAt: Date.now(),
      }));
    },
    [updateSave]
  );

  const handleFreshRestart = useCallback(() => {
    gameSynth.unlock();
    gameSynth.play('taubah');
    setUserPaused(false);
    if (mode === 'adventure') {
      updateSave((prev) => ({ ...prev, adventureSavedRun: null }));
    }
    setRestartNonce((n) => n + 1);
  }, [mode, updateSave]);

  const handleResumeCheckpoint = useCallback(() => {
    gameSynth.unlock();
    gameSynth.play('puzzle');
    setUserPaused(false);
    setResumeSavedNonce((n) => n + 1);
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

  const generateNewRoomCode = () => {
    gameSynth.play('ui');
    const code = `ASTR-${Math.floor(1000 + Math.random() * 9000)}`;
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
      <header className="z-40 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-cyan-500/25 bg-[#06162D] px-2.5 sm:px-5">
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => {
              gameSynth.play('ui');
              onExitToGamingHome();
            }}
            className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-[#0B2244] px-2.5 py-1.5 text-xs font-bold text-cyan-200 hover:border-cyan-400 hover:text-white"
            title={isBn ? 'গেমিং হোম' : 'QS ASTRAVA Home'}
          >
            <Home className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isBn ? 'গেমিং হোম' : 'Hub'}</span>
          </button>
          <div className="hidden lg:flex lg:flex-col">
            <span className="font-display text-sm font-extrabold tracking-wide text-white whitespace-nowrap leading-none">
              QS ASTRAVA
            </span>
            <span className="text-[9px] font-bold tracking-[0.2em] text-cyan-300">
              BEYOND THE LIMITS
            </span>
          </div>
        </div>

        <nav className="flex items-center gap-1 sm:gap-1.5" aria-label="QS ASTRAVA Menu">
          {(
            [
              { id: 'worlds', bn: 'ওয়ার্ল্ড', en: 'Realms' },
              { id: 'characters', bn: 'চরিত্র ও গিয়ার', en: 'Cast & Gear' },
              { id: 'quests', bn: 'মিশন ও প্রোফাইল', en: 'Missions' },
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
                className={`min-h-[38px] cursor-pointer whitespace-nowrap rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors sm:px-3 ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 via-cyan-600 to-violet-600 text-white'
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
              setSave((prev) => ({
                ...prev,
                sfxEnabled: !prev.sfxEnabled,
                musicEnabled: !prev.sfxEnabled ? prev.musicEnabled : false,
              }));
            }}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-600/70 bg-[#0B2244] text-cyan-300 hover:border-cyan-400"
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
            className="flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-emerald-400/40 bg-emerald-700/85 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-600 sm:px-3"
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span className="hidden md:inline">{isBn ? 'ক্বালবে সালীম' : 'Qalbe Salim'}</span>
          </button>
        </div>
      </header>

      {/* Main 3D Playable Viewport Stage */}
      <main className="relative flex-1 overflow-hidden">
        <QSViewport
          save={save}
          mode={mode}
          paused={effectivePaused}
          restartNonce={restartNonce}
          resumeFromSavedRunNonce={resumeSavedNonce}
          selectedCreativeKind={creativeKind}
          selectedCreativeColor={creativeColor}
          selectedCreativeRotation={creativeRotation}
          selectedCreativeScale={creativeScale}
          focusedCosmosId={inspectedCosmosId}
          localCompanionEnabled={localCompanion}
          virtualInputRef={virtualInputRef}
          onLoadingProgress={handleLoadingProgress}
          onStatsChange={setStats}
          onCollectPoints={handleCollectPoints}
          onCollectRelicId={handleCollectRelicId}
          onActivateShrine={handleActivateShrine}
          onAdventureCheckpoint={handleAdventureCheckpoint}
          onAdventureVictory={handleAdventureVictory}
          onInspectCosmos={handleInspectCosmos}
          onMeetNpc={handleMeetNpc}
          onMeetAlly={handleMeetAlly}
          onRaceFinish={handleRaceFinish}
          onPlaceCreativeProp={handlePlaceCreativeProp}
        />

        {/* Real Loading Progress Screen */}
        {loadingState.pct < 100 && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-[#040E1F] via-[#071B3B] to-[#040E1F] p-6 text-center">
            <div className="w-full max-w-md rounded-3xl border border-cyan-400/35 bg-[#071836]/95 p-6 shadow-2xl">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 via-cyan-500 to-violet-600 text-white shadow-lg shadow-cyan-500/30">
                <Compass className="h-7 w-7 animate-spin" style={{ animationDuration: '4s' }} />
              </div>
              <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-white">
                QS ASTRAVA
              </h2>
              <p className="text-[11px] font-bold tracking-[0.22em] text-cyan-300">
                BEYOND THE LIMITS
              </p>
              <p className="mt-3 text-xs font-semibold text-emerald-300">
                {isBn ? loadingState.stageBn : loadingState.stageEn}
              </p>
              <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#040D1E]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400 transition-all duration-300"
                  style={{ width: `${Math.min(100, Math.max(10, loadingState.pct))}%` }}
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] font-bold text-slate-300 tabular-nums">
                <span>{isBn ? currentWorld.titleBn : currentWorld.titleEn}</span>
                <span>{fmt(loadingState.pct)}%</span>
              </div>
            </div>
          </div>
        )}

        {/* Top-Left HUD Readout */}
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-wrap items-center gap-2 sm:left-4 sm:top-4">
          <div className="flex items-center gap-3 rounded-xl border border-cyan-400/30 bg-[#06162D]/90 px-3.5 py-2 shadow-lg backdrop-blur-sm">
            <div>
              <div className="text-[10px] font-bold tracking-wider text-cyan-300">
                {isBn ? 'আস্ত্রাভা পয়েন্ট' : 'Astrava Points'}
              </div>
              <div className="text-base font-extrabold text-white tabular-nums">
                {fmt(save.noorPoints)}
              </div>
            </div>
            <div className="h-7 w-px bg-slate-600/70" />
            <div>
              <div className="text-[10px] font-bold tracking-wider text-emerald-300">
                {isBn ? stats.zoneNameBn : stats.zoneNameEn}
              </div>
              <div className="text-xs font-bold text-slate-200 tabular-nums">
                Lv {fmt(levelInfo.level)} · +{fmt(stats.sessionScore)}
              </div>
            </div>
          </div>

          {mode === 'adventure' && (
            <div className="flex items-center gap-2.5 rounded-xl border border-cyan-400/30 bg-[#06162D]/90 px-3 py-2 shadow-lg backdrop-blur-sm">
              <div className="flex items-center gap-1" aria-label="Energy Shields">
                {Array.from({ length: stats.maxHearts }).map((_, idx) => (
                  <Heart
                    key={idx}
                    className={`h-4 w-4 ${
                      idx < stats.hearts ? 'fill-emerald-400 text-emerald-400' : 'text-slate-600'
                    }`}
                  />
                ))}
              </div>
              <div className="h-4 w-px bg-slate-600/70" />
              <div className="w-24 sm:w-28">
                <div className="flex justify-between text-[10px] font-bold text-cyan-200 tabular-nums">
                  <span>
                    {isBn ? 'শ্রাইন' : 'Shrines'} {fmt(stats.shrinesActivatedCount)}/
                    {fmt(stats.shrinesTotalCount)}
                  </span>
                  <span>
                    {isBn ? 'রিলিক' : 'Relic'} {fmt(stats.openRelicsCollected)}/
                    {fmt(stats.openRelicsTotal)}
                  </span>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-700">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all"
                    style={{ width: `${stats.adventureProgressPct}%` }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Top-Right Mode Metrics + Pause + Restart */}
        <div className="absolute right-3 top-3 z-20 flex items-center gap-1.5 sm:right-4 sm:top-4 sm:gap-2">
          <div className="rounded-xl border border-cyan-400/30 bg-[#06162D]/90 px-3 py-2 text-right shadow-lg backdrop-blur-sm">
            <div className="flex items-center justify-end gap-2 text-[10px] font-bold tracking-wider text-cyan-300">
              <span>{isBn ? currentWorld.badgeBn : currentWorld.badgeEn}</span>
              {save.showFps && <span className="text-emerald-300 tabular-nums">{stats.fps} FPS</span>}
            </div>
            <div className="text-xs font-extrabold text-white tabular-nums">
              {mode === 'adventure' &&
                `${fmt(stats.speedKmh)} km/h · ${isBn ? 'অরব' : 'Orbs'} ${fmt(
                  stats.adventureOrbsCollected
                )}/${fmt(stats.adventureOrbTarget)} · CP ${fmt(stats.adventureCheckpoint)}/3`}
              {mode === 'racing' &&
                `#${fmt(stats.raceRank)}/${fmt(stats.raceTotalRacers)} · ${isBn ? 'ল্যাপ' : 'Lap'} ${fmt(
                  stats.lap
                )}/${fmt(stats.totalLaps)} · ${stats.lapTimeSec.toFixed(1)}s`}
              {mode === 'puzzle' &&
                `${isBn ? 'ধাপ' : 'Round'} ${fmt(stats.puzzleRound)}/4 · ${fmt(
                  stats.puzzleStep
                )}/${fmt(stats.puzzleTotal)}`}
              {mode === 'creative' &&
                `${isBn ? 'স্থাপনা' : 'Builds'} ${fmt(save.creativeStructures.length)}`}
              {mode === 'education' &&
                `${isBn ? 'পর্যবেক্ষণ' : 'Observed'} ${fmt(save.cosmosDiscovered.length)}/${fmt(
                  COSMOS_NODES.length
                )}`}
              {mode === 'openworld' &&
                `${isBn ? 'রিলিক' : 'Relics'} ${fmt(stats.openRelicsCollected)}/6 · ${
                  isBn ? 'গাইড' : 'Elders'
                } ${fmt(save.npcMet.length)}/4`}
              {mode === 'multiplayer' && `${isBn ? 'রুম' : 'Room'}: ${roomCode}`}
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              gameSynth.play('ui');
              setUserPaused((p) => !p);
            }}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-cyan-400/30 bg-[#06162D]/94 text-cyan-200 shadow-lg hover:border-cyan-400 hover:text-white"
            title={isBn ? 'বিরতি / চালু (P)' : 'Pause / Resume (P)'}
            aria-label="Pause or Resume"
          >
            {userPaused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={handleFreshRestart}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-cyan-400/30 bg-[#06162D]/94 text-cyan-200 shadow-lg hover:border-cyan-400 hover:text-white"
            title={isBn ? 'নতুন করে শুরু' : 'Restart Realm'}
            aria-label="Restart Realm"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Desktop Subtle Keyboard Guide (Adventure & Open World) */}
        {(mode === 'adventure' || mode === 'openworld') && !userPaused && (
          <div className="pointer-events-none fixed bottom-16 left-1/2 z-10 hidden -translate-x-1/2 rounded-xl border border-cyan-400/20 bg-[#05142B]/80 px-3.5 py-1.5 text-[11px] font-semibold text-cyan-100/85 backdrop-blur-sm md:block">
            {isBn
              ? 'WASD/Arrow চলুন · Shift স্প্রিন্ট · Space লাফ · E শ্রাইন/সংলাপ · মাউস ড্র্যাগ ক্যামেরা'
              : 'WASD/Arrows Move · Shift Sprint · Space Jump · E Interact/Shrine · Drag Mouse Camera'}
          </div>
        )}

        {/* Voice Dialogue Subtitle + Context Prompt Banner */}
        {(voiceState.speaking || stats.promptBn || stats.promptEn) &&
          !stats.trapped &&
          !stats.victory &&
          !userPaused && (
            <div className="pointer-events-none absolute inset-x-4 bottom-28 z-20 flex flex-col items-center gap-1.5 sm:bottom-24">
              {voiceState.speaking && voiceState.subtitle && (
                <div className="max-w-xl rounded-xl border border-emerald-400/55 bg-[#062238]/95 px-4 py-2 text-center text-xs font-bold leading-relaxed text-emerald-100 shadow-xl">
                  {voiceState.subtitle}
                </div>
              )}
              {(stats.promptBn || stats.promptEn) && (
                <div className="max-w-xl rounded-xl border border-cyan-400/40 bg-[#071934]/95 px-4 py-2.5 text-center text-xs font-semibold leading-relaxed text-cyan-50 shadow-xl sm:text-sm">
                  {isBn ? stats.promptBn : stats.promptEn}
                </div>
              )}
            </div>
          )}

        {/* Analog Virtual Joystick + Touch Orbit Camera + Action Buttons */}
        <AstravaTouchControls
          mode={mode}
          stats={stats}
          isBn={isBn}
          virtualInputRef={virtualInputRef}
        />

        {/* Education Cosmos Selector + Reflective Card */}
        {mode === 'education' && (
          <>
            <div className="absolute left-3 top-20 z-20 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-1.5 sm:left-4">
              {COSMOS_NODES.map((node) => {
                const selected = inspectedCosmosId === node.id;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => handleInspectCosmos(node.id)}
                    className={`cursor-pointer rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                      selected
                        ? 'border-cyan-400 bg-cyan-600 text-white'
                        : 'border-cyan-400/30 bg-[#06162D]/92 text-cyan-100 hover:border-cyan-400'
                    }`}
                  >
                    {isBn ? node.nameBn.split(' ')[0] : node.nameEn.replace('The ', '')}
                  </button>
                );
              })}
              {inspectedCosmosId && (
                <button
                  type="button"
                  onClick={() => setInspectedCosmosId(null)}
                  className="cursor-pointer rounded-xl border border-slate-600 bg-[#06162D]/92 px-2.5 py-1.5 text-[11px] font-bold text-slate-300 hover:text-white"
                >
                  {isBn ? 'সম্পূর্ণ দৃশ্য' : 'Full View'}
                </button>
              )}
            </div>

            {inspectedCosmos && (
              <div className="absolute bottom-28 right-3 z-20 w-[calc(100%-1.5rem)] max-w-sm rounded-2xl border border-cyan-400/45 bg-[#071936]/96 p-4 shadow-2xl sm:right-5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[11px] font-bold text-emerald-300">
                      {isBn ? inspectedCosmos.categoryBn : inspectedCosmos.categoryEn}
                    </div>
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
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0D2750] text-slate-300 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2 rounded-xl border border-cyan-500/20 bg-[#051126] px-3 py-2 text-[11px] font-semibold text-cyan-200">
                  {isBn ? inspectedCosmos.scienceMetricsBn : inspectedCosmos.scienceMetricsEn}
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-200">
                  {isBn ? inspectedCosmos.factBn : inspectedCosmos.factEn}
                </p>
                <div className="mt-2.5 rounded-xl bg-[#051126] p-3">
                  <div className="text-[11px] font-bold text-emerald-300">
                    {isBn ? inspectedCosmos.reflectionTitleBn : inspectedCosmos.reflectionTitleEn}
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-100">
                    {isBn ? inspectedCosmos.ayahRefBn : inspectedCosmos.ayahRefEn}
                  </p>
                </div>
              </div>
            )}
          </>
        )}

        {/* Multiplayer Hub Local Staging Card */}
        {mode === 'multiplayer' && (
          <div className="absolute bottom-28 left-3 z-20 w-[calc(100%-1.5rem)] max-w-sm rounded-2xl border border-indigo-400/45 bg-[#09183A]/95 p-4 shadow-2xl sm:left-5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Users className="h-4 w-4 text-cyan-300" />
                {isBn ? 'লোকাল স্কোয়াড প্রিভিউ' : 'Local Squad Staging Plaza'}
              </div>
              <span className="text-[10px] font-bold text-cyan-300">LOCAL STAGING</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {isBn
                ? 'বর্তমানে এটি অফলাইন লোকাল স্কোয়াড প্রিভিউ। ভবিষ্যৎ লাইভ অনলাইন মাল্টিপ্লেয়ারের জন্য WebSocket / Firebase ব্লুপ্রিন্ট প্রস্তুত।'
                : 'Local companion preview & room staging. Scalable WebSocket/Firebase architecture specification ready below.'}
            </p>
            <div className="mt-3 flex items-center gap-2">
              <div className="flex-1 rounded-xl border border-slate-600 bg-[#050F24] px-3 py-2 font-mono text-sm font-bold text-cyan-300">
                {roomCode}
              </div>
              <button
                type="button"
                onClick={copyRoomCode}
                className="flex min-h-[38px] cursor-pointer items-center gap-1 rounded-xl bg-blue-600 px-3 py-2 text-xs font-bold text-white hover:bg-blue-500"
              >
                {roomCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {roomCopied ? (isBn ? 'কপি' : 'Copied') : isBn ? 'কপি' : 'Copy'}
              </button>
              <button
                type="button"
                onClick={generateNewRoomCode}
                className="min-h-[38px] cursor-pointer rounded-xl bg-[#102956] px-3 py-2 text-xs font-bold text-slate-200 hover:bg-[#173975]"
              >
                {isBn ? 'নতুন' : 'New'}
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setLocalCompanion((c) => !c)}
                className={`min-h-[36px] flex-1 cursor-pointer rounded-xl px-3 py-1.5 text-xs font-bold ${
                  localCompanion ? 'bg-emerald-600 text-white' : 'bg-[#0D2347] text-slate-300'
                }`}
              >
                {localCompanion
                  ? isBn
                    ? 'সহচর চরিত্র: চালু'
                    : 'Local Companion: ON'
                  : isBn
                    ? 'সহচর চরিত্র: বন্ধ'
                    : 'Local Companion: OFF'}
              </button>
              <button
                type="button"
                onClick={() => setArchModalOpen(true)}
                className="flex min-h-[36px] cursor-pointer items-center gap-1 rounded-xl border border-cyan-400/35 bg-[#0D2347] px-3 py-1.5 text-xs font-bold text-cyan-200 hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {isBn ? 'আর্কিটেকচার স্পেক' : 'Tech Spec'}
              </button>
            </div>
          </div>
        )}

        {/* Multiplayer Architecture Evaluation Modal */}
        {archModalOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#040E1F]/90 p-4">
            <div className="max-h-[85dvh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-cyan-400/40 bg-[#07162E] p-5 text-slate-100 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                <h2 className="text-base font-extrabold text-white">
                  {isBn
                    ? 'অনলাইন মাল্টিপ্লেয়ার আর্কিটেকচার ও নিরাপত্তা স্পেক'
                    : 'Scalable Multiplayer Architecture & Security Plan'}
                </h2>
                <button
                  type="button"
                  onClick={() => setArchModalOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#0D2750] text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-4 space-y-3">
                {MULTIPLAYER_ARCHITECTURE_SPECS.map((spec) => (
                  <div key={spec.id} className="rounded-xl border border-slate-700 bg-[#0A1F40] p-4">
                    <div className="text-sm font-bold text-cyan-300">
                      {isBn ? spec.nameBn : spec.nameEn}
                    </div>
                    <p className="mt-1 text-xs text-slate-200">
                      <strong>{isBn ? 'ট্রান্সপোর্ট:' : 'Transport:'}</strong>{' '}
                      {isBn ? spec.transportBn : spec.transportEn}
                    </p>
                    <p className="mt-1 text-xs text-slate-200">
                      <strong>{isBn ? 'নিরাপত্তা:' : 'Security:'}</strong>{' '}
                      {isBn ? spec.securityBn : spec.securityEn}
                    </p>
                    <p className="mt-1 text-xs text-emerald-300">
                      <strong>{isBn ? 'খরচ বিশ্লেষণ:' : 'Cost Control:'}</strong>{' '}
                      {isBn ? spec.costBn : spec.costEn}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-cyan-400/30 bg-[#091832] p-3.5">
                <div className="text-xs font-bold text-cyan-300">
                  {isBn ? 'সিকিউরিটি চেকলিস্ট' : 'Security & Honest Status Checklist'}
                </div>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-300">
                  {MULTIPLAYER_SECURITY_CHECKLIST.map((item, idx) => (
                    <li key={idx}>{isBn ? item.bn : item.en}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Creative Projects Modal */}
        {projectsOpen && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#040E1F]/88 p-4">
            <div className="w-full max-w-md rounded-2xl border border-cyan-400/40 bg-[#07162E] p-5 text-slate-100 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-700 pb-3">
                <h2 className="text-base font-extrabold text-white">
                  {isBn ? 'ক্রিয়েটিভ প্রোজেক্ট সেভ ও লোড' : 'Save & Load Creative Projects'}
                </h2>
                <button
                  type="button"
                  onClick={() => setProjectsOpen(false)}
                  className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-[#0D2750] text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={newProjectName}
                  maxLength={28}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder={isBn ? 'নতুন প্রোজেক্টের নাম...' : 'New project name...'}
                  className="flex-1 rounded-xl border border-slate-600 bg-[#040E1F] px-3 py-2 text-xs text-white outline-none focus:border-cyan-400"
                />
                <button
                  type="button"
                  onClick={handleSaveNewProject}
                  className="cursor-pointer rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  {isBn ? 'নতুন সেভ' : 'Save As'}
                </button>
              </div>
              <div className="mt-4 max-h-56 space-y-2 overflow-y-auto">
                {save.creativeProjects.map((proj) => {
                  const active = proj.id === save.activeCreativeProjectId;
                  return (
                    <button
                      key={proj.id}
                      type="button"
                      onClick={() => handleLoadProject(proj.id)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2.5 text-left ${
                        active
                          ? 'border-cyan-400 bg-[#0E2C59]'
                          : 'border-slate-700 bg-[#0A1D3D] hover:border-slate-500'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-white">{proj.name}</div>
                        <div className="text-[11px] text-cyan-300">
                          {fmt(proj.structures.length)} {isBn ? 'টি স্থাপনা' : 'structures'}
                        </div>
                      </div>
                      <span className="text-[11px] font-bold text-emerald-300">
                        {active ? (isBn ? 'সক্রিয়' : 'Active') : isBn ? 'লোড' : 'Load'}
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-4 border-t border-slate-700 pt-3">
                <button
                  type="button"
                  onClick={handleResetStarterPlaza}
                  className="w-full cursor-pointer rounded-xl border border-slate-600 bg-[#0D2347] py-2 text-xs font-bold text-cyan-200 hover:border-cyan-400"
                >
                  {isBn ? 'স্টার্টার উদ্যানে রিসেট করুন' : 'Reset to Starter Plaza'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Pause Overlay */}
        {userPaused && !stats.trapped && !stats.victory && overlay === 'none' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#040E1F]/86 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-cyan-400/35 bg-[#081A36] p-6 text-center shadow-2xl">
              <div className="text-[10px] font-extrabold tracking-[0.22em] text-cyan-300">
                QS ASTRAVA · BEYOND THE LIMITS
              </div>
              <h2 className="mt-1 text-2xl font-extrabold text-white">
                {isBn ? 'খেলা বিরতিতে আছে' : 'Game Paused'}
              </h2>
              <p className="mt-1 text-xs text-cyan-100/85">
                {isBn ? currentWorld.titleBn : currentWorld.titleEn}
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setUserPaused(false)}
                  className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 py-3 text-sm font-bold text-white shadow-lg"
                >
                  <Play className="h-4 w-4 fill-current" />
                  {isBn ? 'খেলা চালিয়ে যান' : 'Resume Playing'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUserPaused(false);
                    setOverlay('settings');
                  }}
                  className="min-h-[44px] w-full cursor-pointer rounded-xl border border-cyan-500/35 bg-[#0B2244] py-2.5 text-xs font-bold text-cyan-200 hover:border-cyan-400"
                >
                  {isBn ? 'গ্রাফিক্স ও অডিও সেটিংস' : 'Graphics & Audio Settings'}
                </button>
                {mode === 'adventure' && save.adventureSavedRun && save.adventureSavedRun.checkpoint > 0 && (
                  <button
                    type="button"
                    onClick={handleResumeCheckpoint}
                    className="min-h-[44px] w-full cursor-pointer rounded-xl bg-blue-700 py-2.5 text-xs font-bold text-white hover:bg-blue-600"
                  >
                    {isBn
                      ? `চেকপয়েন্ট ${fmt(save.adventureSavedRun.checkpoint)} থেকে রিস্টার্ট`
                      : `Restart at Checkpoint ${save.adventureSavedRun.checkpoint}`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleFreshRestart}
                  className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-600 bg-[#0D2347] py-2.5 text-xs font-bold text-slate-200 hover:border-cyan-400"
                >
                  {isBn ? 'শুরু থেকে আবার খেলুন' : 'Restart from Beginning'}
                </button>
                <button
                  type="button"
                  onClick={onExitToGamingHome}
                  className="min-h-[44px] w-full cursor-pointer rounded-xl border border-slate-600 bg-[#08172E] py-2.5 text-xs font-bold text-cyan-200 hover:border-cyan-400"
                >
                  {isBn ? 'সেভ করে QS ASTRAVA হোমে ফিরুন' : 'Save & Exit to QS ASTRAVA Home'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Mode Victory Modal */}
        {stats.victory && (
          <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#040E1F]/86 p-4 backdrop-blur-sm">
            <div className="w-full max-w-sm rounded-2xl border border-emerald-400/45 bg-[#071D35] p-6 text-center shadow-2xl">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                <Trophy className="h-6 w-6" />
              </div>
              <div className="text-[10px] font-extrabold tracking-[0.2em] text-cyan-300">
                QS ASTRAVA · VICTORY
              </div>
              <h2 className="mt-1 text-xl font-extrabold text-white">
                {isBn ? 'চমৎকার! ধাপ সম্পন্ন হয়েছে' : 'Kingdom Realm Awakened!'}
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
              {mode === 'adventure' && (
                <div className="mt-2 text-xs text-cyan-200 tabular-nums">
                  {isBn
                    ? `শ্রাইন ${fmt(stats.shrinesActivatedCount)}/${fmt(stats.shrinesTotalCount)} · রিলিক ${fmt(
                        stats.openRelicsCollected
                      )}/${fmt(stats.openRelicsTotal)} · জয় ${fmt(save.adventureCompletions)}`
                    : `Shrines ${stats.shrinesActivatedCount}/${stats.shrinesTotalCount} · Relics ${stats.openRelicsCollected}/${stats.openRelicsTotal} · Clears ${save.adventureCompletions}`}
                </div>
              )}
              <div className="mt-5 flex gap-2.5">
                <button
                  type="button"
                  onClick={handleFreshRestart}
                  className="min-h-[44px] flex-1 cursor-pointer rounded-xl bg-blue-600 py-2.5 text-xs font-bold text-white hover:bg-blue-500"
                >
                  {isBn ? 'আবার খেলুন' : 'Play Again'}
                </button>
                <button
                  type="button"
                  onClick={() => setOverlay('worlds')}
                  className="min-h-[44px] flex-1 cursor-pointer rounded-xl bg-emerald-600 py-2.5 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  {isBn ? 'অন্য ওয়ার্ল্ড' : 'Explore Realms'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Collapsible Bottom Tool & Realm Dock (Auto-collapsed during Adventure so Joystick has maximum room) */}
        <div className="pointer-events-none fixed inset-x-3 bottom-3 z-20 flex flex-col items-center gap-2">
          {dockOpen ? (
            <div className="pointer-events-auto flex w-full max-w-4xl flex-col gap-2 rounded-2xl border border-cyan-400/30 bg-[#06162D]/94 p-2.5 shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  {mode === 'puzzle' && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {[0, 1, 2, 3].map((idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            gameSynth.unlock();
                            virtualInputRef.current.puzzlePickQueued = idx;
                          }}
                          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-cyan-400/35 bg-[#0D2852] text-xs font-extrabold text-white hover:bg-blue-600"
                        >
                          {fmt(idx + 1)}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          gameSynth.unlock();
                          virtualInputRef.current.puzzleReplayQueued = true;
                        }}
                        className="flex h-10 cursor-pointer items-center gap-1 rounded-xl bg-violet-600 px-3 text-xs font-bold text-white hover:bg-violet-500"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        {isBn ? 'ক্রম দেখুন' : 'Replay'}
                      </button>
                    </div>
                  )}

                  {mode === 'creative' && (
                    <div className="flex flex-wrap items-center gap-1.5">
                      {CREATIVE_PIECES.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setCreativeKind(p.id)}
                          className={`min-h-[34px] cursor-pointer rounded-lg px-2 py-1 text-[11px] font-bold ${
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
                          className={`h-6 w-6 cursor-pointer rounded-full border-2 ${
                            creativeColor === hex ? 'border-white' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: hex }}
                          aria-label={`Color ${hex}`}
                        />
                      ))}
                      <button
                        type="button"
                        onClick={() => setCreativeRotation((r) => r - Math.PI / 4)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0D2852] text-cyan-200 hover:text-white"
                        title={isBn ? 'বামে ঘোরান' : 'Rotate Left'}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreativeRotation((r) => r + Math.PI / 4)}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0D2852] text-cyan-200 hover:text-white"
                        title={isBn ? 'ডানে ঘোরান' : 'Rotate Right'}
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setCreativeScale((s) => Math.max(0.7, Number((s - 0.15).toFixed(2))))}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0D2852] text-cyan-200 hover:text-white"
                        title={isBn ? 'ছোট করুন' : 'Scale Down'}
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="text-[11px] font-bold text-cyan-200 tabular-nums">
                        {creativeScale.toFixed(1)}x
                      </span>
                      <button
                        type="button"
                        onClick={() => setCreativeScale((s) => Math.min(1.6, Number((s + 0.15).toFixed(2))))}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0D2852] text-cyan-200 hover:text-white"
                        title={isBn ? 'বড় করুন' : 'Scale Up'}
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          gameSynth.unlock();
                          virtualInputRef.current.placeQueued = true;
                        }}
                        className="flex min-h-[34px] cursor-pointer items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[11px] font-bold text-white hover:bg-emerald-500"
                      >
                        <Hammer className="h-3 w-3" />
                        {isBn ? 'বসান (E)' : 'Place'}
                      </button>
                      <button
                        type="button"
                        disabled={save.creativeStructures.length === 0}
                        onClick={handleUndoCreativeProp}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0D2852] text-slate-200 hover:text-white disabled:opacity-40"
                        title="Undo"
                      >
                        <Undo2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={redoStack.length === 0}
                        onClick={handleRedoCreativeProp}
                        className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg bg-[#0D2852] text-slate-200 hover:text-white disabled:opacity-40"
                        title="Redo"
                      >
                        <Redo2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setProjectsOpen(true)}
                        className="flex h-8 cursor-pointer items-center gap-1 rounded-lg bg-blue-700 px-2.5 text-[11px] font-bold text-white hover:bg-blue-600"
                        title={isBn ? 'প্রোজেক্ট সেভ/লোড' : 'Save/Load Projects'}
                      >
                        <FolderOpen className="h-3.5 w-3.5" />
                        {isBn ? 'প্রোজেক্ট' : 'Projects'}
                      </button>
                      <button
                        type="button"
                        onClick={handleClearCreativeProps}
                        className={`flex h-8 cursor-pointer items-center gap-1 rounded-lg px-2 text-[11px] font-bold ${
                          confirmClearCreative
                            ? 'bg-rose-600 text-white'
                            : 'bg-rose-950/70 text-rose-300 hover:bg-rose-900'
                        }`}
                        title="Clear All"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        {confirmClearCreative ? (isBn ? 'নিশ্চিত?' : 'Confirm?') : ''}
                      </button>
                    </div>
                  )}

                  {mode !== 'puzzle' && mode !== 'creative' && (
                    <span className="px-2 text-[11px] font-semibold text-cyan-200/90">
                      {isBn ? currentWorld.controlsHintBn : currentWorld.controlsHintEn}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCycleCamera}
                    className="flex h-9 cursor-pointer items-center gap-1 rounded-lg bg-[#0D2852] px-2.5 text-[11px] font-bold text-cyan-200 hover:bg-[#133870]"
                  >
                    <Camera className="h-3.5 w-3.5" />
                    <span className="capitalize">{save.cameraMode}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDockOpen(false)}
                    className="flex h-9 cursor-pointer items-center gap-1 rounded-lg bg-[#0D2852] px-2.5 text-[11px] font-bold text-slate-300 hover:text-white"
                    title="Hide Dock (H)"
                  >
                    <ChevronDown className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">{isBn ? 'লুকান' : 'Hide'}</span>
                  </button>
                </div>
              </div>

              {/* 7-Realm Quick Switch Strip */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {QS_WORLDS.map((w) => {
                  const active = mode === w.id;
                  return (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => handleSelectMode(w.id)}
                      className={`min-h-[34px] shrink-0 cursor-pointer rounded-xl px-3 py-1.5 text-[11px] font-bold transition-colors ${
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
              className="pointer-events-auto flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-xl border border-cyan-400/35 bg-[#06162D]/90 px-4 py-1.5 text-xs font-bold text-cyan-200 shadow-lg backdrop-blur-sm hover:text-white"
            >
              <ChevronUp className="h-3.5 w-3.5" />
              {isBn ? '৭টি ওয়ার্ল্ড ও ক্যামেরা' : 'Realms & Camera (H)'}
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
            const prof = QS_CHARACTERS.find((c) => c.id === charId) ?? QS_CHARACTERS[0];
            updateSave((prev) => ({
              ...prev,
              selectedCharacter: charId,
              selectedOutfit: prof.defaultOutfit,
              selectedAccessory: prof.defaultAccessory,
              customization: getDefaultCustomizationForCharacter(charId),
            }));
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
