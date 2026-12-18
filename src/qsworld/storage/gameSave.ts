import {
  AchievementDef,
  CharacterProfile,
  CreativeProp,
  GameWorldDef,
  OutfitPalette,
  PlayerSaveState,
  QuestDef,
  UpgradeItem,
} from '../types';

const SAVE_KEY = 'qsworld_universe_save_v2';
const LEGACY_SAVE_KEY = 'qsworld_universe_save_v1';

export const QS_CHARACTERS: CharacterProfile[] = [
  {
    id: 'tariq',
    nameBn: 'তারিক (আলোর পথিক)',
    nameEn: 'Tariq (Seeker of Light)',
    roleBn: 'অভিযাত্রী ও প্রহরী',
    roleEn: 'Pathfinder & Guardian',
    backstoryBn:
      'নূর ভ্যালির তরুণ পথপ্রদর্শক, যিনি ধৈর্য ও সততার সাথে জ্ঞানের হারানো নিদর্শন খুঁজে ফেরেন।',
    backstoryEn:
      'A steadfast young explorer of Noor Valley charting forgotten sanctuaries with resolve.',
    abilityBn: '+১ অতিরিক্ত এনার্জি শিল্ড (হৃদয়)',
    abilityEn: '+1 Extra Shield Heart in Action Modes',
    speedBonus: 1.0,
    magnetBonus: 1.0,
    shieldCharges: 1,
    headgear: 'kufi',
  },
  {
    id: 'noor',
    nameBn: 'নূর (স্কাই নেভিগেটর)',
    nameEn: 'Noor (Sky Navigator)',
    roleBn: 'গতিবিদ ও অন্বেষক',
    roleEn: 'Hover Racer & Scout',
    backstoryBn:
      'বাতাস ও নক্ষত্রের গতিপথ পড়া নূরের সহজাত প্রতিভা—বোরাক স্পিডওয়ের অন্যতম সেরা চালক।',
    backstoryEn:
      'Guided by wind currents and celestial bearings, Noor excels across high-speed skyways.',
    abilityBn: '+১২% চলাচল ও রেসিং গতি',
    abilityEn: '+12% Movement & Racing Speed',
    speedBonus: 1.12,
    magnetBonus: 1.05,
    shieldCharges: 0,
    headgear: 'hijab',
  },
  {
    id: 'zayd',
    nameBn: 'যায়েদ (হিকমাহ স্কলার)',
    nameEn: 'Zayd (Oasis Scholar)',
    roleBn: 'প্রাজ্ঞ গবেষক',
    roleEn: 'Sage & Puzzle Architect',
    backstoryBn:
      'প্রাচীন পাণ্ডুলিপি, জ্যোতির্বিজ্ঞান ও পবিত্র জ্যামিতির রহস্য অন্বেষণকারী।',
    backstoryEn:
      'Decoder of sacred geometry chambers, historical manuscripts, and planetary harmonics.',
    abilityBn: '+৩০% আলোর অরব আকর্ষণ ক্ষমতা',
    abilityEn: '+30% Light Orb Collection Radius',
    speedBonus: 1.02,
    magnetBonus: 1.3,
    shieldCharges: 0,
    headgear: 'hood',
  },
  {
    id: 'safiyya',
    nameBn: 'সাফিয়্যা (স্টার ওয়েভার)',
    nameEn: 'Safiyya (Star Weaver)',
    roleBn: 'শান্তি দূত ও স্থপতি',
    roleEn: 'Harmony Envoy & Architect',
    backstoryBn:
      'প্রকৃতির ভারসাম্য, সবুজ বাগান ও শান্তিময় স্থাপত্য গঠনের কারিগর।',
    backstoryEn:
      'Caretaker of Noor Sanctuary oasis groves who builds peaceful sanctuaries across every biome.',
    abilityBn: '+৬% গতি ও +২০% সংগ্রহ ব্যাসার্ধ',
    abilityEn: '+6% Speed & +20% Pickup Radius',
    speedBonus: 1.06,
    magnetBonus: 1.2,
    shieldCharges: 0,
    headgear: 'crown',
  },
];

