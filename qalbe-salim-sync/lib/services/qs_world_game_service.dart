import 'dart:convert';
import 'package:flutter/material.dart';
import '../services/native_bridge.dart';
import '../theme/qalbe_theme.dart';

class QSCharacterDef {
  final String id;
  final String codeName;
  final String nameBn;
  final String nameEn;
  final String roleBn;
  final String roleEn;
  final String personalityBn;
  final String personalityEn;
  final String abilityBn;
  final String abilityEn;
  final String assetPath;
  final Color accent;
  final double speedMult;
  final double magnetMult;
  final int extraShields;
  final double scoreMult;
  final double boostBonusSec;

  const QSCharacterDef({
    required this.id,
    required this.codeName,
    required this.nameBn,
    required this.nameEn,
    required this.roleBn,
    required this.roleEn,
    required this.personalityBn,
    required this.personalityEn,
    required this.abilityBn,
    required this.abilityEn,
    required this.assetPath,
    required this.accent,
    required this.speedMult,
    required this.magnetMult,
    required this.extraShields,
    required this.scoreMult,
    required this.boostBonusSec,
  });
}

class QSWorldDef {
  final String id;
  final String titleBn;
  final String titleEn;
  final String subtitleBn;
  final String subtitleEn;
  final String badgeBn;
  final String badgeEn;
  final String controlsBn;
  final String controlsEn;
  final IconData icon;
  final Color accent;

  const QSWorldDef({
    required this.id,
    required this.titleBn,
    required this.titleEn,
    required this.subtitleBn,
    required this.subtitleEn,
    required this.badgeBn,
    required this.badgeEn,
    required this.controlsBn,
    required this.controlsEn,
    required this.icon,
    required this.accent,
  });
}

class QSQuestDef {
  final String id;
  final String titleBn;
  final String titleEn;
  final String descBn;
  final String descEn;
  final int target;
  final int rewardPoints;
  final int Function(QSGameSave s) progressGetter;

  const QSQuestDef({
    required this.id,
    required this.titleBn,
    required this.titleEn,
    required this.descBn,
    required this.descEn,
    required this.target,
    required this.rewardPoints,
    required this.progressGetter,
  });
}

class QSCosmosNode {
  final String id;
  final String nameBn;
  final String nameEn;
  final String arabic;
  final String categoryBn;
  final String categoryEn;
  final String ayahRefBn;
  final String ayahRefEn;
  final String metricsBn;
  final String metricsEn;
  final String factBn;
  final String factEn;
  final double orbitFraction;
  final double radius;
  final double speed;
  final Color color;

  const QSCosmosNode({
    required this.id,
    required this.nameBn,
    required this.nameEn,
    required this.arabic,
    required this.categoryBn,
    required this.categoryEn,
    required this.ayahRefBn,
    required this.ayahRefEn,
    required this.metricsBn,
    required this.metricsEn,
    required this.factBn,
    required this.factEn,
    required this.orbitFraction,
    required this.radius,
    required this.speed,
    required this.color,
  });
}

class QSWordChallenge {
  final String id;
  final String answer;
  final String hintBn;
  final String hintEn;
  final String meaningBn;
  final String meaningEn;

  const QSWordChallenge({
    required this.id,
    required this.answer,
    required this.hintBn,
    required this.hintEn,
    required this.meaningBn,
    required this.meaningEn,
  });
}

class QSCreativeItem {
  final String kind; // 'arch' | 'fountain' | 'tree' | 'lantern' | 'pavilion'
  final double x; // 0..1 normalized
  final double y; // 0..1 normalized
  final int colorValue;

  const QSCreativeItem({
    required this.kind,
    required this.x,
    required this.y,
    required this.colorValue,
  });

  Map<String, dynamic> toJson() => {
        'kind': kind,
        'x': x,
        'y': y,
        'c': colorValue,
      };

  static QSCreativeItem fromJson(Map<String, dynamic> m) => QSCreativeItem(
        kind: (m['kind'] as String?) ?? 'tree',
        x: ((m['x'] as num?)?.toDouble() ?? 0.5).clamp(0.08, 0.92),
        y: ((m['y'] as num?)?.toDouble() ?? 0.5).clamp(0.08, 0.92),
        colorValue: (m['c'] as int?) ?? 0xFF059669,
      );
}

class QSGameSave {
  final int noorPoints;
  final int totalOrbs;
  final int bestAdventureScore;
  final int adventureCompletions;
  final int racesCompleted;
  final int puzzlesSolved;
  final int wordsSolved;
  final int relicsFound;
  final int npcsMetCount;
  final List<String> discoveredCosmos;
  final String selectedCharacterId;
  final int lanternLevel;
  final int bootsLevel;
  final int shieldLevel;
  final List<String> claimedQuests;
  final List<QSCreativeItem> creativeItems;

