import { CharacterAnimState, CharacterId, GameModeId } from '../types';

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
      'আসসালামু আলাইকুম! আমি রায়ান। আস্ত্রাভার প্রাচীন সেতু ও আকাশ-দ্বীপ পেরিয়ে আমরা হারানো রাজ্যের আলো ফিরিয়ে আনব!',
    greetingEn:
      'Assalamu Alaikum! I am Rayan. Stay steady—together we will awaken every shrine in The Lost Kingdom!',
    worldSpecialty: 'adventure',
    objectiveBn: 'আস্ত্রাভার ভাঙা সেতু ও পাহাড়ি পথে দলকে নিরাপদে নেতৃত্ব দেওয়া',
    objectiveEn: 'Lead the squad safely across Astrava Citadel bridges and ridge climbs',
    allySynergyBn: 'রায়ান + আইরা: পথনির্দেশ ও প্রাচীন শ্রাইন ডিকোডিংয়ে দারুণ সমন্বয়',
    allySynergyEn: 'Rayan + Aira: Pathfinding paired with ancient shrine decoding',
    oasisSpot: { x: -7, z: 14 },
    companionReplyBn:
      'রায়ান বলছে: “নদীর ওপারে ঝর্ণা আর উত্তরের উঁচু উইন্ড-লিফটে আকাশ-দ্বীপের প্রথম শ্রাইন অপেক্ষা করছে!”',
    companionReplyEn:
      'Rayan says: “Cross the stone river bridge and ride the Wind-Lift to reach the Floating Crystal Island shrine!”',
  },
  aira: {
    id: 'aira',
    greetingBn:
      'স্বাগতম! আমি আইরা। প্রাচীন আস্ত্রাভা দুর্গের প্রতিটি শ্রাইন সুশৃঙ্খল জ্যামিতিক আলোর ছন্দে সাড়া দেয়।',
    greetingEn:
      'Welcome! I am Aira. Look closely at the carved arches—every ancient shrine resonates with clear geometry.',
    worldSpecialty: 'puzzle',
    objectiveBn: 'আস্ত্রাভার ৩টি প্রাচীন শ্রাইন ও হিকমাহ প্রিজম রহস্য উন্মোচন করা',
    objectiveEn: 'Decode the 3 Ancient Shrines and unlock the Sanctuary Gate',
    allySynergyBn: 'আইরা + মীরা: প্রকৃতির সংকেত ও লুকানো রিলিক শনাক্তকরণ',
    allySynergyEn: 'Aira + Mira: Harmonic lens reading with botanical discovery',
    oasisSpot: { x: 8, z: 14 },
    companionReplyBn:
      'আইরা বলছে: “প্রতিটি প্রাচীন শ্রাইনের কাছে গিয়ে (E / Interact) চাপ দিলে স্যাংকচুয়ারি তোরণের সীল খুলে যাবে!”',
    companionReplyEn:
      'Aira says: “Approach each glowing Astrava Shrine and press Interact to awaken the Sanctuary Gate!”',
  },
  zayn: {
    id: 'zayn',
    greetingBn:
      'হ্যালো! আমি জায়েন। আমার হোলো-স্ক্যানার বলছে উইন্ড-লিফট প্যাডগুলো আকাশের ভাসমান দ্বীপগুলোর সাথে সংযুক্ত!',
    greetingEn:
      'Hey! I am Zayn. My wrist scanner confirms the cyan Wind-Lift pads launch us right onto the Floating Crystal Islands!',
    worldSpecialty: 'racing',
    objectiveBn: 'উইন্ড-লিফট বায়ু-প্রবাহ ও হারানো রাজ্যের ক্রিস্টাল প্রযুক্তি পুনঃসক্রিয় করা',
    objectiveEn: 'Stabilize wind-lift thrusters and locate Astral energy crystals',
    allySynergyBn: 'জায়েন + নাবিল: স্কাই-ব্রিজ ও প্রিসিশন ইঞ্জিনিয়ারিং সমন্বয়',
    allySynergyEn: 'Zayn + Nabil: Thruster physics paired with structural craft',
    oasisSpot: { x: -16, z: -4 },
    companionReplyBn:
      'জায়েন বলছে: “সায়ান রঙের উইন্ড-লিফট বৃত্তে দাঁড়ালে বা লাফ দিলে সরাসরি ওপরের ক্রিস্টাল দ্বীপে পৌঁছে যাবে!”',
    companionReplyEn:
      'Zayn says: “Step onto the glowing cyan Wind-Lift pads—they propel you straight onto the Floating Islands!”',
  },
  mira: {
    id: 'mira',
    greetingBn:
      'সালাম, আমি মীরা। ঝর্ণার পাশে ও গিরিপথের আড়ালে বেশ কিছু জ্ঞান-রিলিক লুকানো আছে—আমার নোটবুকে চিহ্নিত করে রেখেছি!',
    greetingEn:
      'Peace! I am Mira. Notice the hidden forest path west of the river—several rare Astral Relics gleam among the moss.',
    worldSpecialty: 'openworld',
    objectiveBn: 'লস্ট কিংডমের অরণ্য, ঝর্ণা ও গোপন গিরিপথের বাস্তুতন্ত্র নথিভুক্ত করা',
    objectiveEn: 'Catalog forest groves, waterfall mist springs, and hidden trail relics',
    allySynergyBn: 'মীরা + রায়ান: দূরবর্তী রিলিক অনুসন্ধান ও নিরাপদ অরণ্য অভিযাত্রা',
    allySynergyEn: 'Mira + Rayan: Long-range relic tracking through dense groves',
    oasisSpot: { x: 18, z: -6 },
    companionReplyBn:
      'মীরা বলছে: “উত্তরের জলপ্রপাতের পেছনের ঢালু পাথরের পাশে ও পশ্চিমের গোপন ট্রেইলে উজ্জ্বল রিলিক দেখতে পেয়েছি!”',
    companionReplyEn:
      'Mira says: “Look behind the cascading waterfall terrace and down the western grove trail for hidden relics!”',
  },
  nabil: {
    id: 'nabil',
    greetingBn:
      'আসসালামু আলাইকুম! আমি নাবিল, বাংলাদেশ থেকে এসেছি। আমার স্থাপত্য-স্লেট ও টুলকিট নিয়ে আস্ত্রাভার প্রাচীন সেতুগুলো মেরামত করেছি!',
    greetingEn:
      'Assalamu Alaikum! I am Nabil from Bangladesh—I reinforced Astrava’s river bridges so every adventurer can cross safely!',
    worldSpecialty: 'creative',
    objectiveBn: 'বাংলাদেশী কারুকাজ ও আধুনিক প্রকৌশলে আস্ত্রাভার সেতু ও প্রাঙ্গণ গড়ে তোলা',
    objectiveEn: 'Craft bridges, courtyards, and sanctuaries blending Bangladeshi craft with Astrava geometry',
    allySynergyBn: 'নাবিল + জায়েন: দ্রুত ৩ডি নকশা ও উইন্ড-লিফট প্ল্যাটফর্ম নির্মাণ',
    allySynergyEn: 'Nabil + Zayn: Precision architectural blueprints & aerial platforms',
    oasisSpot: { x: 5, z: 22 },
    companionReplyBn:
      'নাবিল বলছে: “পাথরের সেতু দিয়ে নদী পার হয়ে সোজা আকাশ-সোপানে ওঠো—সেখান থেকে পুরো হারানো রাজ্য দারুণ দেখা যায়!”',
    companionReplyEn:
      'Nabil says: “Cross my reinforced stone bridge over the river—the view from the ascending terraces is breathtaking!”',
  },
};

