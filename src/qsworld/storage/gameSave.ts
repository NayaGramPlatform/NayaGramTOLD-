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
  InventoryItemDef,
  LocaleLang,
  OutfitPalette,
  OutfitStyleId,
  OutfitThemeId,
  PlayerSaveState,
  QuestDef,
  ShoeStyleId,
  UpgradeItem,
} from '../types';

const SAVE_KEY = 'qs_astrava_save_v5';
const LEGACY_V4_KEY = 'qsworld_universe_save_v4';
const LEGACY_V3_KEY = 'qsworld_universe_save_v3';
const LEGACY_V2_KEY = 'qsworld_universe_save_v2';
const LEGACY_V1_KEY = 'qsworld_universe_save_v1';

export const QS_CHARACTERS: CharacterProfile[] = [
  {
    id: 'rayan',
    codeName: 'CHARACTER 01',
    nameBn: 'রায়ান — দ্য অ্যাডভেঞ্চারার',
    nameEn: 'Rayan — The Adventurer',
    titleBn: 'নেভিগেটর ও প্রাচীন পথের অভিযাত্রী',
    titleEn: 'Lead Navigator & Citadel Explorer',
    roleBn: 'অভিযাত্রী, নেভিগেটর ও পর্বতারোহী',
    roleEn: 'Main Adventurer & Pathfiner',
    originBn: 'আস্ত্রাভা প্রাচীর-নগরী',
    originEn: 'Astrava Ridge Citadel',
    personalityBn: 'সাহসী, কৌতূহলী, স্থিরবুদ্ধি ও দলের দায়িত্বশীল পথপ্রদর্শক।',
    personalityEn: 'Brave, curious, steady-hearted, and a protective squad leader.',
    backstoryBn:
      'নীল ও সায়ান অভিযাত্রী জ্যাকেট, আরোহণ-দড়ি এবং প্রাচীন কম্পাসসহ রায়ান আস্ত্রাভার হারানো রাজ্যের ভাঙা সেতু ও আকাশ-দ্বীপে দলকে নিরাপদ পথে নেতৃত্ব দেন।',
    backstoryEn:
      'Outfitted in a deep blue-and-cyan expedition jacket and climbing rig, Rayan leads expeditions across broken citadel bridges and skybound cliffs.',
    abilityBn: '+১ অতিরিক্ত এনার্জি হার্ট ও সুনির্দিষ্ট জাম্প-ব্যালেন্স',
    abilityEn: '+1 Extra Energy Heart & Precision Traversal Balance',
    idleBehaviorBn: 'স্থির অবস্থায় দিগন্ত পর্যবেক্ষণ ও হাতঘড়ির কম্পাস পরীক্ষা করেন',
    idleBehaviorEn: 'Scans the horizon and calibrates his wrist navigation compass',
    defaultOutfit: 'sapphire',
    defaultHairStyle: 'swept',
    defaultOutfitStyle: 'adventurer',
    defaultShoeStyle: 'trail_boots',
    defaultBackpack: 'explorer_pack',
    defaultAccessory: 'climbing_hook',
    skinToneHex: '#E0AC8B',
    hairColorHex: '#1F2430',
    eyeColorHex: '#1B3A5C',
    speedBonus: 1.04,
    magnetBonus: 1.06,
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
    nameBn: 'আইরা — দ্য এক্সপ্লোরার',
    nameEn: 'Aira — The Explorer',
    titleBn: 'প্রত্ন-গবেষক ও ক্রিস্টাল বিশারদ',
    titleEn: 'Ancient Lore Scholar & Prism Explorer',
    roleBn: 'গবেষক, পর্যবেক্ষক ও ধাঁধা-বিশারদ',
    roleEn: 'Main Explorer & Geometry Decoder',
    originBn: 'হিকমাহ ক্রিস্টাল আর্কাইভ',
    originEn: 'Hikmah Crystal Archive',
    personalityBn: 'মেধাবী, সৃজনশীল, চিন্তাশীল ও ধীরস্থির বিশ্লেষক।',
    personalityEn: 'Brilliant, thoughtful, calm under pressure, and insightful.',
    backstoryBn:
      'সবুজ ও সায়ান শালীন অ্যাডভেঞ্চার টিউনিক ও জ্যামিতিক প্রিজম লেন্স নিয়ে আইরা আস্ত্রাভার প্রাচীন শ্রাইন ও হারানো শিলালিপির রহস্য উন্মোচন করেন।',
    backstoryEn:
      'Wearing an emerald-and-cyan modest explorer tunic and celestial prism, Aira decodes the glowing shrines and lost inscriptions of Astrava.',
    abilityBn: '+১২% চলার গতি ও দ্রুততর শ্রাইন/রিলিক সমন্বয়',
    abilityEn: '+12% Agility & Extended Shrine Resonance Sensing',
    idleBehaviorBn: 'স্থির অবস্থায় আলোর প্রিজম ঘুরিয়ে প্রাচীন চিহ্ন বিশ্লেষণ করেন',
    idleBehaviorEn: 'Inspects a luminous crystal prism and studies ancient runes',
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
    nameBn: 'জায়েন — দ্য ইনভেন্টর',
    nameEn: 'Zayn — The Inventor',
    titleBn: 'যন্ত্র-উদ্ভাবক ও উইন্ড-লিফট ইঞ্জিনিয়ার',
    titleEn: 'Kinetic Inventor & Resonance Engineer',
    roleBn: 'প্রযুক্তি, উদ্ভাবন ও যন্ত্রবিদ',
    roleEn: 'Gadget Inventor & Tech Specialist',
    originBn: 'লুমিনা স্কাই ওয়ার্কশপ',
    originEn: 'Lumina Sky Workshop',
    personalityBn: 'উদ্ভাবনী, বিশ্লেষণধর্মী, রসবোধসম্পন্ন ও উপস্থিতবুদ্ধি সম্পন্ন।',
    personalityEn: 'Inventive, analytical, witty, and endlessly resourceful.',
    backstoryBn:
      'বেগুনি ও নীল আধুনিক টেক-ভেস্ট এবং হোলো-ভাইজর গ্যাজেটসহ জায়েন হারানো রাজ্যের বায়ু-লিফট ও প্রাচীন যান্ত্রিক সেতু সচল করেন।',
    backstoryEn:
      'Equipped with a royal-purple utility vest and wrist holo-scanner, Zayn reactivates Astrava’s wind-lift pads and kinetic resonators.',
    abilityBn: '+২৮% অরব ম্যাগনেট রেডিয়াস ও দীর্ঘায়িত এনার্জি বুস্ট',
    abilityEn: '+28% Starlight Magnet Radius & Extended Glide Boost',
    idleBehaviorBn: 'স্থির অবস্থায় হোলো-ভাইজর ট্যাপ করে স্ক্যানার টিউন করেন',
    idleBehaviorEn: 'Taps his holographic wrist scanner and adjusts lens telemetry',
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
      labelBn: 'প্রাণবন্ত ও স্পষ্ট কণ্ঠ (Crisp Analytical)',
      labelEn: 'Crisp Analytical Voice',
    },
  },
  {
    id: 'mira',
    codeName: 'CHARACTER 04',
    nameBn: 'মীরা — দ্য নেচার গার্ডিয়ান',
    nameEn: 'Mira — The Nature Guardian',
    titleBn: 'অরণ্য-রক্ষক ও বাস্তুতন্ত্র গবেষক',
    titleEn: 'Grove Keeper & Botanical Cartographer',
    roleBn: 'প্রকৃতিবিদ ও পরিবেশ সংরক্ষক',
    roleEn: 'Nature Guardian & Field Botanist',
    originBn: 'এমেরাল্ড ওয়াটারফল গ্রোভ',
    originEn: 'Emerald Waterfall Grove',
    personalityBn: 'ধৈর্যশীল, সূক্ষ্ম পর্যবেক্ষক, সদয় ও প্রকৃতিপ্রেমী।',
    personalityEn: 'Patient, gentle, deeply observant, and attuned to living realms.',
    backstoryBn:
      'ফিরোজা-সবুজ পারকা, বেণী ও ফিল্ড নোটবুকসহ মীরা আস্ত্রাভার প্রাচীন অরণ্য, ঝর্ণা ও আকাশ-দ্বীপের দুর্লভ উদ্ভিদ-নিদর্শন সংরক্ষণ করেন।',
    backstoryEn:
      'Wearing a turquoise ranger parka and carrying a botanical leather journal, Mira safeguards Astrava’s sunlit groves and waterfall sanctuaries.',
    abilityBn: '+২৫% রিলিক অনুসন্ধান ক্ষমতা ও +৬% বন-গতি',
    abilityEn: '+25% Relic Discovery Sense & +6% Forest Agility',
    idleBehaviorBn: 'স্থির অবস্থায় নোটবুক খুলে প্রকৃতির ছন্দ লিপিবদ্ধ করেন',
    idleBehaviorEn: 'Checks her botanical field journal and listens to the breeze',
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
    id: 'nabil',
    codeName: 'CHARACTER 05',
    nameBn: 'নাবিল — দ্য ক্রিয়েটিভ বিল্ডার (বাংলাদেশী)',
    nameEn: 'Nabil — The Creative Builder (Bangladeshi)',
    titleBn: 'স্থপতি, নকশাকার ও সেতু-নির্মাতা',
    titleEn: 'Master Builder & Terracotta-Cyan Architect',
    roleBn: 'সৃজনশীল স্থপতি ও অভিযাত্রী',
    roleEn: 'Creative Architect & Structural Explorer',
    originBn: 'বাংলাদেশের সবুজ নদী-তীরবর্তী স্থাপত্য-গ্রাম',
    originEn: 'Riverine Craft Village, Bangladesh',
    personalityBn: 'উদ্যমী, কল্পনাপ্রবণ, অতিথিপরায়ণ, বিনয়ী ও দলগত কাজে অনন্য।',
    personalityEn: 'Imaginative, resilient, humble, warm-hearted, and mastery-focused.',
    backstoryBn:
      'বাংলাদেশের চিরায়ত নদী, পোড়ামাটি ও জামদানি-জ্যামিতির প্রেরণা নিয়ে বড় হওয়া নাবিল তার ডিজিটাল স্কেচ-বোর্ড ও টুলকিট দিয়ে আস্ত্রাভার ভাঙা সেতু, খিলান ও মণ্ডপ পুনর্নির্মাণ করেন।',
    backstoryEn:
      'Raised amid the lush rivers and terracotta craft heritage of Bangladesh, Nabil carries a precision toolkit and architectural slate to restore Astrava’s bridges and sanctuaries.',
    abilityBn: '+১০% দৌড় গতি ও +২০% ক্রিয়েটিভ বিল্ডার পয়েন্ট',
    abilityEn: '+10% Sprint Velocity & +20% Architect Craft Bonus',
    idleBehaviorBn: 'স্থির অবস্থায় স্থাপত্য স্কেচ পরীক্ষা করে সূক্ষ্ম মাপ নেন',
    idleBehaviorEn: 'Sketches bridge geometry and sights elevations with his draft hand',
    defaultOutfit: 'cyan',
    defaultHairStyle: 'short_crop',
    defaultOutfitStyle: 'builder_rig',
    defaultShoeStyle: 'runner_sneakers',
    defaultBackpack: 'builder_toolkit',
    defaultAccessory: 'compass',
    skinToneHex: '#C9926E',
    hairColorHex: '#181A22',
    eyeColorHex: '#1F2937',
    speedBonus: 1.1,
    magnetBonus: 1.12,
    shieldCharges: 0,
    boostBonusSec: 0.35,
    puzzleBonusSec: 0.12,
    headgear: 'builder_crop',
    portraitUrl: '/assets/characters/samia.png',
    voice: {
      pitch: 1.0,
      rate: 1.02,
      baseFreq: 182,
      timbre: 'triangle',
      labelBn: 'আন্তরিক ও প্রাণবন্ত কণ্ঠ (Warm Craft Voice)',
      labelEn: 'Warm & Energetic Craft Voice',
    },
  },
];