export const QS_OUTFITS: OutfitPalette[] = [
  {
    id: 'sapphire',
    labelBn: 'রয়েল স্যাফায়ার',
    labelEn: 'Royal Sapphire',
    primary: 0x1d4ed8,
    secondary: 0x0f2e6e,
    accent: 0x38bdf8,
    metal: 0xcbd5e1,
    cssSwatch: 'linear-gradient(135deg, #1D4ED8, #38BDF8)',
  },
  {
    id: 'emerald',
    labelBn: 'জান্নাতি এম্যারাল্ড',
    labelEn: 'Sanctuary Emerald',
    primary: 0x059669,
    secondary: 0x064e3b,
    accent: 0x34d399,
    metal: 0xe2e8f0,
    cssSwatch: 'linear-gradient(135deg, #059669, #34D399)',
  },
  {
    id: 'cyan',
    labelBn: 'স্কাই সায়ান',
    labelEn: 'Skyline Cyan',
    primary: 0x0891b2,
    secondary: 0x0e4766,
    accent: 0x67e8f9,
    metal: 0xdbeafe,
    cssSwatch: 'linear-gradient(135deg, #0891B2, #67E8F9)',
  },
  {
    id: 'violet',
    labelBn: 'মিস্টিক ভায়োলেট',
    labelEn: 'Nebula Violet',
    primary: 0x6d28d9,
    secondary: 0x3b1373,
    accent: 0xa78bfa,
    metal: 0xe0e7ff,
    cssSwatch: 'linear-gradient(135deg, #6D28D9, #A78BFA)',
  },
  {
    id: 'silver',
    labelBn: 'প্লাটিনাম সিলভার',
    labelEn: 'Titanium Silver',
    primary: 0x334155,
    secondary: 0x1e293b,
    accent: 0x22d3ee,
    metal: 0xf1f5f9,
    cssSwatch: 'linear-gradient(135deg, #334155, #CBD5E1)',
  },
];

