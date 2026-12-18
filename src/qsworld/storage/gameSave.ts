import {
  AccessoryId,
  AchievementDef,
  AdventureSavedRun,
  BackpackStyleId,
  CameraMode,
  CharacterCustomization,
  CharacterId,
  CharacterProfile,
  CreativeProject,
  CreativeProp,
  CreativePropKind,
  GameModeId,
  GameWorldDef,
  GraphicsQuality,
  HairStyleId,
  LocaleLang,
  OutfitPalette,
  OutfitStyleId,
  OutfitThemeId,
  PlayerSaveState,
  QuestDef,
  ShoeStyleId,
  UpgradeItem,
} from '../types';

const SAVE_KEY = 'qsworld_universe_save_v4';
const LEGACY_V3_KEY = 'qsworld_universe_save_v3';
const LEGACY_V2_KEY = 'qsworld_universe_save_v2';
const LEGACY_V1_KEY = 'qsworld_universe_save_v1';

export const QS_CHARACTERS: CharacterProfile[] = [
  {
    id: 'rayan',
    codeName: 'CHARACTER 01',
    nameBn: 'রায়ান (প্রধান অভিযাত্রী)',
    nameEn: 'Rayan (Main Adventurer)',
    roleBn: 'অভিযাত্রী, নেভিগেটর ও পর্বতারোহী',
    roleEn: 'Main Male Adventurer & Climber',
    personalityBn: 'কৌতূহলী, বুদ্ধিমান, সাহসী, বন্ধুত্বপূর্ণ এবং দায়িত্বশীল।',
    personalityEn: 'Curious, intelligent, brave, friendly, and deeply responsible.',
    backstoryBn:
      'নীল ও সায়ান অভিযাত্রী জ্যাকেট এবং আরোহণ-সরঞ্জামসহ রায়ান নূর ভ্যালির দুর্গম সেতু ও প্রাচীন শৃঙ্গ অতিক্রমে দলকে নেতৃত্ব দেন।',
    backstoryEn:
      'Equipped with a modern adventure jacket, trail boots, and climbing pack, Rayan leads the squad through uncharted bridges and rugged trails.',
    abilityBn: '+১ অতিরিক্ত এনার্জি শিল্ড ও আরোহণ দক্ষতা',
    abilityEn: '+1 Extra Shield Heart & Precision Climbing',
    defaultOutfit: 'sapphire',
    defaultHairStyle: 'swept',
    defaultOutfitStyle: 'adventurer',
    defaultShoeStyle: 'trail_boots',
    defaultBackpack: 'explorer_pack',
    defaultAccessory: 'climbing_hook',
    skinToneHex: '#E0AC8B',
    hairColorHex: '#1F2430',
    eyeColorHex: '#1B3A5C',
    speedBonus: 1.03,
    magnetBonus: 1.05,
    shieldCharges: 1,
    boostBonusSec: 0.2,
    puzzleBonusSec: 0,
    headgear: 'styled_hair',
    portraitUrl: '/assets/characters/rayan.png',
    voice: {
      pitch: 0.94,
      rate: 0.98,
      baseFreq: 165,
      timbre: 'triangle',
      labelBn: 'উষ্ণ ও দৃঢ় কণ্ঠ (Warm Baritone)',
      labelEn: 'Warm & Steady Baritone',
    },
  },
  {
    id: 'aira',
    codeName: 'CHARACTER 02',
    nameBn: 'আইরা (প্রধান অন্বেষক)',
    nameEn: 'Aira (Main Explorer)',
    roleBn: 'গবেষক, পর্যবেক্ষক ও ধাঁধা-বিশারদ',
    roleEn: 'Main Female Explorer & Puzzle Solver',
    personalityBn: 'সৃজনশীল, মেধাবী, চিন্তাশীল, আত্মবিশ্বাসী এবং সহায়ক।',
    personalityEn: 'Creative, intelligent, thoughtful, confident, and supportive.',
    backstoryBn:
      'সবুজ ও সায়ান কারুকার্যময় শালীন অ্যাডভেঞ্চার টিউনিক ও কম্পাস স্যাচেল নিয়ে আইরা জ্যামিতিক ধাঁধা ও প্রাচীন রহস্য উন্মোচন করেন।',
    backstoryEn:
      'Wearing an elegant green-and-cyan modest adventure tunic and compass lens, Aira decodes sacred geometry and environmental mysteries.',
    abilityBn: '+১২% চলার গতি ও দীর্ঘ পাজল হিন্ট প্রদর্শনী',
    abilityEn: '+12% Agility & Extended Puzzle Pattern Clarity',
    defaultOutfit: 'emerald',
    defaultHairStyle: 'modest_wrap',
    defaultOutfitStyle: 'tunic_modest',
    defaultShoeStyle: 'ranger_greaves',
    defaultBackpack: 'explorer_pack',
    defaultAccessory: 'compass',
    skinToneHex: '#E8B899',
    hairColorHex: '#241B18',
    eyeColorHex: '#2B4C3F',
    speedBonus: 1.12,
    magnetBonus: 1.08,
    shieldCharges: 0,
    boostBonusSec: 0.25,
    puzzleBonusSec: 0.35,
    headgear: 'modest_hijab',
    portraitUrl: '/assets/characters/aira.png',
    voice: {
      pitch: 1.18,
      rate: 1.0,
      baseFreq: 255,
      timbre: 'sine',
      labelBn: 'স্পষ্ট ও মমতাময় কণ্ঠ (Clear Expressive)',
      labelEn: 'Clear Expressive Voice',
    },
  },
  {
    id: 'zayn',
    codeName: 'CHARACTER 03',
    nameBn: 'জায়েন (প্রযুক্তি বিশেষজ্ঞ)',
    nameEn: 'Zayn (Technology Specialist)',
    roleBn: 'প্রযুক্তি, উদ্ভাবন ও যন্ত্রবিদ',
    roleEn: 'Technology & Innovation Specialist',
    personalityBn: 'উদ্ভাবনী, বিশ্লেষণধর্মী, রসবোধসম্পন্ন এবং উপস্থিতবুদ্ধি সম্পন্ন।',
    personalityEn: 'Inventive, analytical, witty, and endlessly resourceful.',
    backstoryBn:
      'বেগুনি ও নীল আধুনিক টেক-ভেস্ট এবং হোলো-ভাইজর গ্যাজেটসহ জায়েন যান্ত্রিক ধাঁধা সমাধান ও হোভার-গ্লাইডার টিউন করেন।',
    backstoryEn:
      'Outfitted in a purple-and-blue utility vest with holographic wrist sensors, Zayn calibrates racing thrusters and relic scanners.',
    abilityBn: '+২৮% অরব ম্যাগনেট ও +০.৭ সে. টার্বো বুস্ট',
    abilityEn: '+28% Orb Magnet Radius & +0.7s Racing Turbo Boost',
    defaultOutfit: 'violet',
    defaultHairStyle: 'tech_spiky',
    defaultOutfitStyle: 'tech_vest',
    defaultShoeStyle: 'runner_sneakers',
    defaultBackpack: 'tech_jetpack',
    defaultAccessory: 'holo_visor',
    skinToneHex: '#CFA07E',
    hairColorHex: '#181C28',
    eyeColorHex: '#3B2E68',
    speedBonus: 1.05,
    magnetBonus: 1.28,
    shieldCharges: 0,
    boostBonusSec: 0.7,
    puzzleBonusSec: 0.2,
    headgear: 'tech_hair',
    portraitUrl: '/assets/characters/zayn.png',
    voice: {
      pitch: 1.04,
      rate: 1.08,
      baseFreq: 196,
      timbre: 'triangle',
      labelBn: 'প্রাণবন্ত ও দ্রুত-তাল কণ্ঠ (Crisp Analytical)',
      labelEn: 'Crisp Analytical Voice',
    },
  },
  {
    id: 'mira',
    codeName: 'CHARACTER 04',
    nameBn: 'মীরা (প্রকৃতি ও আবিষ্কার বিশেষজ্ঞ)',
    nameEn: 'Mira (Nature & Discovery)',
    roleBn: 'প্রকৃতিবিদ ও পরিবেশ গবেষক',
    roleEn: 'Nature & Discovery Specialist',
    personalityBn: 'ধৈর্যশীল, সূক্ষ্ম পর্যবেক্ষক, সদয়, কৌতূহলী এবং প্রকৃতিপ্রেমী।',
    personalityEn: 'Patient, observant, kind, deeply curious, and adventurous.',
    backstoryBn:
      'সবুজ ও ফিরোজা আউটডোর পারকা এবং হাতে বাঁধা ফিল্ড নোটবুকসহ মীরা উদ্ভিদ, নক্ষত্র ও হারানো নিদর্শন নথিভুক্ত করেন।',
    backstoryEn:
      'With a turquoise outdoor parka, woven braid, and leather field journal, Mira studies living ecosystems and locates rare relics.',
    abilityBn: '+২৫% রিলিক শনাক্তকরণ ক্ষমতা ও +৬% গতি',
    abilityEn: '+25% Relic Discovery Range & +6% Field Speed',
    defaultOutfit: 'turquoise',
    defaultHairStyle: 'braided',
    defaultOutfitStyle: 'ranger_parka',
    defaultShoeStyle: 'trail_boots',
    defaultBackpack: 'field_notebook_pack',
    defaultAccessory: 'satchel',
    skinToneHex: '#DDA988',
    hairColorHex: '#2E1E17',
    eyeColorHex: '#0D6B68',
    speedBonus: 1.06,
    magnetBonus: 1.25,
    shieldCharges: 0,
    boostBonusSec: 0.15,
    puzzleBonusSec: 0.15,
    headgear: 'braid_band',
    portraitUrl: '/assets/characters/mira.png',
    voice: {
      pitch: 1.14,
      rate: 0.94,
      baseFreq: 242,
      timbre: 'sine',
      labelBn: 'শান্ত ও স্নিগ্ধ কণ্ঠ (Gentle Field Guide)',
      labelEn: 'Calm & Gentle Tone',
    },
  },
  {
    id: 'sami',
    codeName: 'CHARACTER 05',
    nameBn: 'সামিয়া (স্থপতি ও অভিযাত্রী)',
    nameEn: 'Samia (Creative Explorer)',
    roleBn: 'অভিযাত্রী ও ৩ডি উদ্যান নির্মাতা',
    roleEn: 'Creative Architect & Explorer',
    personalityBn: 'উদ্যমী, কল্পনাপ্রবণ, আশাবাদী এবং দলগত কাজে দক্ষ।',
    personalityEn: 'Energetic, imaginative, optimistic, and teamwork-driven.',
    backstoryBn:
      'সবুজ ও সাদা QS WORLD জ্যাকেট, উড়ন্ত সবুজ কেপ ও কম্পাস চার্মসহ সামিয়া নূর ভ্যালির নতুন খিলান ও মণ্ডপ নির্মাণ করেন।',
    backstoryEn:
      'Wearing a green-and-white QS World explorer coat with a flowing emerald cape, compass charm, and sneakers, Samia crafts luminous sanctuaries.',
    abilityBn: '+১০% দৌড় গতি ও +২০% ক্রিয়েটিভ পয়েন্ট বোনাস',
    abilityEn: '+10% Sprint Speed & +20% Creative Build Bonus',
    defaultOutfit: 'emerald',
    defaultHairStyle: 'modest_wrap',
    defaultOutfitStyle: 'tunic_modest',
    defaultShoeStyle: 'runner_sneakers',
    defaultBackpack: 'builder_toolkit',
    defaultAccessory: 'cape_clasp',
    skinToneHex: '#E8B899',
    hairColorHex: '#251E1B',
    eyeColorHex: '#2B5B3F',
    speedBonus: 1.1,
    magnetBonus: 1.12,
    shieldCharges: 0,
    boostBonusSec: 0.35,
    puzzleBonusSec: 0,
    headgear: 'modest_hijab',
    portraitUrl: '/assets/characters/samia.png',
    voice: {
      pitch: 1.16,
      rate: 1.06,
      baseFreq: 248,
      timbre: 'sine',
      labelBn: 'উচ্ছ্বসিত ও প্রাণবন্ত কণ্ঠ (Upbeat Expressive)',
      labelEn: 'Upbeat & Expressive Voice',
    },
  },
];