export const QS_OUTFITS: OutfitPalette[] = [
  {
    id: 'sapphire',
    labelBn: 'ডিপ স্যাফায়ার ও সায়ান',
    labelEn: 'Deep Sapphire & Cyan',
    primary: 0x1d4ed8,
    secondary: 0x0b2554,
    accent: 0x38bdf8,
    metal: 0xcbd5e1,
    cssSwatch: 'linear-gradient(135deg, #1D4ED8, #38BDF8)',
  },
  {
    id: 'emerald',
    labelBn: 'এমেরাল্ড ও সায়ান',
    labelEn: 'Astrava Emerald & Cyan',
    primary: 0x059669,
    secondary: 0x064e3b,
    accent: 0x22d3ee,
    metal: 0xe2e8f0,
    cssSwatch: 'linear-gradient(135deg, #059669, #22D3EE)',
  },
  {
    id: 'violet',
    labelBn: 'রয়েল পার্পল ও নীল',
    labelEn: 'Astrava Purple & Blue',
    primary: 0x6d28d9,
    secondary: 0x1e296b,
    accent: 0x38bdf8,
    metal: 0xe0e7ff,
    cssSwatch: 'linear-gradient(135deg, #6D28D9, #2563EB)',
  },
  {
    id: 'turquoise',
    labelBn: 'প্রকৃতি ফিরোজা ও এমেরাল্ড',
    labelEn: 'Grove Turquoise & Emerald',
    primary: 0x0f766e,
    secondary: 0x064e3b,
    accent: 0x2dd4bf,
    metal: 0xd1fae5,
    cssSwatch: 'linear-gradient(135deg, #0F766E, #2DD4BF)',
  },
  {
    id: 'cyan',
    labelBn: 'বাংলাদেশী নাবিল — সায়ান ও পান্না',
    labelEn: 'Nabil Cyan & River Emerald',
    primary: 0x0891b2,
    secondary: 0x0c364d,
    accent: 0x10b981,
    metal: 0xdbeafe,
    cssSwatch: 'linear-gradient(135deg, #0891B2, #10B981)',
  },
  {
    id: 'amber_cyan',
    labelBn: 'টেরাকোটা ও সায়ান কারুশিল্প',
    labelEn: 'Terracotta & Cyan Craft',
    primary: 0xc2410c,
    secondary: 0x164e63,
    accent: 0x22d3ee,
    metal: 0xf1f5f9,
    cssSwatch: 'linear-gradient(135deg, #C2410C, #22D3EE)',
  },
  {
    id: 'silver',
    labelBn: 'প্লাটিনাম ও ইলেকট্রিক সায়ান',
    labelEn: 'Titanium & Electric Cyan',
    primary: 0x334155,
    secondary: 0x1e293b,
    accent: 0x22d3ee,
    metal: 0xf1f5f9,
    cssSwatch: 'linear-gradient(135deg, #334155, #CBD5E1)',
  },
];