export const QS_WORLDS: GameWorldDef[] = [
  {
    id: 'adventure',
    titleBn: 'অ্যাডভেঞ্চার ওয়ার্ল্ড',
    titleEn: 'Adventure World',
    subtitleBn: '৩-লেনে নূর অরব সংগ্রহ, লাফ ও বাধা এড়ানোর অভিযান',
    subtitleEn: '3-lane Light Orb runner, jump arcs & obstacle evasion',
    badgeBn: 'অ্যাডভেঞ্চার',
    badgeEn: 'Adventure',
    unlockLevel: 1,
    accentHex: '#0891B2',
    controlsHintBn: 'A/D বা তীর চিহ্ন বা সোয়াইপ করে লেন বদলান · Space দিয়ে লাফ দিন',
    controlsHintEn: 'A/D, Arrows or Swipe to switch lanes · Space / Tap Up to Jump',
  },
  {
    id: 'openworld',
    titleBn: 'এক্সপ্লোরেশন ওয়ার্ল্ড',
    titleEn: 'Exploration World',
    subtitleBn: 'নূর ভ্যালি গ্রাম, প্রাঙ্গণ, গাছপালা ও গাইডদের সাথে ভ্রমণ',
    subtitleEn: 'Roam Noor Valley oasis, meet guides & uncover hidden relics',
    badgeBn: 'মুক্ত ভ্রমণ',
    badgeEn: 'Exploration',
    unlockLevel: 1,
    accentHex: '#059669',
    controlsHintBn: 'WASD / তীর চিহ্ন বা ডি-প্যাডে হাঁটুন · গাইড ও রিলিকের কাছে যান',
    controlsHintEn: 'WASD / Arrows or D-Pad to explore · Approach elders & relics',
  },
  {
    id: 'racing',
    titleBn: 'রেসিং ওয়ার্ল্ড',
    titleEn: 'Racing World',
    subtitleBn: '৩ডি হোভার-ক্রাফটে সার্কিট ল্যাপ ও বুস্ট প্যাড রেস',
    subtitleEn: 'High-speed hover-glider circuit with nitro boost pads',
    badgeBn: 'রেসিং',
    badgeEn: 'Racing',
    unlockLevel: 1,
    accentHex: '#1D4ED8',
    controlsHintBn: 'W/↑ এক্সিলারেট · A/D স্টিয়ারিং · সায়ান প্যাডে টার্বো বুস্ট',
    controlsHintEn: 'W/Up Accelerate · A/D Steer · S Brake · Cross cyan pads for turbo',
  },
  {
    id: 'puzzle',
    titleBn: 'পাজল ওয়ার্ল্ড',
    titleEn: 'Puzzle World',
    subtitleBn: 'জ্যামিতিক ক্রিস্টাল সিকোয়েন্স ও মনোযোগের ধাঁধা',
    subtitleEn: 'Sacred geometry crystal sequence & strategy trials',
    badgeBn: 'ধাঁধা',
    badgeEn: 'Puzzle',
    unlockLevel: 1,
    accentHex: '#6D28D9',
    controlsHintBn: 'উজ্জ্বল ক্রিস্টালের ক্রম মনে রেখে সঠিক স্তম্ভে ক্লিক করুন',
    controlsHintEn: 'Watch the illuminated pillar sequence, then click pillars in order',
  },
  {
    id: 'creative',
    titleBn: 'ক্রিয়েটিভ ওয়ার্ল্ড (স্যান্ডবক্স)',
    titleEn: 'Creative World',
    subtitleBn: 'নিজের স্বপ্নের ৩ডি বাগান, খিলান, লণ্ঠন ও প্যাভিলিয়ন গড়ুন',
    subtitleEn: '3D Sandbox Builder — place pavilions, arches, trees & lanterns',
    badgeBn: 'ক্রিয়েটিভ',
    badgeEn: 'Creative',
    unlockLevel: 1,
    accentHex: '#0284C7',
    controlsHintBn: 'WASD-এ ঘুরে দাঁড়ান · নিচের বিল্ড বার থেকে ৩ডি স্থাপনা বসিয়ে সেভ করুন',
    controlsHintEn: 'Move with WASD/Arrows · Select a 3D piece & color below to Place & Save',
  },
  {
    id: 'education',
    titleBn: 'এডুকেশনাল ডিসকভারি',
    titleEn: 'Educational Discovery',
    subtitleBn: 'ঐচ্ছিক ৩ডি সৌরজগৎ, জ্যোতির্বিজ্ঞান ও সৃষ্টির নিদর্শন পর্যবেক্ষণ',
    subtitleEn: 'Optional 3D celestial observatory & reflective science exploration',
    badgeBn: 'জ্ঞান ও বিজ্ঞান',
    badgeEn: 'Discovery',
    unlockLevel: 1,
    accentHex: '#0D9488',
    controlsHintBn: 'যেকোনো গ্রহ বা চাঁদে ক্লিক করে শান্ত মনে তথ্য ও আয়াত পড়ুন',
    controlsHintEn: 'Drag to orbit · Click any celestial body for optional reading',
  },
  {
    id: 'multiplayer',
    titleBn: 'মাল্টিপ্লেয়ার ওয়ার্ল্ড (হাব)',
    titleEn: 'Multiplayer World',
    subtitleBn: 'ভবিষ্যৎ কো-অপ রিলে রুম ও স্কোয়াড লবি আর্কিটেকচার',
    subtitleEn: 'Future-ready Co-Op relay plaza & squad room code staging',
    badgeBn: 'ভবিষ্যৎ-প্রস্তুত',
    badgeEn: 'Future-Ready',
    unlockLevel: 1,
    accentHex: '#4F46E5',
    controlsHintBn: 'স্কোয়াড রুম কোড তৈরি বা প্লাজা পরিদর্শন করুন',
    controlsHintEn: 'Generate a room code & preview the cooperative plaza architecture',
  },
];