  const QSGameSave({
    this.noorPoints = 120,
    this.totalOrbs = 0,
    this.bestAdventureScore = 0,
    this.adventureCompletions = 0,
    this.racesCompleted = 0,
    this.puzzlesSolved = 0,
    this.wordsSolved = 0,
    this.relicsFound = 0,
    this.npcsMetCount = 0,
    this.discoveredCosmos = const [],
    this.selectedCharacterId = 'rayan',
    this.lanternLevel = 1,
    this.bootsLevel = 1,
    this.shieldLevel = 1,
    this.claimedQuests = const [],
    this.creativeItems = const [],
  });

  int get level => (noorPoints ~/ 250) + 1;
  int get currentXp => noorPoints % 250;

  QSGameSave copyWith({
    int? noorPoints,
    int? totalOrbs,
    int? bestAdventureScore,
    int? adventureCompletions,
    int? racesCompleted,
    int? puzzlesSolved,
    int? wordsSolved,
    int? relicsFound,
    int? npcsMetCount,
    List<String>? discoveredCosmos,
    String? selectedCharacterId,
    int? lanternLevel,
    int? bootsLevel,
    int? shieldLevel,
    List<String>? claimedQuests,
    List<QSCreativeItem>? creativeItems,
  }) {
    return QSGameSave(
      noorPoints: noorPoints ?? this.noorPoints,
      totalOrbs: totalOrbs ?? this.totalOrbs,
      bestAdventureScore: bestAdventureScore ?? this.bestAdventureScore,
      adventureCompletions: adventureCompletions ?? this.adventureCompletions,
      racesCompleted: racesCompleted ?? this.racesCompleted,
      puzzlesSolved: puzzlesSolved ?? this.puzzlesSolved,
      wordsSolved: wordsSolved ?? this.wordsSolved,
      relicsFound: relicsFound ?? this.relicsFound,
      npcsMetCount: npcsMetCount ?? this.npcsMetCount,
      discoveredCosmos: discoveredCosmos ?? this.discoveredCosmos,
      selectedCharacterId: selectedCharacterId ?? this.selectedCharacterId,
      lanternLevel: lanternLevel ?? this.lanternLevel,
      bootsLevel: bootsLevel ?? this.bootsLevel,
      shieldLevel: shieldLevel ?? this.shieldLevel,
      claimedQuests: claimedQuests ?? this.claimedQuests,
      creativeItems: creativeItems ?? this.creativeItems,
    );
  }

  Map<String, dynamic> toJson() => {
        'noorPoints': noorPoints,
        'totalOrbs': totalOrbs,
        'bestAdventureScore': bestAdventureScore,
        'adventureCompletions': adventureCompletions,
        'racesCompleted': racesCompleted,
        'puzzlesSolved': puzzlesSolved,
        'wordsSolved': wordsSolved,
        'relicsFound': relicsFound,
        'npcsMetCount': npcsMetCount,
        'discoveredCosmos': discoveredCosmos,
        'selectedCharacterId': selectedCharacterId,
        'lanternLevel': lanternLevel,
        'bootsLevel': bootsLevel,
        'shieldLevel': shieldLevel,
        'claimedQuests': claimedQuests,
        'creativeItems': creativeItems.map((e) => e.toJson()).toList(),
      };

  static QSGameSave fromJson(Map<String, dynamic> m) {
    final rawItems = m['creativeItems'] as List<dynamic>? ?? const [];
    return QSGameSave(
      noorPoints: (m['noorPoints'] as int?) ?? 120,
      totalOrbs: (m['totalOrbs'] as int?) ?? 0,
      bestAdventureScore: (m['bestAdventureScore'] as int?) ?? 0,
      adventureCompletions: (m['adventureCompletions'] as int?) ?? 0,
      racesCompleted: (m['racesCompleted'] as int?) ?? 0,
      puzzlesSolved: (m['puzzlesSolved'] as int?) ?? 0,
      wordsSolved: (m['wordsSolved'] as int?) ?? 0,
      relicsFound: (m['relicsFound'] as int?) ?? 0,
      npcsMetCount: (m['npcsMetCount'] as int?) ?? 0,
      discoveredCosmos: List<String>.from(m['discoveredCosmos'] ?? const []),
      selectedCharacterId: (m['selectedCharacterId'] as String?) ?? 'rayan',
      lanternLevel: ((m['lanternLevel'] as int?) ?? 1).clamp(1, 5),
      bootsLevel: ((m['bootsLevel'] as int?) ?? 1).clamp(1, 5),
      shieldLevel: ((m['shieldLevel'] as int?) ?? 1).clamp(1, 3),
      claimedQuests: List<String>.from(m['claimedQuests'] ?? const []),
      creativeItems: rawItems
          .whereType<Map<String, dynamic>>()
          .map(QSCreativeItem.fromJson)
          .toList(),
    );
  }
}