export const QS_HAIRSTYLES: { id: HairStyleId; bn: string; en: string }[] = [
  { id: 'swept', bn: 'ওয়েভি এক্সপ্লোরার (রায়ান)', en: 'Swept Adventure Hair (Rayan)' },
  { id: 'modest_wrap', bn: 'শালীন হিজাব ড্রেপ (আইরা)', en: 'Modest Flowing Wrap (Aira)' },
  { id: 'tech_spiky', bn: 'ফিউচার টেক স্টাইল (জায়েন)', en: 'Tech Spiky Cut (Zayn)' },
  { id: 'braided', bn: 'প্রাকৃতিক বেণী ও ব্যান্ড (মীরা)', en: 'Natural Braid & Band (Mira)' },
  { id: 'short_crop', bn: 'আধুনিক টেক্সচার্ড ক্রপ (নাবিল)', en: 'Textured Architect Crop (Nabil)' },
  { id: 'default', bn: 'ক্লাসিক ইউনিভার্সাল', en: 'Classic Natural' },
];

export const QS_OUTFIT_STYLES: { id: OutfitStyleId; bn: string; en: string }[] = [
  { id: 'adventurer', bn: 'অ্যাডভেঞ্চার জ্যাকেট', en: 'Adventure Jacket' },
  { id: 'tunic_modest', bn: 'শালীন এক্সপ্লোর টিউনিক', en: 'Modest Explorer Tunic' },
  { id: 'tech_vest', bn: 'ভবিষ্যৎমুখী টেক ভেস্ট', en: 'Futuristic Tech Vest' },
  { id: 'ranger_parka', bn: 'আউটডোর প্রকৃতি পারকা', en: 'Nature Ranger Parka' },
  { id: 'builder_rig', bn: 'স্থপতি ওভারশার্ট ও বেল্ট', en: 'Architect Utility Jacket' },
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
  { id: 'builder_toolkit', bn: 'নাবিলের আর্কিটেক্ট টুলকিট', en: 'Architect Craft Toolkit' },
  { id: 'none', bn: 'ব্যাকপ্যাক ছাড়া', en: 'No Backpack' },
];