export const INTERCONNECTED_STORY_CHAPTERS: InterconnectedChapter[] = [
  {
    id: 'story_ch1',
    titleBn: 'অধ্যায় ১ · আস্ত্রাভা দুর্গে প্রত্যাবর্তন',
    titleEn: 'Chapter 1 · Courtyard of the Lost Kingdom',
    leadCharacter: 'rayan',
    partnerCharacter: 'aira',
    world: 'adventure',
    dialogueBn:
      'রায়ান ও আইরা আস্ত্রাভার মূল প্রাঙ্গণে পৌঁছে দেখতে পায়—৩টি প্রাচীন শ্রাইন জাগ্রত হলেই স্যাংকচুয়ারি তোরণ খুলবে।',
    dialogueEn:
      'Rayan and Aira arrive at the Astrava Citadel courtyard and discover three dormant Shrines needed to unseal the Sanctuary Gate.',
  },
  {
    id: 'story_ch2',
    titleBn: 'অধ্যায় ২ · ঝর্ণা-অরণ্য ও বাংলাদেশের স্থপতি',
    titleEn: 'Chapter 2 · Bridges of Emerald & Craft',
    leadCharacter: 'nabil',
    partnerCharacter: 'mira',
    world: 'openworld',
    dialogueBn:
      'নাবিলের তৈরি পাথরের সেতু ও মীরার অরণ্য-মানচিত্র ধরে দলটি নদী ও ঝর্ণার রহস্যময় উপত্যকা অতিক্রম করে।',
    dialogueEn:
      'Guided by Nabil’s restored stone bridge and Mira’s field map, the explorers cross the emerald river toward the waterfall ruins.',
  },
  {
    id: 'story_ch3',
    titleBn: 'অধ্যায় ৩ · আকাশ-দ্বীপ ও সীমাহীন দিগন্ত',
    titleEn: 'Chapter 3 · Beyond The Limits',
    leadCharacter: 'zayn',
    partnerCharacter: 'rayan',
    world: 'creative',
    dialogueBn:
      'জায়েনের উইন্ড-লিফট বেয়ে ভাসমান ক্রিস্টাল দ্বীপে উঠে পাঁচ অভিযাত্রী আস্ত্রাভার হারানো গৌরব ফিরিয়ে আনে।',
    dialogueEn:
      'Ascending via Zayn’s Wind-Lifts to the Floating Crystal Islands, all five heroes restore harmony across Astrava.',
  },
];

