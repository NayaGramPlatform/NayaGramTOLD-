export type GameModeId =
  | 'adventure'
  | 'openworld'
  | 'racing'
  | 'puzzle'
  | 'creative'
  | 'education'
  | 'multiplayer';

export type CharacterId = 'rayan' | 'aira' | 'zayn' | 'mira' | 'sami';

export type OutfitThemeId =
  | 'sapphire'
  | 'emerald'
  | 'cyan'
  | 'violet'
  | 'turquoise'
  | 'amber_cyan'
  | 'silver';

export type HairStyleId =
  | 'default'
  | 'swept'
  | 'short_crop'
  | 'modest_wrap'
  | 'braided'
  | 'tech_spiky';

export type OutfitStyleId =
  | 'adventurer'
  | 'tunic_modest'
  | 'tech_vest'
  | 'ranger_parka'
  | 'builder_rig';

export type ShoeStyleId = 'trail_boots' | 'runner_sneakers' | 'ranger_greaves';

export type BackpackStyleId =
  | 'none'
  | 'explorer_pack'
  | 'field_notebook_pack'
  | 'tech_jetpack'
  | 'builder_toolkit';

export type AccessoryId =
  | 'none'
  | 'satchel'
  | 'compass'
  | 'cape_clasp'
  | 'holo_visor'
  | 'climbing_hook';

export type CharacterAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sprint'
  | 'jump'
  | 'land'
  | 'turn'
  | 'crouch'
  | 'interact'
  | 'celebrate'
  | 'wave'
  | 'pickup'
  | 'climb';

export type CharacterExpression =
  | 'neutral'
  | 'happy'
  | 'curious'
  | 'surprised'
  | 'focused'
  | 'thoughtful'
  | 'friendly';

export interface CharacterCustomization {
  hairStyle: HairStyleId;
  outfitStyle: OutfitStyleId;
  shoeStyle: ShoeStyleId;
  backpackStyle: BackpackStyleId;
  skinToneHex?: string;
}

export interface CharacterVoiceProfile {
  pitch: number;
  rate: number;
  baseFreq: number;
  timbre: OscillatorType;
  labelBn: string;
  labelEn: string;
}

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
  codeName: string;
  nameBn: string;
  nameEn: string;
  roleBn: string;
  roleEn: string;
  personalityBn: string;
  personalityEn: string;
  backstoryBn: string;
  backstoryEn: string;
  abilityBn: string;
  abilityEn: string;
  defaultOutfit: OutfitThemeId;
  defaultHairStyle: HairStyleId;
  defaultOutfitStyle: OutfitStyleId;
  defaultShoeStyle: ShoeStyleId;
  defaultBackpack: BackpackStyleId;
  defaultAccessory: AccessoryId;
  skinToneHex: string;
  hairColorHex: string;
  eyeColorHex: string;
  speedBonus: number;
  magnetBonus: number;
  shieldCharges: number;
  boostBonusSec: number;
  puzzleBonusSec: number;
  headgear: 'styled_hair' | 'modest_hijab' | 'tech_hair' | 'braid_band' | 'builder_crop';
  portraitUrl: string;
  voice: CharacterVoiceProfile;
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
  alliesMet: string[];
  unlockedStoryBeats: string[];
  creativeStructures: CreativeProp[];
  creativeProjects: CreativeProject[];
  activeCreativeProjectId: string;
  selectedCharacter: CharacterId;
  selectedOutfit: OutfitThemeId;
  selectedAccessory: AccessoryId;
  customization: CharacterCustomization;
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
  voiceEnabled: boolean;
  voiceVolume: number;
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
  animState?: CharacterAnimState;
  expression?: CharacterExpression;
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