export const QS_INVENTORY_ITEMS: InventoryItemDef[] = [
  {
    id: 'item_astrava_compass',
    nameBn: 'আস্ত্রাভা কম্পাস (Astrava Compass)',
    nameEn: 'Astrava Horizon Compass',
    categoryBn: 'নেভিগেশন গিয়ার',
    categoryEn: 'Navigation Gear',
    descBn: 'অ্যাডভেঞ্চার রাজ্যে কাছাকাছি প্রাচীন শ্রাইন ও আকাশ-সেতুর দিকনির্দেশনা দেয়।',
    descEn: 'Calibrated compass used across Astrava’s valleys, bridges, and floating peaks.',
    unlockedByDefault: true,
  },
  {
    id: 'item_hikmah_prism',
    nameBn: 'হিকমাহ প্রিজম লেন্স',
    nameEn: 'Hikmah Resonance Prism',
    categoryBn: 'প্রত্ন-সরঞ্জাম',
    categoryEn: 'Relic Lens',
    descBn: 'লুকানো ক্রিস্টাল ও প্রাচীন শ্রাইনের আলো জাগ্রত করতে সাহায্য করে।',
    descEn: 'Detects harmonic resonance from ancient shrines and crystal relics.',
    unlockedByDefault: true,
  },
  {
    id: 'item_wind_stabilizer',
    nameBn: 'উইন্ড-লিফট স্টেবিলাইজার',
    nameEn: 'Wind-Lift Sky Stabilizer',
    categoryBn: 'আকাশ-ভ্রমণ গিয়ার',
    categoryEn: 'Aerial Traversal',
    descBn: 'ফ্লোটিং স্কাই আইল্যান্ডে উড়ে ওঠার সময় মসৃণ অবতরণ নিশ্চিত করে।',
    descEn: 'Stabilizes upward air currents when ascending to the Floating Crystal Islands.',
    unlockedByDefault: true,
  },
  {
    id: 'item_nabil_draftboard',
    nameBn: 'নাবিলের আর্কিটেক্ট স্লেট',
    nameEn: 'Nabil’s Architect Slate',
    categoryBn: 'নির্মাণ সরঞ্জাম',
    categoryEn: 'Craft Blueprint',
    descBn: 'বাংলার জ্যামিতিক কারুকাজ ও আধুনিক ৩ডি স্ট্রাকচার নকশা সংরক্ষণ করে।',
    descEn: 'Stores geometric courtyard and bridge blueprints crafted in Bangladesh.',
    unlockedByDefault: true,
  },
];

