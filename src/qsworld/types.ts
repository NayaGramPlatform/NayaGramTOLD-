export type GameModeId =
  | 'adventure'
  | 'openworld'
  | 'racing'
  | 'puzzle'
  | 'creative'
  | 'education'
  | 'multiplayer';

export type CharacterId = 'tariq' | 'noor' | 'zayd' | 'safiyya';

export type OutfitThemeId = 'sapphire' | 'emerald' | 'cyan' | 'violet' | 'silver';

export type AccessoryId = 'none' | 'satchel' | 'compass' | 'cape_clasp';

export type CreativePropKind =
  | 'arch'
  | 'pavilion'
  | 'tree'
  | 'lantern'
  | 'fountain'
  | 'courtyard';

export interface CreativeProp {
  id: string;
  kind: CreativePropKind;
  colorHex: string;
  x: number;
  z: number;
  rotationY: number;
  scale?: number;
}

export interface CreativeProject {
  id: string;
  name: string;
  updatedAt: number;
  themeBgHex?: string;
  structures: CreativeProp[];
}

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type CameraMode = 'follow' | 'wide' | 'cinematic';

export type LocaleLang = 'bn' | 'en';

export interface CharacterProfile {
  id: CharacterId;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  backstoryBn: string;
  backstoryEn: string;
  abilityBn: string;
  abilityEn: string;
  speedBonus: number;
  magnetBonus: number;
  shieldCharges: number;
  headgear: 'hood' | 'kufi' | 'hijab' | 'crown';
}

export interface OutfitPalette {
  id: OutfitThemeId;
  labelBn: string;
  labelEn: string;
  primary: number;
  secondary: number;
  accent: number;
  metal: number;
  cssSwatch: string;
}

export interface GameWorldDef {
  id: GameModeId;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  badgeBn: string;
  badgeEn: string;
  statusBn: string;
  statusEn: string;
  unlockLevel: number;
  accentHex: string;
  controlsHintBn: string;
  controlsHintEn: string;
}

export interface QuestDef {
  id: string;
  world: GameModeId;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  target: number;
  rewardPoints: number;
}

export interface AchievementDef {
  id: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  rewardPoints: number;
}

export interface UpgradeItem {
  id: 'lantern' | 'boots' | 'shield';
  nameBn: string;
  nameEn: string;
  descBn: string;
  descEn: string;
  maxLevel: number;
  baseCost: number;
}

export interface AdventureSavedRun {
  checkpoint: number; // 0, 1, 2, 3
  distance: number;
  sessionScore: number;
  orbsInRun: number;
  hearts: number;
  updatedAt: number;
}

export interface PlayerSaveState {
  schemaVersion: number;
  playerName: string;
  noorPoints: number;
  totalCollectedOrbs: number;
  relicsFound: number;
  collectedRelicIds: string[];
  puzzlesSolved: number;
  racesCompleted: number;
  bestRaceLapSec: number | null;
  bestAdventureScore: number;
  adventureCompletions: number;
  adventureSavedRun: AdventureSavedRun | null;
  lastPlayedWorld: GameModeId;
  lastPlayedAt: number;
  cosmosDiscovered: string[];
  npcMet: string[];
  creativeStructures: CreativeProp[];
  creativeProjects: CreativeProject[];
  activeCreativeProjectId: string;
  selectedCharacter: CharacterId;
  selectedOutfit: OutfitThemeId;
  selectedAccessory: AccessoryId;
  upgrades: {
    lantern: number;
    boots: number;
    shield: number;
  };
  questProgress: Record<string, number>;
  claimedQuests: string[];
  unlockedAchievements: string[];
  graphics: GraphicsQuality;
  cameraMode: CameraMode;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  reducedMotion: boolean;
  showFps: boolean;
  language: LocaleLang;
}

export interface LiveSessionStats {
  mode: GameModeId;
  sessionScore: number;
  hearts: number;
  maxHearts: number;
  speedKmh: number;
  fps: number;
  lap: number;
  totalLaps: number;
  lapTimeSec: number;
  raceRank: number;
  raceTotalRacers: number;
  puzzleStep: number;
  puzzleTotal: number;
  puzzleRound: number;
  creativeCount: number;
  combo: number;
  adventureProgressPct: number;
  adventureCheckpoint: number;
  adventureTotalCheckpoints: number;
  adventureOrbsCollected: number;
  adventureOrbTarget: number;
  openRelicsCollected: number;
  openRelicsTotal: number;
  chapterBn: string;
  chapterEn: string;
  objectiveBn: string | null;
  objectiveEn: string | null;
  promptBn: string | null;
  promptEn: string | null;
  paused: boolean;
  trapped: boolean;
  victory: boolean;
}