class QSWorldGameService {
  static const String _prefKey = 'qsworld_flutter_save_v1';
  static final ValueNotifier<QSGameSave> saveNotifier = ValueNotifier<QSGameSave>(defaultSave());
  static bool _loaded = false;

  static QSGameSave defaultSave() => const QSGameSave(
        noorPoints: 120,
        creativeItems: [
          QSCreativeItem(kind: 'fountain', x: 0.50, y: 0.45, colorValue: 0xFF06B6D4),
          QSCreativeItem(kind: 'tree', x: 0.24, y: 0.35, colorValue: 0xFF059669),
          QSCreativeItem(kind: 'tree', x: 0.76, y: 0.35, colorValue: 0xFF059669),
        ],
      );

  static const List<QSCharacterDef> characters = [
    QSCharacterDef(
      id: 'rayan',
      codeName: 'CHARACTER 01',
      nameBn: 'রায়ান (প্রধান অভিযাত্রী)',
      nameEn: 'Rayan (Main Adventurer)',
      roleBn: 'অভিযাত্রী, নেভিগেটর ও পর্বতারোহী',
      roleEn: 'Main Adventurer & Climber',
      personalityBn: 'কৌতূহলী, সাহসী, বন্ধুত্বপূর্ণ ও দায়িত্বশীল।',
      personalityEn: 'Curious, brave, friendly, and responsible.',
      abilityBn: '+১ অতিরিক্ত এনার্জি হার্ট ও আরোহণ দক্ষতা',
      abilityEn: '+1 Extra Shield Heart & Precision Climbing',
      assetPath: 'assets/images/characters/rayan.png',
      accent: QalbePalette.royalBlue,
      speedMult: 1.03,
      magnetMult: 1.05,
      extraShields: 1,
      scoreMult: 1.0,
      boostBonusSec: 0.2,
    ),
    QSCharacterDef(
      id: 'aira',
      codeName: 'CHARACTER 02',
      nameBn: 'আইরা (প্রধান অন্বেষক)',
      nameEn: 'Aira (Main Explorer)',
      roleBn: 'গবেষক, পর্যবেক্ষক ও ধাঁধা-বিশারদ',
      roleEn: 'Explorer & Puzzle Specialist',
      personalityBn: 'সৃজনশীল, মেধাবী, চিন্তাশীল ও আত্মবিশ্বাসী।',
      personalityEn: 'Creative, thoughtful, and confident.',
      abilityBn: '+১২% চলার গতি ও পাজল-হিন্ট সুবিধা',
      abilityEn: '+12% Agility & Clearer Puzzle Hints',
      assetPath: 'assets/images/characters/aira.png',
      accent: QalbePalette.emerald,
      speedMult: 1.12,
      magnetMult: 1.08,
      extraShields: 0,
      scoreMult: 1.08,
      boostBonusSec: 0.25,
    ),
    QSCharacterDef(
      id: 'zayn',
      codeName: 'CHARACTER 03',
      nameBn: 'জায়েন (প্রযুক্তি বিশেষজ্ঞ)',
      nameEn: 'Zayn (Technology Specialist)',
      roleBn: 'প্রযুক্তি, উদ্ভাবন ও যন্ত্রবিদ',
      roleEn: 'Technology & Innovation Specialist',
      personalityBn: 'উদ্ভাবনী, বিশ্লেষণধর্মী ও উপস্থিতবুদ্ধি সম্পন্ন।',
      personalityEn: 'Inventive, analytical, and resourceful.',
      abilityBn: '+২৮% অরব ম্যাগনেট ও +০.৭ সে. টার্বো বুস্ট',
      abilityEn: '+28% Orb Magnet & +0.7s Turbo Boost',
      assetPath: 'assets/images/characters/zayn.png',
      accent: QalbePalette.violet,
      speedMult: 1.05,
      magnetMult: 1.28,
      extraShields: 0,
      scoreMult: 1.05,
      boostBonusSec: 0.7,
    ),
    QSCharacterDef(
      id: 'mira',
      codeName: 'CHARACTER 04',
      nameBn: 'মীরা (প্রকৃতি ও আবিষ্কার বিশেষজ্ঞ)',
      nameEn: 'Mira (Nature & Discovery)',
      roleBn: 'প্রকৃতিবিদ ও পরিবেশ গবেষক',
      roleEn: 'Nature & Ecology Researcher',
      personalityBn: 'ধৈর্যশীল, সূক্ষ্ম পর্যবেক্ষক ও প্রকৃতিপ্রেমী।',
      personalityEn: 'Patient, observant, kind, and curious.',
      abilityBn: '+২৫% রিলিক শনাক্তকরণ ও +৬% গতি',
      abilityEn: '+25% Relic Discovery Range & +6% Speed',
      assetPath: 'assets/images/characters/mira.png',
      accent: QalbePalette.cyan,
      speedMult: 1.06,
      magnetMult: 1.25,
      extraShields: 0,
      scoreMult: 1.10,
      boostBonusSec: 0.15,
    ),
    QSCharacterDef(
      id: 'sami',
      codeName: 'CHARACTER 05',
      nameBn: 'সামিয়া (স্থপতি ও অভিযাত্রী)',
      nameEn: 'Samia (Creative Explorer)',
      roleBn: 'অভিযাত্রী ও উদ্যান নির্মাতা',
      roleEn: 'Creative Architect & Explorer',
      personalityBn: 'উদ্যমী, কল্পনাপ্রবণ, আশাবাদী ও দলগত কাজে দক্ষ।',
      personalityEn: 'Energetic, imaginative, and teamwork-driven.',
      abilityBn: '+১০% দৌড় গতি ও +২০% পয়েন্ট বোনাস',
      abilityEn: '+10% Sprint Speed & +20% Score Bonus',
      assetPath: 'assets/images/characters/samia.png',
      accent: QalbePalette.deepEmerald,
      speedMult: 1.10,
      magnetMult: 1.12,
      extraShields: 0,
      scoreMult: 1.20,
      boostBonusSec: 0.35,
    ),
  ];

