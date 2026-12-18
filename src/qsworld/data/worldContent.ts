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
  categoryBn: string;
  categoryEn: string;
  reflectionTitleBn: string;
  reflectionTitleEn: string;
  ayahRefBn: string;
  ayahRefEn: string;
  scienceMetricsBn: string;
  scienceMetricsEn: string;
  factBn: string;
  factEn: string;
  radius: number;
  orbitRadius: number;
  orbitSpeed: number;
  color: number;
  emissive: number;
  hasRing?: boolean;
  isConstellation?: boolean;
}

export const OASIS_NPCS: OasisNpcDef[] = [
  {
    id: 'npc_imam_tariq',
    nameBn: 'প্রাজ্ঞ তারিক',
    nameEn: 'Elder Tariq',
    titleBn: 'আস্ত্রাভা দুর্গের পথপ্রদর্শক',
    titleEn: 'Guardian of Citadel Gate',
    x: 0,
    z: 18,
    color: 0x059669,
    dialogueBn:
      'আসসালামু আলাইকুম মুসাফির! আস্ত্রাভার হারানো রাজ্যের ৩টি প্রাচীন শ্রাইন (দুর্গ-মণ্ডপ, ঝর্ণা-অরণ্য ও ভাসমান আকাশ-দ্বীপ) সক্রিয় করলে স্যাংকচুয়ারি তোরণ খুলে যাবে।',
    dialogueEn:
      'Assalamu Alaikum traveler! Awaken the 3 Ancient Shrines across the Citadel Courtyard, Waterfall Ruins, and Floating Crystal Island to unseal the Sanctuary Gate.',
    reward: 35,
  },
  {
    id: 'npc_ustadh_bilal',
    nameBn: 'উস্তাদ বিলাল',
    nameEn: 'Ustadh Bilal',
    titleBn: 'সবুজ অরণ্যের রক্ষক',
    titleEn: 'Keeper of the Emerald Grove',
    x: -22,
    z: 6,
    color: 0x0891b2,
    dialogueBn:
      'নদী ও ঝর্ণার জলধারা এই উপত্যকাকে প্রাণবন্ত রাখে। পশ্চিমের গোপন ট্রেইল ধরে গেলে প্রাচীন খিলানের পাশে মূল্যবান রিলিক খুঁজে পাবেন!',
    dialogueEn:
      'The emerald river and sunlit pines sustain this valley. Follow the hidden western ruin trail to uncover forgotten relics!',
    reward: 35,
  },
  {
    id: 'npc_scholar_layla',
    nameBn: 'আলেমা লায়লা',
    nameEn: 'Scholar Layla',
    titleBn: 'হিকমাহ স্তম্ভের অধ্যক্ষ',
    titleEn: 'Archivist of Crystal Lore',
    x: 22,
    z: 4,
    color: 0x6d28d9,
    dialogueBn:
      'উপকারী জ্ঞান ও শৃঙ্খলাবোধ মানুষকে সীমা ছাড়িয়ে এগিয়ে নেয়। পূর্ব দিকের পাথরের সিঁড়ি ও উইন্ড-লিফট দিয়ে আকাশ-দ্বীপে আরোহণ করুন!',
    dialogueEn:
      'Precision and curiosity carry us beyond limits. Ride the Wind-Lift ascending pads on the eastern terrace to reach the Floating Crystal Islands!',
    reward: 35,
  },
  {
    id: 'npc_astro_umar',
    nameBn: 'জ্যোতির্বিদ উমর',
    nameEn: 'Astronomer Umar',
    titleBn: 'উত্তরের ঝর্ণা-শৃঙ্গ দ্রষ্টা',
    titleEn: 'Waterfall Ridge Stargazer',
    x: 10,
    z: -24,
    color: 0x1d4ed8,
    dialogueBn:
      'রাতের তারা ও গ্রহের কক্ষপথের মতোই এখানকার আকাশ-দ্বীপগুলো সুনির্দিষ্ট শক্তির ভারসাম্যে ভাসছে। কসমস মানমন্দিরেও সৌরজগৎ দেখুন!',
    dialogueEn:
      'Notice how these floating crystals balance above the waterfall ridge like celestial orbits. Visit Astrava Cosmos Observatory for Solar System exploration!',
    reward: 35,
  },
];