export const QS_QUESTS: QuestDef[] = [
  {
    id: 'q_noor_150',
    world: 'adventure',
    titleBn: 'আলোর প্রথম সফর',
    titleEn: 'First Path of Light',
    descBn: 'অ্যাকশন ও এক্সপ্লোরেশন মোডে মোট ১৫০ নূর পয়েন্ট সংগ্রহ করুন',
    descEn: 'Collect 150 Noor Points across action & exploration worlds',
    target: 150,
    rewardPoints: 120,
  },
  {
    id: 'q_openworld_elders',
    world: 'openworld',
    titleBn: 'নূর ভ্যালির ৪ প্রাজ্ঞের সাথে সাক্ষাৎ',
    titleEn: 'Wisdom of the Oasis',
    descBn: 'এক্সপ্লোরেশন ওয়ার্ল্ডে ৪ জন প্রাজ্ঞ গাইডের সাথে কথা বলুন',
    descEn: 'Speak with all 4 oasis elders in Exploration World',
    target: 4,
    rewardPoints: 200,
  },
  {
    id: 'q_racing_lap',
    world: 'racing',
    titleBn: 'বোরাক সার্কিট জয়',
    titleEn: 'Noor Circuit Finisher',
    descBn: 'রেসিং ওয়ার্ল্ডে অন্তত ১টি সম্পূর্ণ রেস শেষ করুন',
    descEn: 'Complete a full 3-lap race in Racing World',
    target: 1,
    rewardPoints: 180,
  },
  {
    id: 'q_puzzle_master',
    world: 'puzzle',
    titleBn: 'হিকমাহ স্তম্ভ সমাধান',
    titleEn: 'Keeper of Wisdom',
    descBn: 'পাজল ওয়ার্ল্ডে ৩টি ক্রিস্টাল ধাপ সমাধান করুন',
    descEn: 'Solve 3 crystal harmony rounds in Puzzle World',
    target: 3,
    rewardPoints: 220,
  },
  {
    id: 'q_creative_builder',
    world: 'creative',
    titleBn: 'স্বপ্নের উদ্যান নির্মাতা',
    titleEn: 'Sanctuary Architect',
    descBn: 'ক্রিয়েটিভ ওয়ার্ল্ডে অন্তত ৩টি ৩ডি স্থাপনা তৈরি ও সংরক্ষণ করুন',
    descEn: 'Place and save 3 structures in Creative World',
    target: 3,
    rewardPoints: 160,
  },
];

export const QS_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_steps',
    titleBn: 'নূর অভিযাত্রী',
    titleEn: 'Light Explorer',
    descBn: '২০০+ মোট নূর পয়েন্ট অর্জন সম্পন্ন',
    descEn: 'Reach 200 total Noor Points',
    rewardPoints: 75,
  },
  {
    id: 'ach_relic_hunter',
    titleBn: 'জ্ঞান-রিলিক সংগ্রাহক',
    titleEn: 'Relic Seeker',
    descBn: '৪টি আলোর রিলিক উদ্ধার করা হয়েছে',
    descEn: 'Discover 4 glowing Knowledge Relics',
    rewardPoints: 100,
  },
  {
    id: 'ach_racer',
    titleBn: 'সায়ান স্পিড চ্যাম্পিয়ন',
    titleEn: 'Cyan Speed Champion',
    descBn: 'রেসিং ওয়ার্ল্ডের ৩ ল্যাপ সম্পন্ন',
    descEn: 'Finish a full Racing World Grand Prix',
    rewardPoints: 125,
  },
  {
    id: 'ach_architect',
    titleBn: 'ক্রিয়েটিভ স্থপতি',
    titleEn: 'Creative Architect',
    descBn: 'ক্রিয়েটিভ ওয়ার্ল্ডে ৫টি স্থাপনা সংরক্ষিত হয়েছে',
    descEn: 'Save 5 custom 3D structures in Creative World',
    rewardPoints: 150,
  },
];

export const QS_UPGRADES: UpgradeItem[] = [
  {
    id: 'lantern',
    nameBn: 'নূর লণ্ঠন প্রভা',
    nameEn: 'Lantern Radiance',
    descBn: 'অরব ও রিলিক সংগ্রহের দূরত্ব বাড়ায় (+১৫% প্রতি লেভেল)',
    descEn: 'Expands orb & relic pickup magnet (+15% per level)',
    maxLevel: 5,
    baseCost: 120,
  },
  {
    id: 'boots',
    nameBn: 'বায়ু-গতি বুট',
    nameEn: 'Zephyr Stride Boots',
    descBn: 'দৌড়ানো ও হোভার-ক্রাফটের গতি বৃদ্ধি করে (+৮% প্রতি লেভেল)',
    descEn: 'Boosts running & hovercraft top speed (+8% per level)',
    maxLevel: 5,
    baseCost: 140,
  },
  {
    id: 'shield',
    nameBn: 'ফোকাস শিল্ড',
    nameEn: 'Focus Shield',
    descBn: 'অ্যাডভেঞ্চার মোডে অতিরিক্ত এনার্জি হৃদয় সুরক্ষা দেয়',
    descEn: 'Grants extra heart resilience against obstacles',
    maxLevel: 3,
    baseCost: 180,
  },
];

