export interface OasisNpcDef {
  id: string;
  nameBn: string;
  nameEn: string;
  titleBn: string;
  titleEn: string;
  x: number;
  z: number;
  color: number;
  dialogueBn: string;
  dialogueEn: string;
  reward: number;
}

export interface CosmosNodeDef {
  id: string;
  nameBn: string;
  nameEn: string;
  arabic: string;
  reflectionTitleBn: string;
  reflectionTitleEn: string;
  ayahRefBn: string;
  ayahRefEn: string;
  factBn: string;
  factEn: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  color: number;
  emissive: number;
  hasRing?: boolean;
}

export const OASIS_NPCS: OasisNpcDef[] = [
  {
    id: 'npc_imam_tariq',
    nameBn: 'প্রাজ্ঞ তারিক',
    nameEn: 'Elder Tariq',
    titleBn: 'নূর প্রাঙ্গণের পথপ্রদর্শক',
    titleEn: 'Guardian of Noor Courtyard',
    x: 0,
    z: -14,
    color: 0x059669,
    dialogueBn:
      'আসসালামু আলাইকুম মুসাফির! প্রতিটি মহৎ যাত্রা শুরু হয় ধৈর্য ও সততা দিয়ে। নূর ভ্যালির ছড়ানো জ্ঞান-রিলিকগুলো খুঁজে বের করো এবং অন্য গাইডদের সাথে দেখা করো।',
    dialogueEn:
      'Assalamu Alaikum traveler! Every noble quest begins with sincerity. Seek the Knowledge Relics across Noor Valley and greet our guides.',
    reward: 35,
  },
  {
    id: 'npc_ustadh_bilal',
    nameBn: 'উস্তাদ বিলাল',
    nameEn: 'Ustadh Bilal',
    titleBn: 'জলপাই বাগানের মালী',
    titleEn: 'Keeper of the Olive Grove',
    x: -18,
    z: 6,
    color: 0x0891b2,
    dialogueBn:
      'প্রকৃতির প্রতিটি সবুজ পাতা ও গাছ আমাদের আমানত। পরিচ্ছন্ন পরিবেশ ও বৃক্ষরোপণ হলো পৃথিবীর প্রতি মানুষের সুন্দর দায়িত্ব।',
    dialogueEn:
      'Every tree and flowing stream is a trust entrusted to us. Protecting gardens and living spaces brings lasting peace.',
    reward: 35,
  },
  {
    id: 'npc_scholar_layla',
    nameBn: 'আলেমা লায়লা',
    nameEn: 'Scholar Layla',
    titleBn: 'উপকূল গ্রন্থাগারের প্রধান',
    titleEn: 'Harbor Library Keeper',
    x: 19,
    z: 8,
    color: 0x6d28d9,
    dialogueBn:
      'উপকারী জ্ঞান অর্জন মানুষের চিন্তা ও হৃদয়কে আলোকিত করে। হিকমাহ চেম্বারে গিয়ে ক্রিস্টাল ধাঁধা সমাধান করে নিজের মনোযোগ যাচাই করো!',
    dialogueEn:
      'Seeking beneficial knowledge illuminates mind and heart. Visit the Hikmah Chamber to test your memory and strategy!',
    reward: 35,
  },
  {
    id: 'npc_astro_umar',
    nameBn: 'জ্যোতির্বিদ উমর',
    nameEn: 'Astronomer Umar',
    titleBn: 'পাহাড়চূড়ার মানমন্দির',
    titleEn: 'Hilltop Observatory Sage',
    x: 12,
    z: -24,
    color: 0x1d4ed8,
    dialogueBn:
      'চাঁদ ও সূর্য সুনির্দিষ্ট কক্ষপথে চলে—যার মাধ্যমে মানুষ সময়ের হিসাব ও ঋতু বুঝতে পারে। কসমস ডোমে গিয়ে মহাজাগতিক বিস্ময়গুলো পর্যবেক্ষণ করো!',
    dialogueEn:
      'The sun and moon follow exact mathematical orbits—guiding time and seasons. Explore them inside the Educational Discovery Dome!',
    reward: 35,
  },
];