export const QS_WORLDS: GameWorldDef[] = [
  {
    id: 'adventure',
    titleBn: 'আস্ত্রাভা: দ্য লস্ট কিংডম',
    titleEn: 'ASTRAVA: THE LOST KINGDOM',
    subtitleBn:
      'ফ্ল্যাগশিপ ৩ডি ওপেন-অ্যাডভেঞ্চার: অরণ্য, নদী, ঝর্ণা, প্রাচীন দুর্গ, আকাশ-দ্বীপ, ৩ শ্রাইন, ৮ রিলিক ও ৫ চরিত্র।',
    subtitleEn:
      'Flagship 3D open-landscape adventure: sculpted hills, flowing river & waterfall, ruins, bridges, wind-lift sky islands & 3 Shrines.',
    badgeBn: 'ফ্ল্যাগশিপ ৩ডি অভিযান',
    badgeEn: 'Flagship 3D Realm',
    statusBn: 'সম্পূর্ণ খেলার উপযোগী',
    statusEn: 'Full 3D Playable',
    unlockLevel: 1,
    accentHex: '#06B6D4',
    controlsHintBn: 'ভার্চুয়াল জয়স্টিক / WASD · ড্র্যাগ ক্যামেরা · লাফ · E সক্রিয় করুন',
    controlsHintEn: 'Virtual Joystick / WASD · Touch Drag Orbit · Jump · Interact (E)',
    featured: true,
  },
  {
    id: 'openworld',
    titleBn: 'আস্ত্রাভা ওয়েসিস: মুক্ত ভ্রমণ',
    titleEn: 'Astrava Oasis Free-Roam',
    subtitleBn: 'দলের বাকি ৪ সদস্য ও ৪ প্রাজ্ঞের সাথে মুক্তভাবে কথা বলুন এবং রিলিক সংগ্রহ করুন',
    subtitleEn: 'Roam freely, speak with cast companions & elders, and recover 6 Valley Relics',
    badgeBn: 'মুক্ত ভ্রমণ',
    badgeEn: 'Free Exploration',
    statusBn: 'গল্প ও সংলাপ',
    statusEn: 'Cast & Relics',
    unlockLevel: 1,
    accentHex: '#10B981',
    controlsHintBn: 'জয়স্টিক / WASD হাঁটুন · ক্যামেরা ঘোরান · সঙ্গীদের সাথে কথা বলুন',
    controlsHintEn: 'Joystick / WASD Move · Camera Orbit · Approach Companions',
  },
  {
    id: 'puzzle',
    titleBn: 'আস্ত্রাভা ক্রিস্টাল স্যাংকটাম',
    titleEn: 'Astrava Crystal Sanctum',
    subtitleBn: '৪ ধাপের জ্যামিতিক ক্রিস্টাল মেমোরি ও লজিক সিকোয়েন্স পরীক্ষা',
    subtitleEn: '4-round geometric resonance crystal sequence trial',
    badgeBn: 'ধাঁধা',
    badgeEn: 'Logic Trial',
    statusBn: 'ইন্টারেক্টিভ পাজল',
    statusEn: '4-Round Trial',
    unlockLevel: 1,
    accentHex: '#8B5CF6',
    controlsHintBn: 'উজ্জ্বল ক্রিস্টালের ক্রম দেখে ট্যাপ বা ১-৪ বাটন ব্যবহার করুন',
    controlsHintEn: 'Watch illuminated crystal sequence then tap pillars or 1–4',
  },
  {
    id: 'creative',
    titleBn: 'আস্ত্রাভা স্থপতি প্রাঙ্গণ',
    titleEn: 'Astrava Architect Grounds',
    subtitleBn: 'রোটেট, স্কেল, আনডু/রিডু ও সেভ-লোড প্রজেক্টসহ ৩ডি উদ্যান নির্মাণ',
    subtitleEn: '3D Creative Courtyard Sandbox with rotate, scale & saved projects',
    badgeBn: 'ক্রিয়েটিভ',
    badgeEn: '3D Builder',
    statusBn: 'সেভ-লোড প্রোজেক্ট',
    statusEn: 'Project Slots',
    unlockLevel: 1,
    accentHex: '#0EA5E9',
    controlsHintBn: 'চরিত্র সরিয়ে নিচের টুলবার থেকে খিলান, মণ্ডপ ও ফোয়ারা বসান',
    controlsHintEn: 'Move cursor with character · Rotate, Scale & Place 3D structures',
  },
  {
    id: 'racing',
    titleBn: 'আস্ত্রাভা স্কাই-গ্লাইডার সার্কিট',
    titleEn: 'Astrava Sky-Glider Circuit',
    subtitleBn: '৩ডি হোভার-গ্লাইডারে এআই প্রতিদ্বন্দ্বীদের সাথে ৩ ল্যাপ টার্বো রেস',
    subtitleEn: '3-lap Hover-Glider circuit against AI rivals & energy boost pads',
    badgeBn: 'রেসিং',
    badgeEn: 'Hover Circuit',
    statusBn: 'এআই প্রতিদ্বন্দ্বী সহ',
    statusEn: 'vs AI Rivals',
    unlockLevel: 1,
    accentHex: '#2563EB',
    controlsHintBn: 'W/জয়স্টিক সামনে · A/D বামে-ডানে · সায়ান প্যাডে টার্বো',
    controlsHintEn: 'Joystick / WASD to steer & throttle across cyan turbo pads',
  },
  {
    id: 'education',
    titleBn: 'আস্ত্রাভা কসমস মানমন্দির',
    titleEn: 'Astrava Cosmos Observatory',
    subtitleBn: 'সূর্য, পৃথিবী, চাঁদ, মঙ্গল, বৃহস্পতি, শনি ও ওরিয়ন নক্ষত্রমণ্ডল পর্যবেক্ষণ',
    subtitleEn: 'Interactive 3D Solar System, Saturn Rings & Sirius/Orion starfield',
    badgeBn: 'মহাকাশ বিজ্ঞান',
    badgeEn: 'Observatory',
    statusBn: 'বৈজ্ঞানিক অন্বেষণ',
    statusEn: '3D Orrery Lab',
    unlockLevel: 1,
    accentHex: '#14B8A6',
    controlsHintBn: 'স্ক্রিনে ড্র্যাগ করে ঘোরান · গ্রহ বা তারায় ক্লিক করে ফোকাস করুন',
    controlsHintEn: 'Drag to orbit · Tap any celestial body to focus & inspect facts',
  },
  {
    id: 'multiplayer',
    titleBn: 'আস্ত্রাভা স্কোয়াড প্লাজা',
    titleEn: 'Astrava Squad Staging Hub',
    subtitleBn: 'লোকাল কো-অপ সহচর প্রিভিউ ও রুম কোড স্টেইজিং',
    subtitleEn: 'Local squad preview, room code generator & multiplayer blueprint',
    badgeBn: 'লোকাল কো-অপ',
    badgeEn: 'Local Preview',
    statusBn: 'প্রস্তুত স্টেইজিং',
    statusEn: 'Squad Ready',
    unlockLevel: 1,
    accentHex: '#6366F1',
    controlsHintBn: 'সহচর চালু করুন ও স্কোয়াড রুম কোড দেখুন',
    controlsHintEn: 'Preview co-op companion animations & room staging architecture',
  },
];

