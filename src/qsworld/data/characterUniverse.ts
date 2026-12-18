import { CharacterId, GameModeId } from '../types';

export interface CharacterStoryProfile {
  id: CharacterId;
  greetingBn: string;
  greetingEn: string;
  worldSpecialty: GameModeId;
  objectiveBn: string;
  objectiveEn: string;
  allySynergyBn: string;
  allySynergyEn: string;
  oasisSpot: { x: number; z: number };
  companionReplyBn: string;
  companionReplyEn: string;
}

export interface InterconnectedChapter {
  id: string;
  titleBn: string;
  titleEn: string;
  leadCharacter: CharacterId;
  partnerCharacter: CharacterId;
  world: GameModeId;
  dialogueBn: string;
  dialogueEn: string;
}

export const CHARACTER_STORIES: Record<CharacterId, CharacterStoryProfile> = {
  rayan: {
    id: 'rayan',
    greetingBn:
      'আসসালামু আলাইকুম! আমি রায়ান। সামনের প্রতিটি চেকপয়েন্ট ও নতুন দিগন্ত অতিক্রম করতে আমি প্রস্তুত!',
    greetingEn:
      'Assalamu Alaikum! I am Rayan. Stay steady—every checkpoint brings us closer to the Sanctuary Gate!',
    worldSpecialty: 'adventure',
    objectiveBn: 'নূর ভ্যালির প্রাচীন সেতু অতিক্রম ও দলকে নিরাপদ পথে নেতৃত্ব দেওয়া',
    objectiveEn: 'Lead the team safely across Noor Bridge and chart unknown peaks',
    allySynergyBn: 'রায়ান + আইরা: ধাঁধা ও পথনির্দেশে সমন্বিত দলীয় শক্তি',
    allySynergyEn: 'Rayan + Aira: Pathfinding paired with pattern deduction',
    oasisSpot: { x: -8, z: -6 },
    companionReplyBn:
      'রায়ান বলছে: “দড়ি ও কম্পাস প্রস্তুত রাখো! আকাশ সেতুতে ওঠার সময় ধৈর্য ধরে লাফ দাও।”',
    companionReplyEn:
      'Rayan says: “Keep your rope and compass steady—time each leap across the bridge!”',
  },
  aira: {
    id: 'aira',
    greetingBn:
      'স্বাগতম! আমি আইরা। প্রতিটি জ্যামিতিক ক্রিস্টালের পেছনেই এক অসাধারণ সুশৃঙ্খল ছন্দ লুকিয়ে আছে।',
    greetingEn:
      'Welcome! I am Aira. Look closely—every crystal sequence follows a clear harmonic order.',
    worldSpecialty: 'puzzle',
    objectiveBn: 'হিকমাহ চেম্বারের প্রাচীন নকশা ও ভ্যালির লুকানো নিদর্শন ডিকোড করা',
    objectiveEn: 'Decode the Hikmah Chamber geometry and safeguard forgotten valley lore',
    allySynergyBn: 'আইরা + মীরা: প্রকৃতির রহস্য ও রিলিক শনাক্তকরণে দারুণ গতি',
    allySynergyEn: 'Aira + Mira: Faster relic identification and lore observation',
    oasisSpot: { x: 8, z: -6 },
    companionReplyBn:
      'আইরা বলছে: “মীরা নতুন একটা রিলিকের সংকেত পেয়েছে—চলো হিকমাহ স্তম্ভগুলো পরীক্ষা করি।”',
    companionReplyEn:
      'Aira says: “Mira spotted fresh resonance near the courtyard—let us inspect the Hikmah crystals!”',
  },
  zayn: {
    id: 'zayn',
    greetingBn:
      'হ্যালো! আমি জায়েন। আমার হোলো-ভাইজর এবং টার্বো গ্লাইডার সম্পূর্ণ ক্যালিব্রেট করা—চলো রেস ও প্রযুক্তি জয় করি!',
    greetingEn:
      'Hey! I am Zayn. Holo-visor calibrated and thrusters primed—let us engineer a clean victory!',
    worldSpecialty: 'racing',
    objectiveBn: 'বোরাক সার্কিটের বুস্ট-প্যাড ও ন্যানো-অরব প্রযুক্তি সচল রাখা',
    objectiveEn: 'Tune the Borak Circuit hover-boosters and stabilize relic energy beacons',
    allySynergyBn: 'জায়েন + সামিয়া: টার্বো গ্লাইডার ও ক্রিয়েটিভ স্ট্রাকচার টিউনিং',
    allySynergyEn: 'Zayn + Samia: Engineered structures & extended hover-glide boosts',
    oasisSpot: { x: -12, z: 12 },
    companionReplyBn:
      'জায়েন বলছে: “আমার রিস্ট ভাইজর দেখাচ্ছে উপত্যকার কোণে ৬টি শক্তি-রিলিক সক্রিয় আছে!”',
    companionReplyEn:
      'Zayn says: “My wrist scanner detects 6 active energy relics scattered across the valley!”',
  },
  mira: {
    id: 'mira',
    greetingBn:
      'সালাম, আমি মীরা। গাছপালা, নক্ষত্র আর এই শান্ত উদ্যান আমাদের যত্নের ওপরই টিকে আছে। নোটবুকে সব তথ্য লিখে রাখছি!',
    greetingEn:
      'Peace! I am Mira. Every olive grove, breeze, and starfield tells a story—I have logged our coordinates.',
    worldSpecialty: 'openworld',
    objectiveBn: 'নূর ভ্যালির পরিবেশ গবেষণা ও ৬টি জ্ঞান-রিলিক নথিভুক্ত করা',
    objectiveEn: 'Catalog Noor Valley biodiversity and document all 6 Knowledge Relics',
    allySynergyBn: 'মীরা + রায়ান: দূরবর্তী রিলিক চিহ্নিতকরণ ও নিরাপদ অভিযাত্রা',
    allySynergyEn: 'Mira + Rayan: Long-range compass sensing on field expeditions',
    oasisSpot: { x: 11, z: 14 },
    companionReplyBn:
      'মীরা বলছে: “জলপাই বাগানের পাশে নতুন পাখির ডানা ও রিলিকের আলো দেখেছি—একসাথে চলো!”',
    companionReplyEn:
      'Mira says: “Notice how calm the grove is here—follow my notebook trail toward the eastern grove.”',
  },
  sami: {
    id: 'sami',
    greetingBn:
      'আসসালামু আলাইকুম! আমি সামিয়া—নতুন খিলান, মণ্ডপ আর স্বপ্নের উদ্যান গড়তে আমার টুলকিট ও কম্পাস সবসময় প্রস্তুত!',
    greetingEn:
      'Assalamu Alaikum! I am Samia—my creative toolkit and emerald cape are ready for new arches and courtyards!',
    worldSpecialty: 'creative',
    objectiveBn: 'নূর ওয়েসিস প্লাজা পুনর্নির্মাণ ও বন্ধুদের জন্য মিলনচত্বর তৈরি করা',
    objectiveEn: 'Rebuild Noor Oasis Plaza and craft welcoming gathering pavilions',
    allySynergyBn: 'সামিয়া + জায়েন: দ্রুত নির্মাণের জন্য ৩ডি প্রিসিশন গাইড',
    allySynergyEn: 'Samia + Zayn: Precision holographic grid placement in Creative World',
    oasisSpot: { x: 4, z: -18 },
    companionReplyBn:
      'সামিয়া বলছে: “তুমি ক্রিয়েটিভ ওয়ার্ল্ডে নতুন ফোয়ারা বসালে পুরো ওয়েসিস উদ্যান আলোকিত হয়ে উঠবে!”',
    companionReplyEn:
      'Samia says: “Try placing a rotating courtyard or fountain in Creative World—every build persists!”',
  },
};