// Educational & reflective astronomy content strictly separated from game loot/points
export const COSMOS_NODES: CosmosNodeDef[] = [
  {
    id: 'sun',
    nameBn: 'সূর্য (আশ-শামস)',
    nameEn: 'The Sun (Ash-Shams)',
    arabic: 'الشَّمْس',
    categoryBn: 'নক্ষত্র (G-Type Main Sequence)',
    categoryEn: 'Star (G-Type Main Sequence)',
    reflectionTitleBn: 'সূরা ইয়াসীন ৩৬:৩৮ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah Yasin 36:38 — Quranic Reflection',
    ayahRefBn: '“আর সূর্য তার নির্দিষ্ট কক্ষপথের দিকে অবিরাম ছুটে চলেছে।”',
    ayahRefEn: '“And the sun runs on course toward its stopping point.”',
    scienceMetricsBn: 'ব্যাস: ~১.৩৯ মিলিয়ন কিমি · পৃষ্ঠ তাপমাত্রা: ~৫,৭৭৮ K · ভর: সৌরজগতের ৯৯.৮%',
    scienceMetricsEn: 'Diameter: ~1.39M km · Surface: ~5,778 K · Mass: 99.8% of Solar System',
    factBn:
      'সূর্য হাইড্রোজেনকে হিলিয়ামে রূপান্তরকারী নিউক্লিয়ার ফিউশনের মাধ্যমে আলো ও তাপ উৎপন্ন করে এবং সেকেন্ডে প্রায় ২২০ কিমি বেগে মিল্কিওয়ে ছায়াপথ প্রদক্ষিণ করছে।',
    factEn:
      'Powered by hydrogen-to-helium nuclear fusion, the Sun orbits the Milky Way center at ~220 km/s while driving Earth light and climate.',
    radius: 2.3,
    orbitRadius: 0,
    orbitSpeed: 0,
    color: 0xf59e0b,
    emissive: 0xd97706,
  },
  {
    id: 'earth',
    nameBn: 'পৃথিবী (আল-আরদ)',
    nameEn: 'Earth (Al-Ard)',
    arabic: 'الْأَرْض',
    categoryBn: 'শিলাময় গ্রহ (৩য় কক্ষপথ)',
    categoryEn: 'Terrestrial Planet (3rd Orbit)',
    reflectionTitleBn: 'সূরা আন-নাজিআত ৭৯:৩০ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah An-Naziat 79:30 — Quranic Reflection',
    ayahRefBn: '“আর এরপর তিনি পৃথিবীকে বসবাসযোগ্য করে বিস্তৃত করেছেন।”',
    ayahRefEn: '“And after that He spread the Earth as a habitable expanse.”',
    scienceMetricsBn: 'দূরত্ব: ১ AU (~১৫ কোটি কিমি) · কক্ষপথ কাল: ৩৬৫.২৫ দিন · হেলানো: ২৩.৪°',
    scienceMetricsEn: 'Orbit: 1 AU (~149.6M km) · Year: 365.25 days · Axial Tilt: 23.4°',
    factBn:
      'পৃথিবীর বায়ুমণ্ডল, চৌম্বকক্ষেত্র এবং ২৩.৪° অক্ষীয় হেলানো অবস্থান সূর্যের ক্ষতিকর বিকিরণ আটকে রাখে ও সুষম ঋতু পরিবর্তন ঘটায়।',
    factEn:
      'Earth protective magnetosphere, liquid water oceans, and 23.4-degree axial tilt create seasonal cycles and life-sustaining climates.',
    radius: 0.95,
    orbitRadius: 6.4,
    orbitSpeed: 0.44,
    color: 0x10b981,
    emissive: 0x047857,
  },
  {
    id: 'moon',
    nameBn: 'চাঁদ (আল-কামার)',
    nameEn: 'The Moon (Al-Qamar)',
    arabic: 'الْقَمَر',
    categoryBn: 'প্রাকৃতিক উপগ্রহ',
    categoryEn: 'Natural Satellite',
    reflectionTitleBn: 'সূরা ইউনুস ১০:৫ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah Yunus 10:5 — Quranic Reflection',
    ayahRefBn: '“তিনিই সূর্যকে প্রদীপ্ত আলোর উৎস ও চাঁদকে স্নিগ্ধ আলো বানিয়েছেন।”',
    ayahRefEn: '“He made the sun a shining light and the moon a reflected radiance.”',
    scienceMetricsBn: 'পৃথিবী থেকে দূরত্ব: ~৩,৮৪,৪০০ কিমি · আবর্তন কাল: ২৭.৩ দিন · কলা চক্র: ২৯.৫ দিন',
    scienceMetricsEn: 'Distance from Earth: ~384,400 km · Orbit: 27.3 days · Synodic Cycle: 29.5 days',
    factBn:
      'চাঁদ নিজে আলো তৈরি করে না; সূর্যের আলো প্রতিফলিত করে। এর কলা দেখে চান্দ্র বা হিজরি মাস গণনা করা হয় এবং এর মহাকর্ষ সাগরের জোয়ার-ভাটা নিয়ন্ত্রণ করে।',
    factEn:
      'Shining purely by reflected sunlight, the Moon lunar phases mark Hijri months while its gravity stabilizes Earth tilt and ocean tides.',
    radius: 0.56,
    orbitRadius: 9.6,
    orbitSpeed: 0.68,
    color: 0xe2e8f0,
    emissive: 0x475569,
  },
  {
    id: 'mars',
    nameBn: 'মঙ্গল গ্রহ (আল-মিররিখ)',
    nameEn: 'Mars (Al-Mirrikh)',
    arabic: 'الْمِرِّيخ',
    categoryBn: 'শিলাময় গ্রহ (৪র্থ কক্ষপথ)',
    categoryEn: 'Terrestrial Planet (4th Orbit)',
    reflectionTitleBn: 'সূরা ফুসসিলাত ৪১:১২ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah Fussilat 41:12 — Quranic Reflection',
    ayahRefBn: '“এবং প্রতিটি আসমানে তার নিজ নিজ বিধান ওহি করেছেন।”',
    ayahRefEn: '“And He inspired in each heaven its designated order.”',
    scienceMetricsBn: 'গড় দূরত্ব: ১.৫২ AU · মঙ্গল দিবস: ২৪ ঘণ্টা ৩৭ মি. · কক্ষপথ: ৬৮৭ দিন',
    scienceMetricsEn: 'Orbit: 1.52 AU · Solar Day: 24h 37m · Orbital Period: 687 Earth days',
    factBn:
      'আয়রন অক্সাইড ধূলিকণার কারণে মঙ্গল লালচে দেখায়। এখানে সৌরজগতের বৃহত্তম আগ্নেয়গিরি অলিম্পাস মন্স (~২১.৯ কিমি উঁচু) অবস্থিত।',
    factEn:
      'Iron-oxide dust gives Mars its rust hue. It hosts Olympus Mons (~21.9 km tall), the tallest known volcano in our Solar System.',
    radius: 0.78,
    orbitRadius: 12.8,
    orbitSpeed: 0.34,
    color: 0xe11d48,
    emissive: 0x9f1239,
  },
  {
    id: 'jupiter',
    nameBn: 'বৃহস্পতি গ্রহ (আল-মুশতারি)',
    nameEn: 'Jupiter (Al-Mushtari)',
    arabic: 'الْمُشْتَرِي',
    categoryBn: 'গ্যাস জায়ান্ট (৫ম কক্ষপথ)',
    categoryEn: 'Gas Giant (5th Orbit)',
    reflectionTitleBn: 'সূরা আল-মুলক ৬৭:৩ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah Al-Mulk 67:3 — Quranic Reflection',
    ayahRefBn: '“দয়াময়ের সৃষ্টিতে তুমি কোনো অসামঞ্জস্য দেখতে পাবে না।”',
    ayahRefEn: '“You will not see any inconsistency in the creation of the Most Merciful.”',
    scienceMetricsBn: 'ব্যাস: ~১,৩৯,৮২০ কিমি · আবর্তন: ~৯ ঘণ্টা ৫৫ মি. · উপগ্রহ: ৯৫+ নিশ্চিত',
    scienceMetricsEn: 'Diameter: ~139,820 km · Day: ~9h 55m · Known Moons: 95+',
    factBn:
      'সৌরজগতের বৃহত্তম গ্রহ বৃহস্পতি মূলত হাইড্রোজেন ও হিলিয়ামে গঠিত। এর শক্তিশালী মহাকর্ষ অভ্যন্তরীণ গ্রহগুলোকে অনেক মহাকাশ শিলা থেকে সুরক্ষা দেয়।',
    factEn:
      'The largest planet in our Solar System rotates in under 10 hours; its immense gravity shields inner planets by deflecting comets.',
    radius: 1.55,
    orbitRadius: 16.4,
    orbitSpeed: 0.25,
    color: 0x38bdf8,
    emissive: 0x0369a1,
  },
  {
    id: 'saturn',
    nameBn: 'শনি গ্রহ (যুহাল)',
    nameEn: 'Saturn (Zuhal)',
    arabic: 'زُحَل',
    categoryBn: 'বলয়যুক্ত গ্যাস জায়ান্ট (৬ষ্ঠ কক্ষপথ)',
    categoryEn: 'Ringed Gas Giant (6th Orbit)',
    reflectionTitleBn: 'সূরা আল-আম্বিয়া ২১:৩৩ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah Al-Anbiya 21:33 — Quranic Reflection',
    ayahRefBn: '“প্রত্যেকেই নিজ নিজ কক্ষপথে সন্তরণ করছে।”',
    ayahRefEn: '“Each floating serenely within its celestial orbit.”',
    scienceMetricsBn: 'দূরত্ব: ৯.৫ AU · বলয় প্রস্থ: ~২,৮২,০০০ কিমি · কক্ষপথ কাল: ২৯.৫ বছর',
    scienceMetricsEn: 'Orbit: 9.5 AU · Ring Span: ~282,000 km · Orbital Period: 29.5 years',
    factBn:
      'বরফ ও শিলার কোটি কোটি কণায় গঠিত শনির বলয়গুলো মহাজাগতিক কক্ষীয় ভারসাম্যের এক অনন্য উদাহরণ।',
    factEn:
      'Saturn expansive rings consist of billions of water-ice and silicate particles governed by orbital resonance.',
    radius: 1.24,
    orbitRadius: 20.4,
    orbitSpeed: 0.19,
    color: 0x8b5cf6,
    emissive: 0x4c1d95,
    hasRing: true,
  },
  {
    id: 'sirius_constellation',
    nameBn: 'শি’রা নক্ষত্র ও ওরিয়ন নক্ষত্রমণ্ডল',
    nameEn: 'Sirius & Orion Constellation',
    arabic: 'الشِّعْرَىٰ وَالْجَوْزَاء',
    categoryBn: 'নক্ষত্র ও নক্ষত্রমণ্ডল (Astronomy)',
    categoryEn: 'Bright Star & Constellation',
    reflectionTitleBn: 'সূরা আন-নাজম ৫৩:৪৯ — কুরআনিক ইঙ্গিত',
    reflectionTitleEn: 'Surah An-Najm 53:49 — Quranic Reflection',
    ayahRefBn: '“এবং নিশ্চয়ই তিনিই শি’রা নক্ষত্রের প্রতিপালক।”',
    ayahRefEn: '“And indeed, it is He who is the Lord of Sirius.”',
    scienceMetricsBn: 'দূরত্ব: ৮.৬ আলোকবর্ষ · ওরিয়ন বেল্ট: আলনিতাক, আলনিলাম, মিনতাকা',
    scienceMetricsEn: 'Sirius Distance: 8.6 Light-Years · Orion Belt Guide Stars',
    factBn:
      'ওরিয়ন (কালপুরুষ) নক্ষত্রমণ্ডলের ৩টি বেল্ট নক্ষত্র বরাবর দক্ষিণ-পূর্বে তাকালে আকাশের উজ্জ্বলতম নক্ষত্র শি’রা (সিরিয়াস) সহজে চেনা যায়—যা প্রাচীন নাবিক ও মরুযাত্রীদের দিকনির্দেশক ছিল।',
    factEn:
      'Following the three stars of Orion Belt points straight to Sirius—Earth brightest night star at 8.6 light-years away, used for celestial navigation.',
    radius: 0.92,
    orbitRadius: 24.8,
    orbitSpeed: 0.12,
    color: 0x67e8f9,
    emissive: 0x06b6d4,
    isConstellation: true,
  },
];

export const ADVENTURE_CHAPTERS = [
  { bn: 'জোন ১ · আস্ত্রাভা দুর্গ-প্রাঙ্গণ', en: 'Zone 1 · Citadel Courtyard' },
  { bn: 'জোন ২ · পান্না নদী ও পাথরের সেতু', en: 'Zone 2 · Emerald River & Bridges' },
  { bn: 'জোন ৩ · সবুজ অরণ্য ও গোপন ট্রেইল', en: 'Zone 3 · Sunlit Grove & Hidden Trail' },
  { bn: 'জোন ৪ · জলপ্রপাত-ধ্বংসাবশেষ', en: 'Zone 4 · Whispering Waterfall Ruins' },
  { bn: 'জোন ৫ · ভাসমান ক্রিস্টাল আকাশ-দ্বীপ', en: 'Zone 5 · Floating Crystal Islands' },
];
