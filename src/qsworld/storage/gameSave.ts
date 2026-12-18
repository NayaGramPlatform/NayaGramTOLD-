import {
  AccessoryId,
  AchievementDef,
  AdventureSavedRun,
  CameraMode,
  CharacterId,
  CharacterProfile,
  CreativeProject,
  CreativeProp,
  CreativePropKind,
  GameModeId,
  GameWorldDef,
  GraphicsQuality,
  LocaleLang,
  OutfitPalette,
  OutfitThemeId,
  PlayerSaveState,
  QuestDef,
  UpgradeItem,
} from '../types';

const SAVE_KEY = 'qsworld_universe_save_v3';
const LEGACY_V2_KEY = 'qsworld_universe_save_v2';
const LEGACY_V1_KEY = 'qsworld_universe_save_v1';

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
    subtitleBn: '৩-চেকপয়েন্ট অভিযান, নূর অরব সংগ্রহ, লাফ ও সেভ-কন্টিনিউ ক্যাম্পেইন',
    subtitleEn: '3-checkpoint campaign, Light Orbs, obstacle jumping & save/continue',
    badgeBn: 'অ্যাডভেঞ্চার',
    badgeEn: 'Adventure',
    statusBn: 'সম্পূর্ণ খেলার উপযোগী',
    statusEn: 'Full Campaign',
    unlockLevel: 1,
    accentHex: '#0891B2',
    controlsHintBn: 'A/D বা সোয়াইপ করে লেন বদলান · Space/উপরে লাফ · P পজ',
    controlsHintEn: 'A/D or Swipe to switch lanes · Space / Tap Up Jump · P Pause',
  },
  {
    id: 'openworld',
    titleBn: 'এক্সপ্লোরেশন ওয়ার্ল্ড',
    titleEn: 'Exploration World',
    subtitleBn: 'নূর ভ্যালির গ্রাম, ৬টি রিলিক উদ্ধার ও ৪ জন প্রাজ্ঞ গাইডের সাথে সাক্ষাৎ',
    subtitleEn: 'Roam Noor Valley, greet 4 elders & recover 6 Knowledge Relics',
    badgeBn: 'মুক্ত ভ্রমণ',
    badgeEn: 'Exploration',
    statusBn: 'রিলিক ও গাইড মিশন',
    statusEn: 'Interactive Roam',
    unlockLevel: 1,
    accentHex: '#059669',
    controlsHintBn: 'WASD / ডি-প্যাডে হাঁটুন · কম্পাস দেখে রিলিক ও গাইড খুঁজুন',
    controlsHintEn: 'WASD / D-Pad to walk · Follow compass to elders & relics',
  },
  {
    id: 'racing',
    titleBn: 'রেসিং ওয়ার্ল্ড',
    titleEn: 'Racing World',
    subtitleBn: '৩ডি হোভার-ক্রাফটে এআই প্রতিদ্বন্দ্বীদের সাথে ৩ ল্যাপ বুস্ট রেস',
    subtitleEn: '3-lap Hover-Glider Grand Prix vs AI rivals & nitro pads',
    badgeBn: 'রেসিং',
    badgeEn: 'Racing',
    statusBn: 'এআই প্রতিদ্বন্দ্বী সহ',
    statusEn: 'vs AI Rivals',
    unlockLevel: 1,
    accentHex: '#1D4ED8',
    controlsHintBn: 'W/↑ এক্সিলারেট · A/D স্টিয়ারিং · সায়ান প্যাডে টার্বো বুস্ট',
    controlsHintEn: 'W/Up Throttle · A/D Steer · S Brake · Cross cyan pads for boost',
  },
  {
    id: 'puzzle',
    titleBn: 'পাজল ওয়ার্ল্ড',
    titleEn: 'Puzzle World',
    subtitleBn: 'জ্যামিতিক ক্রিস্টাল সিকোয়েন্স, হিন্ট ও ৪ ধাপের স্মৃতি পরীক্ষা',
    subtitleEn: 'Sacred geometry crystal sequence, hints & 4-round memory trial',
    badgeBn: 'ধাঁধা',
    badgeEn: 'Puzzle',
    statusBn: 'ইন্টারেক্টিভ ধাঁধা',
    statusEn: '4-Round Trial',
    unlockLevel: 1,
    accentHex: '#6D28D9',
    controlsHintBn: 'স্তম্ভের ক্রম দেখে ক্লিক বা ১-৪ বাটন ব্যবহার করুন',
    controlsHintEn: 'Watch crystal pattern, then click pillars or tap 1-4 pads',
  },
  {
    id: 'creative',
    titleBn: 'ক্রিয়েটিভ ওয়ার্ল্ড',
    titleEn: 'Creative World',
    subtitleBn: 'রোটেট, স্কেল, রঙ, আনডু/রিডু ও সেভ-লোড প্রোজেক্টসহ ৩ডি স্যান্ডবক্স',
    subtitleEn: '3D Sandbox with rotate, scale, colors, undo/redo & project slots',
    badgeBn: 'ক্রিয়েটিভ',
    badgeEn: 'Creative',
    statusBn: 'সেভ-লোড প্রোজেক্ট',
    statusEn: 'Project Builder',
    unlockLevel: 1,
    accentHex: '#0284C7',
    controlsHintBn: 'WASD-এ নড়াচড়া · নিচের বার থেকে ঘোরান, ছোট-বড় করুন, বসান ও সেভ করুন',
    controlsHintEn: 'Move with WASD · Rotate, Scale, Pick Color, Place & Save Projects',
  },
  {
    id: 'education',
    titleBn: 'এডুকেশনাল ডিসকভারি',
    titleEn: 'Educational Discovery',
    subtitleBn: 'সূর্য, পৃথিবী, চাঁদ, মঙ্গল, বৃহস্পতি, শনি ও ওরিয়ন/শি’রা নক্ষত্রমণ্ডল',
    subtitleEn: 'Interactive 3D Sun, Earth, Moon, Mars, Jupiter, Saturn & Orion/Sirius',
    badgeBn: 'জ্ঞান ও বিজ্ঞান',
    badgeEn: 'Discovery',
    statusBn: 'বৈজ্ঞানিক পর্যবেক্ষণ',
    statusEn: 'Astronomy Lab',
    unlockLevel: 1,
    accentHex: '#0D9488',
    controlsHintBn: 'যেকোনো গ্রহ/নক্ষত্রে ক্লিক বা নিচের তালিকা থেকে ফোকাস করুন',
    controlsHintEn: 'Drag to orbit · Click any planet or select below to focus camera',
  },
  {
    id: 'multiplayer',
    titleBn: 'মাল্টিপ্লেয়ার ওয়ার্ল্ড',
    titleEn: 'Multiplayer World',
    subtitleBn: 'লোকাল কো-অপ সহচর প্রিভিউ, রুম কোড ও রিয়েল-টাইম আর্কিটেকচার ডক',
    subtitleEn: 'Local co-op companion staging, room code & real-time architecture spec',
    badgeBn: 'লোকাল স্টেইজিং',
    badgeEn: 'Local Staging',
    statusBn: 'ভবিষ্যৎ অনলাইন প্রস্তুত',
    statusEn: 'Architecture Ready',
    unlockLevel: 1,
    accentHex: '#4F46E5',
    controlsHintBn: 'লোকাল কো-অপ সহচর চালু করুন, রুম কোড বা আর্কিটেকচার পরিকল্পনা দেখুন',
    controlsHintEn: 'Toggle local co-op companion, room code & backend scalability guide',
  },
];