export const QS_QUESTS: QuestDef[] = [
  {
    id: 'q_noor_150',
    world: 'adventure',
    titleBn: 'আস্ত্রাভার প্রথম আলো',
    titleEn: 'First Spark of Astrava',
    descBn: 'অ্যাডভেঞ্চার ও বিভিন্ন ওয়ার্ল্ড থেকে মোট ১৫০ এনার্জি পয়েন্ট অর্জন করুন',
    descEn: 'Earn 150 total Astrava Points across your explorations',
    target: 150,
    rewardPoints: 120,
  },
  {
    id: 'q_adventure_clear',
    world: 'adventure',
    titleBn: 'দ্য লস্ট কিংডম জয়',
    titleEn: 'Awaken The Lost Kingdom',
    descBn: 'লস্ট কিংডমের ৩টি প্রাচীন শ্রাইন সক্রিয় করে প্রধান স্যাংকচুয়ারি গেট সম্পূর্ণ করুন',
    descEn: 'Awaken all 3 Ancient Shrines and complete The Lost Kingdom',
    target: 1,
    rewardPoints: 240,
  },
  {
    id: 'q_openworld_elders',
    world: 'openworld',
    titleBn: 'প্রাজ্ঞ পথপ্রদর্শকদের দর্শন',
    titleEn: 'Wisdom of the Keepers',
    descBn: 'ওয়েসিস বা রাজ্যে ৪ জন প্রাজ্ঞ গাইডের সাথে কথা বলুন',
    descEn: 'Speak with all 4 wise keepers across Astrava realms',
    target: 4,
    rewardPoints: 200,
  },
  {
    id: 'q_cast_reunion',
    world: 'openworld',
    titleBn: 'পাঁচ অভিযাত্রীর ঐক্য',
    titleEn: 'Squad of Five Reunion',
    descBn: 'দলের বাকি ৪ প্রধান চরিত্র (রায়ান, আইরা, জায়েন, মীরা, নাবিল) সবার সাথে দেখা করুন',
    descEn: 'Greet all 4 fellow QS Astrava cast members in the field',
    target: 4,
    rewardPoints: 220,
  },
  {
    id: 'q_puzzle_master',
    world: 'puzzle',
    titleBn: 'হিকমাহ স্তম্ভ সমাধান',
    titleEn: 'Keeper of Crystal Order',
    descBn: 'ক্রিস্টাল স্যাংকটামে ৪টি ধাপ সমাধান করুন',
    descEn: 'Solve 4 geometric crystal harmony rounds',
    target: 4,
    rewardPoints: 200,
  },
  {
    id: 'q_creative_builder',
    world: 'creative',
    titleBn: 'নাবিলের স্থাপত্য উদ্যান',
    titleEn: 'Architect of Astrava',
    descBn: 'ক্রিয়েটিভ প্রাঙ্গণে অন্তত ৩টি ৩ডি স্থাপনা তৈরি ও সংরক্ষণ করুন',
    descEn: 'Place and save 3 structures in Creative Architect Grounds',
    target: 3,
    rewardPoints: 160,
  },
  {
    id: 'q_racing_lap',
    world: 'racing',
    titleBn: 'স্কাই-গ্লাইডার সার্কিট জয়',
    titleEn: 'Sky-Glider Finisher',
    descBn: 'স্কাই-গ্লাইডার রেসে ৩ ল্যাপের ১টি সম্পূর্ণ রেস শেষ করুন',
    descEn: 'Complete a full 3-lap Hover-Glider Grand Prix',
    target: 1,
    rewardPoints: 180,
  },
];

