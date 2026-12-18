import 'package:flutter/material.dart';
import '../services/locale_service.dart';
import '../theme/qalbe_theme.dart';

class _QSCharacterInfo {
  final String code;
  final String nameBn;
  final String nameEn;
  final String roleBn;
  final String roleEn;
  final String traitBn;
  final String traitEn;
  final String abilityBn;
  final String abilityEn;
  final String assetPath;
  final Color accent;

  const _QSCharacterInfo({
    required this.code,
    required this.nameBn,
    required this.nameEn,
    required this.roleBn,
    required this.roleEn,
    required this.traitBn,
    required this.traitEn,
    required this.abilityBn,
    required this.abilityEn,
    required this.assetPath,
    required this.accent,
  });
}

class QSWorldCharactersScreen extends StatelessWidget {
  const QSWorldCharactersScreen({super.key});

  static const List<_QSCharacterInfo> _cast = [
    _QSCharacterInfo(
      code: 'CHARACTER 01',
      nameBn: 'রায়ান (প্রধান অভিযাত্রী)',
      nameEn: 'Rayan (Main Adventurer)',
      roleBn: 'অভিযাত্রী, নেভিগেটর ও পর্বতারোহী',
      roleEn: 'Main Adventurer & Climber',
      traitBn: 'কৌতূহলী, সাহসী, বন্ধুত্বপূর্ণ ও দায়িত্বশীল।',
      traitEn: 'Curious, brave, friendly, and responsible.',
      abilityBn: '+১ অতিরিক্ত শিল্ড হার্ট ও আরোহণ দক্ষতা',
      abilityEn: '+1 Extra Shield Heart & Precision Climbing',
      assetPath: 'assets/images/characters/rayan.png',
      accent: QalbePalette.royalBlue,
    ),
    _QSCharacterInfo(
      code: 'CHARACTER 02',
      nameBn: 'জায়েন (প্রযুক্তি বিশেষজ্ঞ)',
      nameEn: 'Zayn (Technology Specialist)',
      roleBn: 'প্রযুক্তি, উদ্ভাবন ও যন্ত্রবিদ',
      roleEn: 'Technology & Innovation Specialist',
      traitBn: 'উদ্ভাবনী, বিশ্লেষণধর্মী ও উপস্থিতবুদ্ধি সম্পন্ন।',
      traitEn: 'Inventive, analytical, and resourceful.',
      abilityBn: '+২৮% অরব ম্যাগনেট ও +০.৭ সে. টার্বো বুস্ট',
      abilityEn: '+28% Orb Magnet & +0.7s Turbo Boost',
      assetPath: 'assets/images/characters/zayn.png',
      accent: QalbePalette.violet,
    ),
    _QSCharacterInfo(
      code: 'CHARACTER 03',
      nameBn: 'আইরা (প্রধান অন্বেষক)',
      nameEn: 'Aira (Main Explorer)',
      roleBn: 'গবেষক, পর্যবেক্ষক ও ধাঁধা-বিশারদ',
      roleEn: 'Explorer & Puzzle Specialist',
      traitBn: 'সৃজনশীল, মেধাবী, চিন্তাশীল ও আত্মবিশ্বাসী।',
      traitEn: 'Creative, thoughtful, and confident.',
      abilityBn: '+১২% চলার গতি ও পাজল হিন্ট প্রদর্শনী',
      abilityEn: '+12% Agility & Clearer Puzzle Hints',
      assetPath: 'assets/images/characters/aira.png',
      accent: QalbePalette.emerald,
    ),
    _QSCharacterInfo(
      code: 'CHARACTER 04',
      nameBn: 'মীরা (প্রকৃতি ও আবিষ্কার বিশেষজ্ঞ)',
      nameEn: 'Mira (Nature & Discovery)',
      roleBn: 'প্রকৃতিবিদ ও পরিবেশ গবেষক',
      roleEn: 'Nature & Ecology Researcher',
      traitBn: 'ধৈর্যশীল, সূক্ষ্ম পর্যবেক্ষক ও প্রকৃতিপ্রেমী।',
      traitEn: 'Patient, observant, kind, and curious.',
      abilityBn: '+২৫% রিলিক শনাক্তকরণ ক্ষমতা ও +৬% গতি',
      abilityEn: '+25% Relic Discovery Range & +6% Speed',
      assetPath: 'assets/images/characters/mira.png',
      accent: QalbePalette.cyan,
    ),
    _QSCharacterInfo(
      code: 'CHARACTER 05',
      nameBn: 'সামিয়া (স্থপতি ও অভিযাত্রী)',
      nameEn: 'Samia (Creative Explorer)',
      roleBn: 'অভিযাত্রী ও ৩ডি উদ্যান নির্মাতা',
      roleEn: 'Creative Architect & Explorer',
      traitBn: 'উদ্যমী, কল্পনাপ্রবণ, আশাবাদী ও দলগত কাজে দক্ষ।',
      traitEn: 'Energetic, imaginative, and teamwork-driven.',
      abilityBn: '+১০% দৌড় গতি ও +২০% ক্রিয়েটিভ পয়েন্ট বোনাস',
      abilityEn: '+10% Sprint Speed & +20% Creative Bonus',
      assetPath: 'assets/images/characters/samia.png',
      accent: QalbePalette.deepEmerald,
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = QalbeLocaleService.isBengali;

    return Scaffold(
      backgroundColor: isDark ? QalbePalette.darkBg : QalbePalette.lightBg,
      appBar: AppBar(
        title: Text(
          isBn ? 'QS ওয়ার্ল্ড · ৫ মূল চরিত্র' : 'QS World · 5 Main Characters',
          style: qalbeBnStyle(fontWeight: FontWeight.w800),
        ),
      ),
      body: ListView.builder(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 28),
        itemCount: _cast.length,
        itemBuilder: (context, index) {
          final c = _cast[index];
          return Container(
            margin: const EdgeInsets.only(bottom: 14),
            decoration: qalbeCardDecoration(isDark, accentBorder: c.accent.withValues(alpha: 0.35)),
            padding: const EdgeInsets.all(14),
            child: Row(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Container(
                  width: 96,
                  height: 136,
                  padding: const EdgeInsets.all(4),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: c.accent.withValues(alpha: 0.3)),
                  ),
                  child: Image.asset(
                    c.assetPath,
                    fit: BoxFit.contain,
                  ),
                ),
                const SizedBox(width: 14),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        c.code,
                        style: qalbeBnStyle(
                          fontSize: 10.5,
                          fontWeight: FontWeight.w900,
                          color: c.accent,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        isBn ? c.nameBn : c.nameEn,
                        style: qalbeBnStyle(
                          fontSize: 15,
                          height: 1.25,
                          fontWeight: FontWeight.w900,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        isBn ? c.roleBn : c.roleEn,
                        style: qalbeBnStyle(
                          fontSize: 12,
                          fontWeight: FontWeight.w700,
                          color: isDark ? QalbePalette.brightCyan : QalbePalette.royalBlue,
                        ),
                      ),
                      const SizedBox(height: 6),
                      Text(
                        isBn ? c.traitBn : c.traitEn,
                        style: qalbeBnStyle(
                          fontSize: 12,
                          height: 1.35,
                          color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                        ),
                      ),
                      const SizedBox(height: 8),
                      Container(
                        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                        decoration: BoxDecoration(
                          color: c.accent.withValues(alpha: isDark ? 0.2 : 0.1),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: Text(
                          isBn ? c.abilityBn : c.abilityEn,
                          style: qalbeBnStyle(
                            fontSize: 11.2,
                            fontWeight: FontWeight.w800,
                            color: isDark ? Colors.white : c.accent,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}