  static const List<QSWorldDef> worlds = [
    QSWorldDef(
      id: 'adventure',
      titleBn: 'অ্যাডভেঞ্চার ওয়ার্ল্ড',
      titleEn: 'Adventure World',
      subtitleBn: '৩-চেকপয়েন্ট অভিযান, নূর অরব সংগ্রহ ও বাধা অতিক্রম',
      subtitleEn: '3-checkpoint Noor Runner, light orbs & obstacle dodge',
      badgeBn: 'অ্যাডভেঞ্চার',
      badgeEn: 'Adventure',
      controlsBn: 'স্ক্রিনের বাম-ডানে ট্যাপ বা সোয়াইপ করুন · শিল্ড বুস্ট বাটন',
      controlsEn: 'Tap left/right or swipe lanes · Turbo Shield button',
      icon: Icons.rocket_launch_rounded,
      accent: QalbePalette.cyan,
    ),
    QSWorldDef(
      id: 'openworld',
      titleBn: 'এক্সপ্লোরেশন ওয়ার্ল্ড',
      titleEn: 'Exploration World',
      subtitleBn: 'নূর ভ্যালির গ্রাম, ৬ রিলিক ও ৪ প্রাজ্ঞের সাথে সাক্ষাৎ',
      subtitleEn: 'Roam Noor Valley, find 6 Relics & meet 4 Elders',
      badgeBn: 'মুক্ত ভ্রমণ',
      badgeEn: 'Exploration',
      controlsBn: 'জয়স্টিক বা ট্যাপ করে হাঁটুন · রিলিক ও প্রাজ্ঞদের খুঁজুন',
      controlsEn: 'Tap or use D-Pad to walk · Discover Relics & Elders',
      icon: Icons.explore_rounded,
      accent: QalbePalette.emerald,
    ),
    QSWorldDef(
      id: 'racing',
      titleBn: 'রেসিং ওয়ার্ল্ড',
      titleEn: 'Racing World',
      subtitleBn: 'হোভার-গ্লাইডারে প্রতিদ্বন্দ্বীদের সাথে ৩ ল্যাপ টার্বো রেস',
      subtitleEn: '3-lap Hover-Glider circuit race vs AI rivals',
      badgeBn: 'রেসিং',
      badgeEn: 'Racing',
      controlsBn: 'বাম/ডান স্টিয়ার ও সায়ান নাইট্রো প্যাডে স্পিড বাড়ান',
      controlsEn: 'Steer Left/Right & hit cyan boost pads for Turbo',
      icon: Icons.speed_rounded,
      accent: QalbePalette.royalBlue,
    ),
    QSWorldDef(
      id: 'puzzle',
      titleBn: 'পাজল ওয়ার্ল্ড',
      titleEn: 'Puzzle World',
      subtitleBn: 'ক্রিস্টাল সিকোয়েন্স মেমোরি ও হিকমাহ পরীক্ষা (৪ ধাপ)',
      subtitleEn: 'Sacred geometry crystal sequence memory trial',
      badgeBn: 'ধাঁধা',
      badgeEn: 'Puzzle',
      controlsBn: 'আলোকিত স্তম্ভের ক্রম দেখে একই ক্রমে ট্যাপ করুন',
      controlsEn: 'Watch the glowing pillars & repeat the sequence',
      icon: Icons.auto_awesome_mosaic_rounded,
      accent: QalbePalette.violet,
    ),
    QSWorldDef(
      id: 'creative',
      titleBn: 'ক্রিয়েটিভ ওয়ার্ল্ড',
      titleEn: 'Creative World',
      subtitleBn: 'নূর উদ্যান সাজান: ফোয়ারা, খিলান, গাছ, লণ্ঠন ও সেভ',
      subtitleEn: 'Design Noor Courtyard with fountains, arches, trees & save',
      badgeBn: 'ক্রিয়েটিভ',
      badgeEn: 'Creative',
      controlsBn: 'যেকোনো আইটেম ও রঙ বেছে বাগানে ট্যাপ করে স্থাপন করুন',
      controlsEn: 'Pick an item & color, then tap courtyard to build',
      icon: Icons.architecture_rounded,
      accent: Color(0xFF0284C7),
    ),
    QSWorldDef(
      id: 'education',
      titleBn: 'এডুকেশনাল ডিসকভারি',
      titleEn: 'Educational Discovery',
      subtitleBn: 'সৌরজগৎ, কুরআনিক প্রতিফলন ও মহাকাশ বিজ্ঞান পর্যবেক্ষণ',
      subtitleEn: 'Interactive Solar System, Astronomy & Quranic reflections',
      badgeBn: 'জ্ঞান ও বিজ্ঞান',
      badgeEn: 'Discovery',
      controlsBn: 'যেকোনো গ্রহ বা নক্ষত্রে ট্যাপ করে বৈজ্ঞানিক তথ্য পড়ুন',
      controlsEn: 'Tap any planet or star to study science & reflection',
      icon: Icons.public_rounded,
      accent: Color(0xFF0D9488),
    ),
    QSWorldDef(
      id: 'multiplayer',
      titleBn: 'ওয়ার্ড গেম টুগেদার ও কো-অপ',
      titleEn: 'Word Together & Co-Op',
      subtitleBn: 'বন্ধু ও পরিবারের সাথে শব্দ সাজানো ও জ্ঞান কুইজ খেলা',
      subtitleEn: 'Play interactive Word Together scrambles & co-op challenge',
      badgeBn: 'টুগেদার গেম',
      badgeEn: 'Word Together',
      controlsBn: 'অক্ষর টাইলস সাজিয়ে সঠিক জ্ঞানগর্ভ শব্দ তৈরি করুন',
      controlsEn: 'Tap letter tiles to solve inspirational words together',
      icon: Icons.groups_rounded,
      accent: Color(0xFF4F46E5),
    ),
  ];