const DEFAULT_CREATIVE_PROPS: CreativeProp[] = [
  { id: 'starter_fountain', kind: 'fountain', colorHex: '#06B6D4', x: 0, z: -4, rotationY: 0 },
  { id: 'starter_tree_l', kind: 'tree', colorHex: '#059669', x: -6, z: -6, rotationY: 0.5 },
  { id: 'starter_tree_r', kind: 'tree', colorHex: '#059669', x: 6, z: -6, rotationY: -0.4 },
];

export function defaultSaveState(): PlayerSaveState {
  return {
    playerName: 'মুসাফির',
    noorPoints: 120,
    totalCollectedOrbs: 0,
    relicsFound: 0,
    puzzlesSolved: 0,
    racesCompleted: 0,
    bestRaceLapSec: null,
    bestAdventureScore: 0,
    cosmosDiscovered: [],
    npcMet: [],
    creativeStructures: DEFAULT_CREATIVE_PROPS,
    selectedCharacter: 'tariq',
    selectedOutfit: 'sapphire',
    selectedAccessory: 'satchel',
    upgrades: {
      lantern: 1,
      boots: 1,
      shield: 1,
    },
    questProgress: {},
    claimedQuests: [],
    unlockedAchievements: [],
    graphics: 'medium',
    cameraMode: 'follow',
    musicEnabled: true,
    sfxEnabled: true,
    reducedMotion: false,
    language: 'bn',
  };
}

export function loadGameSave(): PlayerSaveState {
  try {
    const raw = localStorage.getItem(SAVE_KEY) ?? localStorage.getItem(LEGACY_SAVE_KEY);
    if (!raw) return defaultSaveState();
    const parsed = JSON.parse(raw) as Partial<PlayerSaveState> & { hasanat?: number };
    const def = defaultSaveState();
    const migratedPoints =
      typeof parsed.noorPoints === 'number'
        ? parsed.noorPoints
        : typeof parsed.hasanat === 'number'
          ? parsed.hasanat
          : def.noorPoints;
    return {
      ...def,
      ...parsed,
      noorPoints: migratedPoints,
      creativeStructures: Array.isArray(parsed.creativeStructures)
        ? parsed.creativeStructures
        : def.creativeStructures,
      selectedAccessory: parsed.selectedAccessory ?? def.selectedAccessory,
      upgrades: {
        ...def.upgrades,
        ...(parsed.upgrades ?? {}),
      },
      questProgress: { ...(parsed.questProgress ?? {}) },
      cosmosDiscovered: Array.isArray(parsed.cosmosDiscovered) ? parsed.cosmosDiscovered : [],
      npcMet: Array.isArray(parsed.npcMet) ? parsed.npcMet : [],
      claimedQuests: Array.isArray(parsed.claimedQuests) ? parsed.claimedQuests : [],
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements
        : [],
    };
  } catch {
    return defaultSaveState();
  }
}

export function persistGameSave(state: PlayerSaveState): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota restrictions
  }
}

export function getLevelFromPoints(points: number): {
  level: number;
  currentXp: number;
  nextLevelXp: number;
} {
  const safe = Math.max(0, Math.floor(points));
  const level = Math.floor(safe / 250) + 1;
  const currentXp = safe % 250;
  return { level, currentXp, nextLevelXp: 250 };
}

export function toBnNumber(value: number | string): string {
  const map: Record<string, string> = {
    '0': '০',
    '1': '১',
    '2': '২',
    '3': '৩',
    '4': '৪',
    '5': '৫',
    '6': '৬',
    '7': '৭',
    '8': '৮',
    '9': '৯',
  };
  return String(value).replace(/[0-9]/g, (d) => map[d] ?? d);
}