export const QS_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_steps',
    titleBn: 'আস্ত্রাভা অভিযাত্রী',
    titleEn: 'Astrava Pathfinder',
    descBn: '২০০+ মোট এনার্জি পয়েন্ট অর্জন সম্পন্ন',
    descEn: 'Reach 200 total Astrava Points',
    rewardPoints: 75,
  },
  {
    id: 'ach_adventure_champion',
    titleBn: 'হারানো রাজ্যের বিজয়ী',
    titleEn: 'Savior of the Lost Kingdom',
    descBn: 'ASTRAVA: THE LOST KINGDOM সম্পূর্ণ সম্পন্ন হয়েছে',
    descEn: 'Complete ASTRAVA: THE LOST KINGDOM main adventure',
    rewardPoints: 160,
  },
  {
    id: 'ach_relic_hunter',
    titleBn: 'ক্রিস্টাল রিলিক অনুসন্ধানী',
    titleEn: 'Crystal Relic Seeker',
    descBn: '৪টি বা ততোধিক প্রাচীন জ্ঞান-রিলিক উদ্ধার করা হয়েছে',
    descEn: 'Discover 4 or more luminous Knowledge Relics',
    rewardPoints: 110,
  },
  {
    id: 'ach_racer',
    titleBn: 'স্কাই-গ্লাইডার চ্যাম্পিয়ন',
    titleEn: 'Cyan Circuit Champion',
    descBn: 'হোভার-গ্লাইডার সার্কিটের ৩ ল্যাপ সম্পন্ন',
    descEn: 'Finish a full Sky-Glider Circuit Grand Prix',
    rewardPoints: 125,
  },
  {
    id: 'ach_architect',
    titleBn: 'ক্রিয়েটিভ স্থপতি',
    titleEn: 'Master Kingdom Architect',
    descBn: '৩ডি উদ্যান নির্মাণে ৫টি স্থাপনা সংরক্ষিত হয়েছে',
    descEn: 'Save 5 custom 3D structures in Architect Grounds',
    rewardPoints: 150,
  },
];