export const INTERCONNECTED_STORY_CHAPTERS: InterconnectedChapter[] = [
  {
    id: 'story_ch1',
    titleBn: 'অধ্যায় ১ · নূর সেতুর মিলন',
    titleEn: 'Chapter 1 · Convergence at Noor Bridge',
    leadCharacter: 'rayan',
    partnerCharacter: 'aira',
    world: 'adventure',
    dialogueBn:
      'রায়ান ও আইরা প্রথম চেকপয়েন্টে মিলিত হয়ে হারানো রিলিকগুলোর মানচিত্র সমন্বয় করে।',
    dialogueEn:
      'Rayan and Aira meet at Checkpoint 1, aligning compass bearings with decoded star charts.',
  },
  {
    id: 'story_ch2',
    titleBn: 'অধ্যায় ২ · উপত্যকার সবুজ সংকেত',
    titleEn: 'Chapter 2 · Signals of the Emerald Grove',
    leadCharacter: 'mira',
    partnerCharacter: 'zayn',
    world: 'openworld',
    dialogueBn:
      'মীরার ফিল্ড নোটবুক আর জায়েনের স্ক্যানার মিলে ৬টি জ্ঞান-রিলিকের সঠিক অবস্থান খুঁজে দেয়।',
    dialogueEn:
      'Mira’s botanical notes and Zayn’s resonance scanner pinpoint the six hidden Knowledge Relics.',
  },
  {
    id: 'story_ch3',
    titleBn: 'অধ্যায় ৩ · হিকমাহ ও বোরাকের সমন্বয়',
    titleEn: 'Chapter 3 · Wisdom & Velocity',
    leadCharacter: 'zayn',
    partnerCharacter: 'sami',
    world: 'racing',
    dialogueBn:
      'জায়েন গ্লাইডার টিউন করে আর সামিয়া প্লাজার তোরণ সাজায় যাতে পাঁচ বন্ধুই এক সাথে উদযাপন করতে পারে।',
    dialogueEn:
      'Zayn tunes the hover-circuit boosters while Samia restores the courtyard ahead of the team gathering.',
  },
];