  static final List<QSQuestDef> quests = [
    QSQuestDef(
      id: 'q_noor_150',
      titleBn: 'আলোর প্রথম সফর',
      titleEn: 'First Path of Light',
      descBn: 'QS ওয়ার্ল্ড থেকে মোট ২০০ নূর পয়েন্ট অর্জন করুন',
      descEn: 'Reach 200 total Noor Points across QS World',
      target: 200,
      rewardPoints: 120,
      progressGetter: (s) => s.noorPoints,
    ),
    QSQuestDef(
      id: 'q_adventure_clear',
      titleBn: 'অ্যাডভেঞ্চার ক্যাম্পেইন জয়',
      titleEn: 'Sanctuary Trail Finisher',
      descBn: 'অ্যাডভেঞ্চার ওয়ার্ল্ডে অন্তত ১টি ক্যাম্পেইন সম্পন্ন করুন',
      descEn: 'Complete 1 full Adventure World campaign',
      target: 1,
      rewardPoints: 200,
      progressGetter: (s) => s.adventureCompletions,
    ),
    QSQuestDef(
      id: 'q_openworld_elders',
      titleBn: 'নূর ভ্যালির ৪ প্রাজ্ঞের সাক্ষাৎ',
      titleEn: 'Wisdom of the Oasis',
      descBn: 'এক্সপ্লোরেশন ওয়ার্ল্ডে ৪ প্রাজ্ঞ গাইডের সাথে কথা বলুন',
      descEn: 'Meet all 4 elders in Exploration World',
      target: 4,
      rewardPoints: 180,
      progressGetter: (s) => s.npcsMetCount,
    ),
    QSQuestDef(
      id: 'q_racing_lap',
      titleBn: 'বোরাক সার্কিট জয়',
      titleEn: 'Noor Circuit Finisher',
      descBn: 'রেসিং ওয়ার্ল্ডে ১টি ৩-ল্যাপের রেস সম্পন্ন করুন',
      descEn: 'Complete a 3-lap race in Racing World',
      target: 1,
      rewardPoints: 180,
      progressGetter: (s) => s.racesCompleted,
    ),
    QSQuestDef(
      id: 'q_puzzle_master',
      titleBn: 'হিকমাহ স্তম্ভ সমাধান',
      titleEn: 'Keeper of Wisdom',
      descBn: 'পাজল ওয়ার্ল্ডে ক্রিস্টাল মেমোরি ট্রায়াল জয় করুন',
      descEn: 'Solve 4 crystal sequence rounds in Puzzle World',
      target: 1,
      rewardPoints: 200,
      progressGetter: (s) => s.puzzlesSolved,
    ),
    QSQuestDef(
      id: 'q_word_together',
      titleBn: 'শব্দ-সাধনা চ্যাম্পিয়ন',
      titleEn: 'Word Together Scholar',
      descBn: 'ওয়ার্ড টুগেদার গেমে ৩টি শব্দ সঠিকভাবে সমাধান করুন',
      descEn: 'Solve 3 challenges in Word Together World',
      target: 3,
      rewardPoints: 180,
      progressGetter: (s) => s.wordsSolved,
    ),
  ];