export const QS_OUTFITS: OutfitPalette[] = [
  {
    id: 'sapphire',
    labelBn: 'রয়েল স্যাফায়ার (নীল/সায়ান)',
    labelEn: 'Rayan Blue & Cyan',
    primary: 0x1d4ed8,
    secondary: 0x0f2e6e,
    accent: 0x38bdf8,
    metal: 0xcbd5e1,
    cssSwatch: 'linear-gradient(135deg, #1D4ED8, #38BDF8)',
  },
  {
    id: 'emerald',
    labelBn: 'এম্যারাল্ড ও সায়ান',
    labelEn: 'Aira Green & Cyan',
    primary: 0x059669,
    secondary: 0x064e3b,
    accent: 0x22d3ee,
    metal: 0xe2e8f0,
    cssSwatch: 'linear-gradient(135deg, #059669, #22D3EE)',
  },
  {
    id: 'violet',
    labelBn: 'বেগুনি ও নীল টেক',
    labelEn: 'Zayn Purple & Blue',
    primary: 0x6d28d9,
    secondary: 0x1e296b,
    accent: 0x38bdf8,
    metal: 0xe0e7ff,
    cssSwatch: 'linear-gradient(135deg, #6D28D9, #2563EB)',
  },
  {
    id: 'turquoise',
    labelBn: 'সবুজ ও ফিরোজা প্রকৃতি',
    labelEn: 'Mira Green & Turquoise',
    primary: 0x0f766e,
    secondary: 0x064e3b,
    accent: 0x2dd4bf,
    metal: 0xd1fae5,
    cssSwatch: 'linear-gradient(135deg, #0F766E, #2DD4BF)',
  },
  {
    id: 'amber_cyan',
    labelBn: 'কমলা ও সায়ান নির্মাতা',
    labelEn: 'Sami Orange & Cyan',
    primary: 0xea580c,
    secondary: 0x164e63,
    accent: 0x22d3ee,
    metal: 0xfef3c7,
    cssSwatch: 'linear-gradient(135deg, #EA580C, #22D3EE)',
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

export const QS_HAIRSTYLES: { id: HairStyleId; bn: string; en: string }[] = [
  { id: 'swept', bn: 'আধুনিক ওয়েভি (রায়ান স্টাইল)', en: 'Swept Adventure Hair' },
  { id: 'modest_wrap', bn: 'শালীন হিজাব ড্রেপ (আইরা স্টাইল)', en: 'Modest Flowing Hijab' },
  { id: 'tech_spiky', bn: 'আধুনিক টেক স্টাইল (জায়েন)', en: 'Modern Tech Cut' },
  { id: 'braided', bn: 'প্রাকৃতিক বেণী ও হেডব্যান্ড (মীরা)', en: 'Natural Braid & Band' },
  { id: 'short_crop', bn: 'স্পোর্টি ক্রপ (সামি স্টাইল)', en: 'Short Sport Crop' },
  { id: 'default', bn: 'ক্লাসিক ইউনিভার্সাল', en: 'Classic Natural' },
];

export const QS_OUTFIT_STYLES: { id: OutfitStyleId; bn: string; en: string }[] = [
  { id: 'adventurer', bn: 'অ্যাডভেঞ্চার জ্যাকেট', en: 'Adventure Jacket' },
  { id: 'tunic_modest', bn: 'শালীন এক্সপ্লোর টিউনিক', en: 'Modest Explorer Tunic' },
  { id: 'tech_vest', bn: 'ভবিষ্যৎমুখী টেক ভেস্ট', en: 'Futuristic Tech Vest' },
  { id: 'ranger_parka', bn: 'আউটডোর প্রকৃতি পারকা', en: 'Nature Ranger Parka' },
  { id: 'builder_rig', bn: 'ক্রিয়েটিভ ওভারশার্ট', en: 'Builder Overshirt' },
];

export const QS_SHOE_STYLES: { id: ShoeStyleId; bn: string; en: string }[] = [
  { id: 'trail_boots', bn: 'ট্রেইল বুট', en: 'Trail Boots' },
  { id: 'runner_sneakers', bn: 'স্পোর্টস স্নিকার্স', en: 'Sport Sneakers' },
  { id: 'ranger_greaves', bn: 'কমফোর্ট ফিল্ড বুট', en: 'Comfort Field Boots' },
];

export const QS_BACKPACK_STYLES: { id: BackpackStyleId; bn: string; en: string }[] = [
  { id: 'explorer_pack', bn: 'অভিযাত্রী ব্যাকপ্যাক', en: 'Explorer Backpack' },
  { id: 'field_notebook_pack', bn: 'ফিল্ড নোটবুক ব্যাগ', en: 'Field Notebook Pack' },
  { id: 'tech_jetpack', bn: 'টেক থ্রাস্টার প্যাক', en: 'Tech Thruster Pack' },
  { id: 'builder_toolkit', bn: 'ক্রিয়েটিভ টুলকিট', en: 'Creative Toolkit' },
  { id: 'none', bn: 'ব্যাকপ্যাক ছাড়া', en: 'No Backpack' },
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
    controlsHintBn: 'A/D বা সোয়াইপ লেন · Space লাফ · C ক্রাউচ · F অভিবাদন · P পজ',
    controlsHintEn: 'A/D Lanes · Space Jump · C Crouch · F Wave · P Pause',
  },
  {
    id: 'openworld',
    titleBn: 'এক্সপ্লোরেশন ওয়ার্ল্ড',
    titleEn: 'Exploration World',
    subtitleBn: 'নূর ভ্যালির গ্রাম, ৬টি রিলিক, ৪ প্রাজ্ঞ ও ৫ প্রধান চরিত্রের গল্প',
    subtitleEn: 'Roam Noor Valley, 6 Relics, 4 Elders & all 5 main cast companions',
    badgeBn: 'মুক্ত ভ্রমণ',
    badgeEn: 'Exploration',
    statusBn: 'রিলিক ও চরিত্রের গল্প',
    statusEn: 'Cast & Relics',
    unlockLevel: 1,
    accentHex: '#059669',
    controlsHintBn: 'WASD / ডি-প্যাডে হাঁটুন · বন্ধু ও রিলিকের কাছে গিয়ে কথা বলুন',
    controlsHintEn: 'WASD / D-Pad Walk · Shift Sprint · C Crouch · Approach cast allies',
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
    id: 'q_cast_reunion',
    world: 'openworld',
    titleBn: 'পাঁচ অভিযাত্রীর মিলন',
    titleEn: 'Team Reunion in Noor Valley',
    descBn: 'এক্সপ্লোরেশন ওয়ার্ল্ডে দলের বাকি ৪ প্রধান চরিত্রের সাথে কথা বলুন',
    descEn: 'Meet your 4 fellow QS World main characters in Exploration World',
    target: 4,
    rewardPoints: 220,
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
const VALID_CHARS = new Set<CharacterId>(['rayan', 'aira', 'zayn', 'mira', 'sami']);
const LEGACY_CHAR_MAP: Record<string, CharacterId> = {
  tariq: 'rayan',
  noor: 'aira',
  zayd: 'zayn',
  safiyya: 'mira',
};
const VALID_OUTFITS = new Set<OutfitThemeId>([
  'sapphire',
  'emerald',
  'cyan',
  'violet',
  'turquoise',
  'amber_cyan',
  'silver',
]);
const VALID_ACCESSORIES = new Set<AccessoryId>([
  'none',
  'satchel',
  'compass',
  'cape_clasp',
  'holo_visor',
  'climbing_hook',
]);
const VALID_HAIR = new Set<HairStyleId>([
  'default',
  'swept',
  'short_crop',
  'modest_wrap',
  'braided',
  'tech_spiky',
]);
const VALID_OUTFIT_STYLE = new Set<OutfitStyleId>([
  'adventurer',
  'tunic_modest',
  'tech_vest',
  'ranger_parka',
  'builder_rig',
]);
const VALID_SHOES = new Set<ShoeStyleId>(['trail_boots', 'runner_sneakers', 'ranger_greaves']);
const VALID_BACKPACK = new Set<BackpackStyleId>([
  'none',
  'explorer_pack',
  'field_notebook_pack',
  'tech_jetpack',
  'builder_toolkit',
]);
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

export function getDefaultCustomizationForCharacter(id: CharacterId): CharacterCustomization {
  const prof = QS_CHARACTERS.find((c) => c.id === id) ?? QS_CHARACTERS[0];
  return {
    hairStyle: prof.defaultHairStyle,
    outfitStyle: prof.defaultOutfitStyle,
    shoeStyle: prof.defaultShoeStyle,
    backpackStyle: prof.defaultBackpack,
    skinToneHex: prof.skinToneHex,
  };
}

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
    schemaVersion: 4,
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
    alliesMet: [],
    unlockedStoryBeats: ['story_ch1'],
    creativeStructures: DEFAULT_CREATIVE_PROPS.map((p) => ({ ...p })),
    creativeProjects: [
      { ...DEFAULT_PROJECT, structures: DEFAULT_CREATIVE_PROPS.map((p) => ({ ...p })) },
    ],
    activeCreativeProjectId: DEFAULT_PROJECT.id,
    selectedCharacter: 'rayan',
    selectedOutfit: 'sapphire',
    selectedAccessory: 'climbing_hook',
    customization: getDefaultCustomizationForCharacter('rayan'),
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
    voiceEnabled: true,
    voiceVolume: 0.85,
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
      localStorage.getItem(LEGACY_V3_KEY) ??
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

    const rawCharStr = String(parsed.selectedCharacter ?? '');
    const resolvedChar: CharacterId = VALID_CHARS.has(rawCharStr as CharacterId)
      ? (rawCharStr as CharacterId)
      : LEGACY_CHAR_MAP[rawCharStr] ?? def.selectedCharacter;

    const charDefaultCustom = getDefaultCustomizationForCharacter(resolvedChar);
    const rawCustom = parsed.customization ?? ({} as Partial<CharacterCustomization>);
    const customization: CharacterCustomization = {
      hairStyle: VALID_HAIR.has(rawCustom.hairStyle as HairStyleId)
        ? (rawCustom.hairStyle as HairStyleId)
        : charDefaultCustom.hairStyle,
      outfitStyle: VALID_OUTFIT_STYLE.has(rawCustom.outfitStyle as OutfitStyleId)
        ? (rawCustom.outfitStyle as OutfitStyleId)
        : charDefaultCustom.outfitStyle,
      shoeStyle: VALID_SHOES.has(rawCustom.shoeStyle as ShoeStyleId)
        ? (rawCustom.shoeStyle as ShoeStyleId)
        : charDefaultCustom.shoeStyle,
      backpackStyle: VALID_BACKPACK.has(rawCustom.backpackStyle as BackpackStyleId)
        ? (rawCustom.backpackStyle as BackpackStyleId)
        : charDefaultCustom.backpackStyle,
      skinToneHex:
        typeof rawCustom.skinToneHex === 'string' && /^#[0-9a-fA-F]{6}$/.test(rawCustom.skinToneHex)
          ? rawCustom.skinToneHex
          : charDefaultCustom.skinToneHex,
    };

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
      schemaVersion: 4,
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
      alliesMet: sanitizeStringArray(parsed.alliesMet),
      unlockedStoryBeats:
        sanitizeStringArray(parsed.unlockedStoryBeats).length > 0
          ? sanitizeStringArray(parsed.unlockedStoryBeats)
          : ['story_ch1'],
      creativeStructures: sanitizedStructures,
      creativeProjects: sanitizedProjects,
      activeCreativeProjectId,
      selectedCharacter: resolvedChar,
      selectedOutfit: VALID_OUTFITS.has(parsed.selectedOutfit as OutfitThemeId)
        ? (parsed.selectedOutfit as OutfitThemeId)
        : def.selectedOutfit,
      selectedAccessory: VALID_ACCESSORIES.has(parsed.selectedAccessory as AccessoryId)
        ? (parsed.selectedAccessory as AccessoryId)
        : def.selectedAccessory,
      customization,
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
      voiceEnabled: typeof parsed.voiceEnabled === 'boolean' ? parsed.voiceEnabled : def.voiceEnabled,
      voiceVolume:
        typeof parsed.voiceVolume === 'number' && Number.isFinite(parsed.voiceVolume)
          ? Math.max(0, Math.min(1, parsed.voiceVolume))
          : def.voiceVolume,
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
      schemaVersion: 4,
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