export const CHARACTER_ANIMATION_LIST: {
  id: CharacterAnimState;
  labelBn: string;
  labelEn: string;
}[] = [
  { id: 'idle', labelBn: 'স্থির (Idle)', labelEn: 'Idle' },
  { id: 'idle_signature', labelBn: 'নিজস্ব ভঙ্গি (Signature)', labelEn: 'Signature Idle' },
  { id: 'walk', labelBn: 'হাঁটা (Walk)', labelEn: 'Walk' },
  { id: 'run', labelBn: 'দৌড় (Run)', labelEn: 'Run' },
  { id: 'sprint', labelBn: 'স্প্রিন্ট (Sprint)', labelEn: 'Sprint' },
  { id: 'jump', labelBn: 'লাফ (Jump)', labelEn: 'Jump' },
  { id: 'land', labelBn: 'অবতরণ (Land)', labelEn: 'Land' },
  { id: 'turn', labelBn: 'ঘোরা (Turn)', labelEn: 'Turn' },
  { id: 'look_around', labelBn: 'চারপাশ দেখা (Look)', labelEn: 'Look Around' },
  { id: 'interact', labelBn: 'সক্রিয় (Interact)', labelEn: 'Interact' },
  { id: 'wave', labelBn: 'অভিবাদন (Wave)', labelEn: 'Wave' },
  { id: 'celebrate', labelBn: 'উদযাপন (Celebrate)', labelEn: 'Celebrate' },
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