export const QS_UPGRADES: UpgradeItem[] = [
  {
    id: 'lantern',
    nameBn: 'সায়ান অরব ম্যাগনেট লণ্ঠন',
    nameEn: 'Astral Magnet Lantern',
    descBn: 'অরব ও রিলিক আকর্ষণের দূরত্ব বাড়ায় (+১৫% প্রতি লেভেল)',
    descEn: 'Expands orb & relic collection radius (+15% per level)',
    maxLevel: 5,
    baseCost: 120,
  },
  {
    id: 'boots',
    nameBn: 'স্কাই-ড্যাশ বুট',
    nameEn: 'Zephyr Stride Boots',
    descBn: 'দৌড়ানো ও পাহাড়ে চড়ার গতি বৃদ্ধি করে (+৮% প্রতি লেভেল)',
    descEn: 'Boosts exploration sprint & hover speed (+8% per level)',
    maxLevel: 5,
    baseCost: 140,
  },
  {
    id: 'shield',
    nameBn: 'আস্ত্রাভা এনার্জি শিল্ড',
    nameEn: 'Astrava Resilience Shield',
    descBn: 'লস্ট কিংডমে অতিরিক্ত এনার্জি হৃদয় সুরক্ষা যোগ করে',
    descEn: 'Grants extra energy heart capacity in The Lost Kingdom',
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
  id: 'proj_astrava_citadel',
  name: 'Astrava Citadel Courtyard',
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
const VALID_CHARS = new Set<CharacterId>(['rayan', 'aira', 'zayn', 'mira', 'nabil']);
export const LEGACY_CHAR_MAP: Record<string, CharacterId> = {
  tariq: 'rayan',
  noor: 'aira',
  zayd: 'zayn',
  safiyya: 'mira',
  sami: 'nabil',
  samia: 'nabil',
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

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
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
  return {
    checkpoint,
    posX: clampNum(r.posX, 0, -90, 90),
    posY: clampNum(r.posY, 0.5, -5, 40),
    posZ: clampNum(r.posZ, 26, -90, 90),
    yaw: clampNum(r.yaw, Math.PI, -Math.PI * 2, Math.PI * 2),
    sessionScore: clampInt(r.sessionScore, 0, 0, 100000),
    orbsInRun: clampInt(r.orbsInRun, 0, 0, 1000),
    hearts: clampInt(r.hearts, 3, 1, 10),
    activatedShrineIds: sanitizeStringArray(r.activatedShrineIds),
    collectedKingdomRelicIds: sanitizeStringArray(r.collectedKingdomRelicIds),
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
    schemaVersion: 5,
    playerName: 'মুসাফির',
    noorPoints: 120,
    totalCollectedOrbs: 0,
    relicsFound: 0,
    collectedRelicIds: [],
    shrinesActivated: [],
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
    ambientEnabled: true,
    voiceEnabled: true,
    musicVolume: 0.65,
    sfxVolume: 0.85,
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
      localStorage.getItem(LEGACY_V4_KEY) ??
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

    const migratedAllies = sanitizeStringArray(parsed.alliesMet).map(
      (id) => LEGACY_CHAR_MAP[id] ?? id
    );

    return {
      schemaVersion: 5,
      playerName:
        typeof parsed.playerName === 'string' && parsed.playerName.trim().length > 0
          ? parsed.playerName.slice(0, 24)
          : def.playerName,
      noorPoints: migratedPoints,
      totalCollectedOrbs: clampInt(parsed.totalCollectedOrbs, 0),
      relicsFound: clampInt(parsed.relicsFound, 0),
      collectedRelicIds: sanitizeStringArray(parsed.collectedRelicIds),
      shrinesActivated: sanitizeStringArray(parsed.shrinesActivated),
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
      alliesMet: Array.from(new Set(migratedAllies)),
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
      ambientEnabled:
        typeof parsed.ambientEnabled === 'boolean' ? parsed.ambientEnabled : def.ambientEnabled,
      voiceEnabled: typeof parsed.voiceEnabled === 'boolean' ? parsed.voiceEnabled : def.voiceEnabled,
      musicVolume: clampNum(parsed.musicVolume, def.musicVolume, 0, 1),
      sfxVolume: clampNum(parsed.sfxVolume, def.sfxVolume, 0, 1),
      voiceVolume: clampNum(parsed.voiceVolume, def.voiceVolume, 0, 1),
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
      schemaVersion: 5,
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