  static const List<QSCosmosNode> cosmosNodes = [
    QSCosmosNode(
      id: 'sun',
      nameBn: 'সূর্য (আশ-শামস)',
      nameEn: 'The Sun (Ash-Shams)',
      arabic: 'الشَّمْس',
      categoryBn: 'নক্ষত্র (G-Type Main Sequence)',
      categoryEn: 'Star (G-Type Main Sequence)',
      ayahRefBn: 'সূরা ইয়াসীন ৩৬:৩৮ — “আর সূর্য তার নির্দিষ্ট কক্ষপথের দিকে অবিরাম ছুটে চলেছে।”',
      ayahRefEn: 'Surah Yasin 36:38 — “And the sun runs on course toward its stopping point.”',
      metricsBn: 'ব্যাস: ~১.৩৯M কিমি · তাপমাত্রা: ৫,৭৭৮ K · সৌরজগতের ৯৯.৮% ভর',
      metricsEn: 'Diameter: ~1.39M km · Surface: 5,778 K · 99.8% Solar Mass',
      factBn: 'হাইড্রোজেন ফিউশনের মাধ্যমে আলো ও তাপ দিয়ে পৃথিবীর প্রাণচক্র সচল রাখে এবং সেকেন্ডে ২২০ কিমি বেগে ছায়াপথ ঘুরছে।',
      factEn: 'Generates light via nuclear fusion and orbits the Milky Way center at ~220 km/s.',
      orbitFraction: 0.0,
      radius: 18,
      speed: 0.0,
      color: Color(0xFFF59E0B),
    ),
    QSCosmosNode(
      id: 'earth',
      nameBn: 'পৃথিবী (আল-আরদ)',
      nameEn: 'Earth (Al-Ard)',
      arabic: 'الْأَرْض',
      categoryBn: 'বাসযোগ্য গ্রহ (৩য় কক্ষপথ)',
      categoryEn: 'Terrestrial Planet (3rd Orbit)',
      ayahRefBn: 'সূরা আন-নাজিআত ৭৯:৩০ — “আর এরপর তিনি পৃথিবীকে বিস্তৃত করেছেন।”',
      ayahRefEn: 'Surah An-Naziat 79:30 — “And after that He spread the Earth.”',
      metricsBn: 'দূরত্ব: ১ AU (~১৫ কোটি কিমি) · বছর: ৩৬৫.২৫ দিন · হেলানো: ২৩.৪°',
      metricsEn: 'Orbit: 1 AU (~149.6M km) · Year: 365.25 days · Tilt: 23.4°',
      factBn: 'চৌম্বকক্ষেত্র ও ২৩.৪° অক্ষীয় হেলানো অবস্থান পৃথিবীতে সুরক্ষিত বায়ুমণ্ডল ও সুষম ঋতু তৈরি করে।',
      factEn: 'Earth protective magnetosphere, liquid oceans, and 23.4° axial tilt sustain seasons.',
      orbitFraction: 0.28,
      radius: 9,
      speed: 1.0,
      color: Color(0xFF10B981),
    ),
    QSCosmosNode(
      id: 'moon',
      nameBn: 'চাঁদ (আল-কামার)',
      nameEn: 'The Moon (Al-Qamar)',
      arabic: 'الْقَمَر',
      categoryBn: 'প্রাকৃতিক উপগ্রহ',
      categoryEn: 'Natural Satellite',
      ayahRefBn: 'সূরা ইউনুস ১০:৫ — “তিনিই সূর্যকে প্রদীপ্ত আলো ও চাঁদকে স্নিগ্ধ নূর করেছেন।”',
      ayahRefEn: 'Surah Yunus 10:5 — “He made the sun a shining light and the moon reflected radiance.”',
      metricsBn: 'দূরত্ব: ৩,৮৪,৪০০ কিমি · কলা চক্র: ২৯.৫ দিন (হিজরি মাস)',
      metricsEn: 'Distance: 384,400 km · Synodic Cycle: 29.5 days (Hijri Month)',
      factBn: 'চাঁদের কলা দেখে হিজরি চান্দ্র মাস নির্ধারণ করা হয় এবং এর মহাকর্ষ সাগরের জোয়ার-ভাটা নিয়ন্ত্রণ করে।',
      factEn: 'Reflects sunlight to mark Hijri months while stabilizing ocean tides.',
      orbitFraction: 0.42,
      radius: 6,
      speed: 1.5,
      color: Color(0xFFE2E8F0),
    ),
    QSCosmosNode(
      id: 'mars',
      nameBn: 'মঙ্গল গ্রহ (আল-মিররিখ)',
      nameEn: 'Mars (Al-Mirrikh)',
      arabic: 'الْمِرِّيخ',
      categoryBn: 'শিলাময় গ্রহ (৪র্থ কক্ষপথ)',
      categoryEn: 'Terrestrial Planet (4th Orbit)',
      ayahRefBn: 'সূরা ফুসসিলাত ৪১:১২ — “এবং প্রতিটি আসমানে তার নিজ নিজ বিধান ওহি করেছেন।”',
      ayahRefEn: 'Surah Fussilat 41:12 — “And He inspired in each heaven its designated order.”',
      metricsBn: 'দূরত্ব: ১.৫২ AU · দিন: ২৪ ঘণ্টা ৩৭ মি. · কক্ষপথ: ৬৮৭ দিন',
      metricsEn: 'Orbit: 1.52 AU · Day: 24h 37m · Year: 687 days',
      factBn: 'আয়রন অক্সাইড ধূলিকণার কারণে লালচে দেখায়; এখানে সৌরজগতের বৃহত্তম পর্বত অলিম্পাস মন্স রয়েছে।',
      factEn: 'Iron-oxide dust creates its rust color and hosts 21.9 km tall Olympus Mons.',
      orbitFraction: 0.57,
      radius: 7.5,
      speed: 0.72,
      color: Color(0xFFE11D48),
    ),
    QSCosmosNode(
      id: 'jupiter',
      nameBn: 'বৃহস্পতি (আল-মুশতারি)',
      nameEn: 'Jupiter (Al-Mushtari)',
      arabic: 'الْمُشْتَرِي',
      categoryBn: 'গ্যাস জায়ান্ট (৫ম কক্ষপথ)',
      categoryEn: 'Gas Giant (5th Orbit)',
      ayahRefBn: 'সূরা আল-মুলক ৬৭:৩ — “দয়াময়ের সৃষ্টিতে তুমি কোনো অসামঞ্জস্য দেখতে পাবে না।”',
      ayahRefEn: 'Surah Al-Mulk 67:3 — “You will not see inconsistency in creation.”',
      metricsBn: 'ব্যাস: ~১,৩৯,৮২০ কিমি · আবর্তন: ~৯ ঘণ্টা ৫৫ মি. · উপগ্রহ: ৯৫+',
      metricsEn: 'Diameter: ~139,820 km · Day: ~9h 55m · Moons: 95+',
      factBn: 'এর বিশাল মহাকর্ষ পৃথিবীসহ অভ্যন্তরীণ গ্রহগুলোকে বহু উল্কা ও ধূমকেতুর আঘাত থেকে রক্ষা করে।',
      factEn: 'Immense gravity shields inner planets from stray comets and asteroids.',
      orbitFraction: 0.74,
      radius: 13,
      speed: 0.45,
      color: Color(0xFF38BDF8),
    ),
    QSCosmosNode(
      id: 'saturn',
      nameBn: 'শনি গ্রহ (যুহাল)',
      nameEn: 'Saturn (Zuhal)',
      arabic: 'زُحَل',
      categoryBn: 'বলয়যুক্ত গ্যাস জায়ান্ট (৬ষ্ঠ)',
      categoryEn: 'Ringed Gas Giant (6th)',
      ayahRefBn: 'সূরা আল-আম্বিয়া ২১:৩৩ — “প্রত্যেকেই নিজ নিজ কক্ষপথে সন্তরণ করছে।”',
      ayahRefEn: 'Surah Al-Anbiya 21:33 — “Each floating serenely within its orbit.”',
      metricsBn: 'দূরত্ব: ৯.৫ AU · বলয় প্রস্থ: ~২,৮২,০০০ কিমি · বছর: ২৯.৫ বছর',
      metricsEn: 'Orbit: 9.5 AU · Rings: ~282,000 km · Year: 29.5 years',
      factBn: 'বরফ ও শিলার কোটি কোটি কণায় তৈরি শনির বলয় কক্ষীয় ভারসাম্যের এক অনন্য নিদর্শন।',
      factEn: 'Saturn icy rings showcase extraordinary orbital resonance and beauty.',
      orbitFraction: 0.90,
      radius: 11,
      speed: 0.30,
      color: Color(0xFFA78BFA),
    ),
  ];