export const QS_QUESTS: QuestDef[] = [
  {
    id: 'q_noor_150',
    world: 'adventure',
    titleBn: 'আলোর প্রথম সফর',
    titleEn: 'First Path of Light',
    descBn: 'গেমের বিভিন্ন ওয়ার্ল্ড থেকে মোট ১৫০ নূর পয়েন্ট অর্জন করুন',
    descEn: 'Earn 150 total Noor Points across QS World',
    target: 150,
    rewardPoints: 120,
  },
  {
    id: 'q_adventure_clear',
    world: 'adventure',
    titleBn: 'অ্যাডভেঞ্চার ক্যাম্পেইন জয়',
    titleEn: 'Sanctuary Trail Finisher',
    descBn: 'অ্যাডভেঞ্চার ওয়ার্ল্ডের ৩টি চেকপয়েন্ট অতিক্রম করে ১টি ক্যাম্পেইন সম্পন্ন করুন',
    descEn: 'Pass all 3 checkpoints and complete an Adventure World run',
    target: 1,
    rewardPoints: 200,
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
    descBn: 'রেসিং ওয়ার্ল্ডে ৩ ল্যাপের ১টি সম্পূর্ণ রেস শেষ করুন',
    descEn: 'Complete a full 3-lap race in Racing World',
    target: 1,
    rewardPoints: 180,
  },
  {
    id: 'q_puzzle_master',
    world: 'puzzle',
    titleBn: 'হিকমাহ স্তম্ভ সমাধান',
    titleEn: 'Keeper of Wisdom',
    descBn: 'পাজল ওয়ার্ল্ডে ৪টি ক্রিস্টাল ধাপ সমাধান করুন',
    descEn: 'Solve 4 crystal harmony rounds in Puzzle World',
    target: 4,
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
    id: 'ach_adventure_champion',
    titleBn: 'তোরণ বিজয়ী',
    titleEn: 'Trail Finisher',
    descBn: 'অ্যাডভেঞ্চার ওয়ার্ল্ডের প্রথম সম্পূর্ণ ক্যাম্পেইন সম্পন্ন',
    descEn: 'Complete your first full Adventure World campaign',
    rewardPoints: 120,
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

export const DEFAULT_CREATIVE_PROPS: CreativeProp[] = [
  { id: 'starter_fountain', kind: 'fountain', colorHex: '#06B6D4', x: 0, z: -4, rotationY: 0, scale: 1 },
  { id: 'starter_tree_l', kind: 'tree', colorHex: '#059669', x: -6, z: -6, rotationY: 0.5, scale: 1 },
  { id: 'starter_tree_r', kind: 'tree', colorHex: '#059669', x: 6, z: -6, rotationY: -0.4, scale: 1 },
];

const DEFAULT_PROJECT: CreativeProject = {
  id: 'proj_oasis_courtyard',
  name: 'Noor Oasis Plaza',
  updatedAt: Date.now(),
  structures: DEFAULT_CREATIVE_PROPS,
};

const VALID_MODES = new Set<GameModeId>([
  'adventure',
  'openworld',
  'racing',
  'puzzle',
  'creative',
  'education',
  'multiplayer',
]);
const VALID_CHARS = new Set<CharacterId>(['tariq', 'noor', 'zayd', 'safiyya']);
const VALID_OUTFITS = new Set<OutfitThemeId>(['sapphire', 'emerald', 'cyan', 'violet', 'silver']);
const VALID_ACCESSORIES = new Set<AccessoryId>(['none', 'satchel', 'compass', 'cape_clasp']);
const VALID_GRAPHICS = new Set<GraphicsQuality>(['low', 'medium', 'high']);
const VALID_CAMERAS = new Set<CameraMode>(['follow', 'wide', 'cinematic']);
const VALID_PROP_KINDS = new Set<CreativePropKind>([
  'arch',
  'pavilion',
  'tree',
  'lantern',
  'fountain',
  'courtyard',
]);

function clampInt(val: unknown, fallback: number, min = 0, max = 1_000_000): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(val)));
}

