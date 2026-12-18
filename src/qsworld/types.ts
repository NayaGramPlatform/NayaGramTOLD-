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

export type CreativePropKind = 'arch' | 'pavilion' | 'tree' | 'lantern' | 'fountain';

export interface CreativeProp {
  id: string;
  kind: CreativePropKind;
  colorHex: string;
  x: number;
  z: number;
  rotationY: number;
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

export interface PlayerSaveState {
  playerName: string;
  noorPoints: number;
  totalCollectedOrbs: number;
  relicsFound: number;
  puzzlesSolved: number;
  racesCompleted: number;
  bestRaceLapSec: number | null;
  bestAdventureScore: number;
  cosmosDiscovered: string[];
  npcMet: string[];
  creativeStructures: CreativeProp[];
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
  language: LocaleLang;
}

export interface LiveSessionStats {
  mode: GameModeId;
  sessionScore: number;
  hearts: number;
  maxHearts: number;
  speedKmh: number;
  lap: number;
  totalLaps: number;
  lapTimeSec: number;
  puzzleStep: number;
  puzzleTotal: number;
  creativeCount: number;
  combo: number;
  chapterBn: string;
  chapterEn: string;
  promptBn: string | null;
  promptEn: string | null;
  trapped: boolean;
  victory: boolean;
}