  static const List<QSWordChallenge> wordChallenges = [
    QSWordChallenge(
      id: 'w_sabr',
      answer: 'SABR',
      hintBn: 'কঠিন সময়ে ধৈর্য ও স্থিরতা (ইংরেজি অক্ষরে)',
      hintEn: 'Steadfast patience in hardship',
      meaningBn: 'সবর (ধৈর্য ও দৃঢ়তা — মুমিনের শ্রেষ্ঠ শক্তি)',
      meaningEn: 'Sabr — Patience, perseverance & inner strength',
    ),
    QSWordChallenge(
      id: 'w_noor',
      answer: 'NOOR',
      hintBn: 'আলো ও হেদায়াত বোঝাতে আরবি শব্দ (৪ অক্ষর)',
      hintEn: 'Divine light & guidance (4 letters)',
      meaningBn: 'নূর (আলোকবর্তিকা — যা হৃদয়কে উজ্জ্বল করে)',
      meaningEn: 'Noor — Guiding Light illuminating heart & path',
    ),
    QSWordChallenge(
      id: 'w_shukr',
      answer: 'SHUKR',
      hintBn: 'আল্লাহর নেয়ামতের কৃতজ্ঞতা প্রকাশ (৫ অক্ষর)',
      hintEn: 'Gratitude to Allah for blessings (5 letters)',
      meaningBn: 'শোকর (কৃতজ্ঞতা — যা নেয়ামত বাড়িয়ে দেয়)',
      meaningEn: 'Shukr — Gratitude that multiplies blessings',
    ),
    QSWordChallenge(
      id: 'w_salam',
      answer: 'SALAM',
      hintBn: 'শান্তি ও নিরাপদ অভিবাদন (৫ অক্ষর)',
      hintEn: 'Peace and blessed greeting (5 letters)',
      meaningBn: 'সালাম (শান্তি ও পরস্পরের জন্য কল্যাণ কামনা)',
      meaningEn: 'Salam — Peace, safety & wellbeing for all',
    ),
    QSWordChallenge(
      id: 'w_hikmah',
      answer: 'HIKMAH',
      hintBn: 'প্রজ্ঞা ও গভীর জ্ঞান (৬ অক্ষর)',
      hintEn: 'Deep wisdom & insight (6 letters)',
      meaningBn: 'হিকমাহ (প্রজ্ঞা — সঠিক সময়ে সঠিক সিদ্ধান্ত)',
      meaningEn: 'Hikmah — Applied wisdom and clarity',
    ),
    QSWordChallenge(
      id: 'w_taqwa',
      answer: 'TAQWA',
      hintBn: 'আল্লাহ-সচেতনতা ও আত্মশুদ্ধি (৫ অক্ষর)',
      hintEn: 'God-consciousness & mindfulness (5 letters)',
      meaningBn: 'তাকওয়া (অন্তরের সতর্কতা ও সৎপথের ঢাল)',
      meaningEn: 'Taqwa — Spiritual awareness & moral shield',
    ),
    QSWordChallenge(
      id: 'w_ihsan',
      answer: 'IHSAN',
      hintBn: 'সর্বোত্তম নিষ্ঠা ও সুন্দর আচরণ (৫ অক্ষর)',
      hintEn: 'Excellence & sincerity in every deed (5 letters)',
      meaningBn: 'ইহসান (শ্রেষ্ঠত্ব — আল্লাহ দেখছেন জেনে সৎকাজ করা)',
      meaningEn: 'Ihsan — Doing good with excellence & sincerity',
    ),
  ];

  static Future<void> ensureLoaded() async {
    if (_loaded) return;
    _loaded = true;
    try {
      final prefs = await QalbeNativeBridge.getPrefs();
      final raw = prefs.getString(_prefKey);
      if (raw != null && raw.trim().isNotEmpty) {
        final map = jsonDecode(raw) as Map<String, dynamic>;
        saveNotifier.value = QSGameSave.fromJson(map);
      }
    } catch (_) {
      saveNotifier.value = defaultSave();
    }
  }

  static Future<void> updateSave(QSGameSave Function(QSGameSave cur) updater) async {
    final next = updater(saveNotifier.value);
    saveNotifier.value = next;
    try {
      final prefs = await QalbeNativeBridge.getPrefs();
      await prefs.setString(_prefKey, jsonEncode(next.toJson()));
    } catch (_) {}
  }

  static QSCharacterDef get activeCharacter {
    final id = saveNotifier.value.selectedCharacterId;
    return characters.firstWhere((c) => c.id == id, orElse: () => characters.first);
  }
}