function sanitizeCreativeProp(item: unknown, idx: number): CreativeProp | null {
  if (!item || typeof item !== 'object') return null;
  const p = item as Partial<CreativeProp>;
  const kind = VALID_PROP_KINDS.has(p.kind as CreativePropKind)
    ? (p.kind as CreativePropKind)
    : 'arch';
  const colorHex =
    typeof p.colorHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(p.colorHex)
      ? p.colorHex
      : '#06B6D4';
  const x = typeof p.x === 'number' && Number.isFinite(p.x) ? Math.max(-40, Math.min(40, p.x)) : 0;
  const z = typeof p.z === 'number' && Number.isFinite(p.z) ? Math.max(-40, Math.min(40, p.z)) : 0;
  const rotationY =
    typeof p.rotationY === 'number' && Number.isFinite(p.rotationY) ? p.rotationY : 0;
  const scale =
    typeof p.scale === 'number' && Number.isFinite(p.scale)
      ? Math.max(0.6, Math.min(1.8, p.scale))
      : 1;
  return {
    id: typeof p.id === 'string' && p.id.length > 0 ? p.id : `prop_${idx}_${Date.now()}`,
    kind,
    colorHex,
    x,
    z,
    rotationY,
    scale,
  };
}

function sanitizeSavedRun(raw: unknown): AdventureSavedRun | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<AdventureSavedRun>;
  const checkpoint = clampInt(r.checkpoint, 0, 0, 3);
  const distance =
    typeof r.distance === 'number' && Number.isFinite(r.distance)
      ? Math.max(0, Math.min(2000, r.distance))
      : 0;
  return {
    checkpoint,
    distance,
    sessionScore: clampInt(r.sessionScore, 0, 0, 100000),
    orbsInRun: clampInt(r.orbsInRun, 0, 0, 1000),
    hearts: clampInt(r.hearts, 3, 1, 10),
    updatedAt: typeof r.updatedAt === 'number' ? r.updatedAt : Date.now(),
  };
}

function sanitizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return Array.from(
    new Set(val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0))
  );
}

export function defaultSaveState(): PlayerSaveState {
  const prefersReduced =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return {
    schemaVersion: 3,
    playerName: 'মুসাফির',
    noorPoints: 120,
    totalCollectedOrbs: 0,
    relicsFound: 0,
    collectedRelicIds: [],
    puzzlesSolved: 0,
    racesCompleted: 0,
    bestRaceLapSec: null,
    bestAdventureScore: 0,
    adventureCompletions: 0,
    adventureSavedRun: null,
    lastPlayedWorld: 'adventure',
    lastPlayedAt: 0,
    cosmosDiscovered: [],
    npcMet: [],
    creativeStructures: DEFAULT_CREATIVE_PROPS.map((p) => ({ ...p })),
    creativeProjects: [{ ...DEFAULT_PROJECT, structures: DEFAULT_CREATIVE_PROPS.map((p) => ({ ...p })) }],
    activeCreativeProjectId: DEFAULT_PROJECT.id,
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
    reducedMotion: prefersReduced,
    showFps: false,
    language: 'bn',
  };
}

export function loadGameSave(): PlayerSaveState {
  const def = defaultSaveState();
  try {
    const raw =
      localStorage.getItem(SAVE_KEY) ??
      localStorage.getItem(LEGACY_V2_KEY) ??
      localStorage.getItem(LEGACY_V1_KEY);
    if (!raw) return def;

    const parsed = JSON.parse(raw) as Partial<PlayerSaveState> & { hasanat?: number };
    if (!parsed || typeof parsed !== 'object') return def;

    const migratedPoints =
      typeof parsed.noorPoints === 'number' && Number.isFinite(parsed.noorPoints)
        ? clampInt(parsed.noorPoints, def.noorPoints)
        : typeof parsed.hasanat === 'number' && Number.isFinite(parsed.hasanat)
          ? clampInt(parsed.hasanat, def.noorPoints)
          : def.noorPoints;

    const sanitizedStructures = Array.isArray(parsed.creativeStructures)
      ? parsed.creativeStructures
          .map((item, idx) => sanitizeCreativeProp(item, idx))
          .filter((item): item is CreativeProp => item !== null)
      : def.creativeStructures;

    const sanitizedProjects: CreativeProject[] = Array.isArray(parsed.creativeProjects)
      ? parsed.creativeProjects
          .filter((p): p is CreativeProject => Boolean(p && typeof p === 'object' && typeof p.id === 'string'))
          .map((p) => ({
            id: p.id,
            name: typeof p.name === 'string' && p.name.trim() ? p.name.trim().slice(0, 28) : 'Project',
            updatedAt: typeof p.updatedAt === 'number' ? p.updatedAt : Date.now(),
            structures: Array.isArray(p.structures)
              ? p.structures
                  .map((item, idx) => sanitizeCreativeProp(item, idx))
                  .filter((item): item is CreativeProp => item !== null)
              : [],
          }))
      : [
          {
            ...DEFAULT_PROJECT,
            structures: sanitizedStructures.map((s) => ({ ...s })),
          },
        ];

    if (sanitizedProjects.length === 0) {
      sanitizedProjects.push({
        ...DEFAULT_PROJECT,
        structures: sanitizedStructures.map((s) => ({ ...s })),
      });
    }

    const activeCreativeProjectId =
      typeof parsed.activeCreativeProjectId === 'string' &&
      sanitizedProjects.some((p) => p.id === parsed.activeCreativeProjectId)
        ? parsed.activeCreativeProjectId
        : sanitizedProjects[0].id;

    const rawLang: LocaleLang = parsed.language === 'en' ? 'en' : 'bn';
    const rawUpgrades = parsed.upgrades ?? ({} as Partial<PlayerSaveState['upgrades']>);

    return {
      schemaVersion: 3,
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
          ? parsed.playerName.slice(0, 24)
          : def.playerName,
      noorPoints: migratedPoints,
      totalCollectedOrbs: clampInt(parsed.totalCollectedOrbs, 0),
      relicsFound: clampInt(parsed.relicsFound, 0),
      collectedRelicIds: sanitizeStringArray(parsed.collectedRelicIds),
      puzzlesSolved: clampInt(parsed.puzzlesSolved, 0),
      racesCompleted: clampInt(parsed.racesCompleted, 0),
      bestRaceLapSec:
        typeof parsed.bestRaceLapSec === 'number' &&
        Number.isFinite(parsed.bestRaceLapSec) &&
        parsed.bestRaceLapSec > 0
          ? parsed.bestRaceLapSec
          : null,
      bestAdventureScore: clampInt(parsed.bestAdventureScore, 0),
      adventureCompletions: clampInt(parsed.adventureCompletions, 0),
      adventureSavedRun: sanitizeSavedRun(parsed.adventureSavedRun),
      lastPlayedWorld: VALID_MODES.has(parsed.lastPlayedWorld as GameModeId)
        ? (parsed.lastPlayedWorld as GameModeId)
        : def.lastPlayedWorld,
      lastPlayedAt: clampInt(parsed.lastPlayedAt, 0, 0, Number.MAX_SAFE_INTEGER),
      cosmosDiscovered: sanitizeStringArray(parsed.cosmosDiscovered),
      npcMet: sanitizeStringArray(parsed.npcMet),
      creativeStructures: sanitizedStructures,
      creativeProjects: sanitizedProjects,
      activeCreativeProjectId,
      selectedCharacter: VALID_CHARS.has(parsed.selectedCharacter as CharacterId)
        ? (parsed.selectedCharacter as CharacterId)
        : def.selectedCharacter,
      selectedOutfit: VALID_OUTFITS.has(parsed.selectedOutfit as OutfitThemeId)
        ? (parsed.selectedOutfit as OutfitThemeId)
        : def.selectedOutfit,
      selectedAccessory: VALID_ACCESSORIES.has(parsed.selectedAccessory as AccessoryId)
        ? (parsed.selectedAccessory as AccessoryId)
        : def.selectedAccessory,
      upgrades: {
        lantern: clampInt(rawUpgrades.lantern, 1, 1, 5),
        boots: clampInt(rawUpgrades.boots, 1, 1, 5),
        shield: clampInt(rawUpgrades.shield, 1, 1, 3),
      },
      questProgress:
        parsed.questProgress && typeof parsed.questProgress === 'object'
          ? { ...parsed.questProgress }
          : {},
      claimedQuests: sanitizeStringArray(parsed.claimedQuests),
      unlockedAchievements: sanitizeStringArray(parsed.unlockedAchievements),
      graphics: VALID_GRAPHICS.has(parsed.graphics as GraphicsQuality)
        ? (parsed.graphics as GraphicsQuality)
        : def.graphics,
      cameraMode: VALID_CAMERAS.has(parsed.cameraMode as CameraMode)
        ? (parsed.cameraMode as CameraMode)
        : def.cameraMode,
      musicEnabled: typeof parsed.musicEnabled === 'boolean' ? parsed.musicEnabled : def.musicEnabled,
      sfxEnabled: typeof parsed.sfxEnabled === 'boolean' ? parsed.sfxEnabled : def.sfxEnabled,
      reducedMotion:
        typeof parsed.reducedMotion === 'boolean' ? parsed.reducedMotion : def.reducedMotion,
      showFps: typeof parsed.showFps === 'boolean' ? parsed.showFps : def.showFps,
      language: rawLang,
    };
  } catch {
    return def;
  }
}

export function persistGameSave(state: PlayerSaveState): void {
  try {
    const safeState: PlayerSaveState = {
      ...state,
      schemaVersion: 3,
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(safeState));
  } catch {
    // Ignore storage quota restrictions safely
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