export const CHARACTER_ANIMATION_LIST: {
  id:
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
  labelBn: string;
  labelEn: string;
}[] = [
  { id: 'idle', labelBn: 'স্থির (Idle)', labelEn: 'Idle' },
  { id: 'walk', labelBn: 'হাঁটা (Walk)', labelEn: 'Walk' },
  { id: 'run', labelBn: 'দৌড় (Run)', labelEn: 'Run' },
  { id: 'sprint', labelBn: 'স্প্রিন্ট (Sprint)', labelEn: 'Sprint' },
  { id: 'jump', labelBn: 'লাফ (Jump)', labelEn: 'Jump' },
  { id: 'land', labelBn: 'অবতরণ (Land)', labelEn: 'Land' },
  { id: 'turn', labelBn: 'ঘোরা (Turn)', labelEn: 'Turn' },
  { id: 'crouch', labelBn: 'নিচু হওয়া (Crouch)', labelEn: 'Crouch' },
  { id: 'interact', labelBn: 'সক্রিয় (Interact)', labelEn: 'Interact' },
  { id: 'celebrate', labelBn: 'উদযাপন (Celebrate)', labelEn: 'Celebrate' },
  { id: 'wave', labelBn: 'অভিবাদন (Wave)', labelEn: 'Wave' },
  { id: 'pickup', labelBn: 'সংগ্রহ (Pickup)', labelEn: 'Pickup' },
  { id: 'climb', labelBn: 'আরোহণ (Climb)', labelEn: 'Climb' },
];

export const CHARACTER_EXPRESSION_LIST: {
  id: 'neutral' | 'happy' | 'curious' | 'surprised' | 'focused' | 'thoughtful' | 'friendly';
  labelBn: string;
  labelEn: string;
}[] = [
  { id: 'friendly', labelBn: 'বন্ধুত্বপূর্ণ', labelEn: 'Friendly' },
  { id: 'happy', labelBn: 'আনন্দিত', labelEn: 'Happy' },
  { id: 'curious', labelBn: 'কৌতূহলী', labelEn: 'Curious' },
  { id: 'focused', labelBn: 'মনোযোগী', labelEn: 'Focused' },
  { id: 'thoughtful', labelBn: 'চিন্তাশীল', labelEn: 'Thoughtful' },
  { id: 'surprised', labelBn: 'বিস্মিত', labelEn: 'Surprised' },
  { id: 'neutral', labelBn: 'স্বাভাবিক', labelEn: 'Neutral' },
];