// Educational & reflective content strictly separated from game loot/points
export const COSMOS_NODES: CosmosNodeDef[] = [
  {
    id: 'sun',
    nameBn: 'সূর্য (আশ-শামস)',
    nameEn: 'The Sun (Ash-Shams)',
    arabic: 'الشَّمْس',
    reflectionTitleBn: 'সূরা ইয়াসীন ৩৬:৩৮ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah Yasin 36:38 — Quranic Reflection',
    ayahRefBn: '“আর সূর্য তার নির্দিষ্ট কক্ষপথের দিকে অবিরাম ছুটে চলেছে।”',
    ayahRefEn: '“And the sun runs on course toward its stopping point.”',
    factBn:
      'সূর্য সেকেন্ডে প্রায় ২২০ কিমি বেগে ছায়াপথ প্রদক্ষিণ করছে এবং এর তাপ ও আলো পৃথিবীতে প্রাণের ভারসাম্য বজায় রাখে।',
    factEn:
      'Orbiting the Milky Way at ~220 km/s, solar energy sustains terrestrial ecosystems and shapes Earth daily light cycles.',
    radius: 2.3,
    orbitRadius: 0,
    orbitSpeed: 0,
    color: 0x38bdf8,
    emissive: 0x0284c7,
  },
  {
    id: 'earth',
    nameBn: 'পৃথিবী (আল-আরদ)',
    nameEn: 'Earth (Al-Ard)',
    arabic: 'الْأَرْض',
    reflectionTitleBn: 'সূরা আন-নাজিআত ৭৯:৩০ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah An-Naziat 79:30 — Quranic Reflection',
    ayahRefBn: '“আর এরপর তিনি পৃথিবীকে বসবাসযোগ্য করে বিস্তৃত করেছেন।”',
    ayahRefEn: '“And after that He spread the Earth as a habitable expanse.”',
    factBn:
      'বায়ুমণ্ডলের সুরক্ষা বলয় ও ২৩.৫° অক্ষীয় হেলানো অবস্থানের কারণেই পৃথিবীতে ঋতু পরিবর্তন ও বসবাসযোগ্য আবহাওয়া বজায় থাকে।',
    factEn:
      'A protective magnetosphere and 23.5-degree axial tilt balance seasons, oceans, and breathable skies.',
    radius: 0.95,
    orbitRadius: 6.8,
    orbitSpeed: 0.42,
    color: 0x10b981,
    emissive: 0x047857,
  },
  {
    id: 'moon',
    nameBn: 'চাঁদ (আল-কামার)',
    nameEn: 'The Moon (Al-Qamar)',
    arabic: 'الْقَمَر',
    reflectionTitleBn: 'সূরা ইউনুস ১০:৫ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah Yunus 10:5 — Quranic Reflection',
    ayahRefBn: '“তিনিই সূর্যকে প্রদীপ্ত আলোর উৎস ও চাঁদকে স্নিগ্ধ আলো বানিয়েছেন।”',
    ayahRefEn: '“He made the sun a shining light and the moon a reflected radiance.”',
    factBn:
      'চাঁদের কলা দেখে হিজরি বর্ষ ও মাস গণনা করা হয় এবং এর মহাকর্ষ সাগরের জোয়ার-ভাটা ও পৃথিবীর স্থিতিশীলতা নিয়ন্ত্রণ করে।',
    factEn:
      'Lunar phases define the Hijri calendar while stabilizing ocean tides and Earth axial balance.',
    radius: 0.56,
    orbitRadius: 10.6,
    orbitSpeed: 0.68,
    color: 0xe2e8f0,
    emissive: 0x475569,
  },
  {
    id: 'saturn',
    nameBn: 'শনি গ্রহ (যুহাল)',
    nameEn: 'Saturn (Zuhal)',
    arabic: 'زُحَل',
    reflectionTitleBn: 'সূরা আল-আম্বিয়া ২১:৩৩ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah Al-Anbiya 21:33 — Quranic Reflection',
    ayahRefBn: '“প্রত্যেকেই নিজ নিজ কক্ষপথে সন্তরণ করছে।”',
    ayahRefEn: '“Each floating serenely within its celestial orbit.”',
    factBn:
      'বরফ ও শিলার বলয়ে ঘেরা শনি গ্রহ মহাবিশ্বের অন্যতম বিস্ময়কর সুশৃঙ্খল সৃষ্টি।',
    factEn:
      'Encircled by crystalline ice and silicate rings, Saturn demonstrates orbital resonance across billions of particles.',
    radius: 1.18,
    orbitRadius: 15.2,
    orbitSpeed: 0.24,
    color: 0x8b5cf6,
    emissive: 0x4c1d95,
    hasRing: true,
  },
  {
    id: 'sirius',
    nameBn: 'শি’রা নক্ষত্র (সিরিয়াস)',
    nameEn: 'Sirius Star (Ash-Shira)',
    arabic: 'الشِّعْرَىٰ',
    reflectionTitleBn: 'সূরা আন-নাজম ৫৩:৪৯ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah An-Najm 53:49 — Quranic Reflection',
    ayahRefBn: '“এবং নিশ্চয়ই তিনিই শি’রা নক্ষত্রের প্রতিপালক।”',
    ayahRefEn: '“And indeed, it is He who is the Lord of Sirius.”',
    factBn:
      'রাতের আকাশের উজ্জ্বলতম নক্ষত্র শি’রা প্রাচীন নাবিক ও মরুযাত্রীদের দিকনির্ণয়ের দিশারি ছিল।',
    factEn:
      'The brightest star in Earth night sky, Sirius helped ancient travelers navigate oceans and deserts.',
    radius: 0.85,
    orbitRadius: 19.6,
    orbitSpeed: 0.16,
    color: 0x67e8f9,
    emissive: 0x06b6d4,
  },
];

export const ADVENTURE_CHAPTERS = [
  { bn: 'অধ্যায় ১ · ভোরের উপত্যকা', en: 'Chapter 1 · Dawn Trail' },
  { bn: 'অধ্যায় ২ · নূর সেতু', en: 'Chapter 2 · Light Bridge' },
  { bn: 'অধ্যায় ৩ · সবুজ মরুদ্যানে', en: 'Chapter 3 · Emerald Oasis' },
  { bn: 'অধ্যায় ৪ · নীলাভ দিগন্ত', en: 'Chapter 4 · Sapphire Horizon' },
  { bn: 'অধ্যায় ৫ · নক্ষত্রের পথ', en: 'Chapter 5 · Starlit Ridge' },
];
