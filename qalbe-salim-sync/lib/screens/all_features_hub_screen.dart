import 'package:flutter/material.dart';
import '../services/locale_service.dart';
import '../services/native_bridge.dart';
import '../theme/qalbe_theme.dart';
import '../widgets/islamic_pattern.dart';
import 'azan_library_screen.dart';
import 'bookmarks_screen.dart';
import 'digital_tasbih_screen.dart';
import 'fajr_maghrib_daily_amal_screen.dart';
import 'family_sunnah_screen.dart';
import 'islamic_calendar_days_screen.dart';
import 'islamic_quiz_screen.dart';
import 'islamic_stories_screen.dart';
import 'janazah_guide_screen.dart';
import 'madhhab_guide_screen.dart';
import 'munajat_duas_screen.dart';
import 'muslim_day_screen.dart';
import 'namaz_guide_screen.dart';
import 'namaz_zikr_screen.dart';
import 'noorani_qaida_screen.dart';
import 'qibla_compass_screen.dart';
import 'qs_world_characters_screen.dart';
import 'qs_world_hub_screen.dart';
import 'quran_audio_player_screen.dart';
import 'qurbani_fitrah_screen.dart';
import 'ramadan_calendar_screen.dart';
import 'roza_masala_screen.dart';
import 'ruqyah_shariyyah_screen.dart';
import 'shirk_bidah_screen.dart';
import 'smart_reminder_center_screen.dart';
import 'surah_reader_screen.dart';
import 'world_prayer_settings_screen.dart';
import 'youth_guidance_screen.dart';
import 'zakat_calculator_screen.dart';

class _HubFeature {
  final String category; // 'amal' | 'knowledge' | 'ramadan_hajj' | 'calc'
  final String titleBn;
  final String titleEn;
  final String subBn;
  final String subEn;
  final IconData icon;
  final Color color;
  final Widget Function() builder;

  const _HubFeature({
    required this.category,
    required this.titleBn,
    required this.titleEn,
    required this.subBn,
    required this.subEn,
    required this.icon,
    required this.color,
    required this.builder,
  });
}

class AllFeaturesHubScreen extends StatefulWidget {
  const AllFeaturesHubScreen({super.key});

  @override
  State<AllFeaturesHubScreen> createState() => _AllFeaturesHubScreenState();
}

class _AllFeaturesHubScreenState extends State<AllFeaturesHubScreen> {
  String _cat = 'all'; // 'all' | 'amal' | 'knowledge' | 'ramadan_hajj' | 'calc'
  String _query = '';

  late final List<_HubFeature> _features = [
    // Amal & Ibadah
    _HubFeature(
      category: 'amal',
      titleBn: 'আযান ও ওয়াক্ত (৬৪ জেলা)',
      titleEn: 'Adhan & 64 Districts',
      subBn: 'সারা দেশের ও বিশ্ব শহরের সঠিক সময়',
      subEn: '64 BD districts & world prayer times',
      icon: Icons.public_rounded,
      color: QalbePalette.royalBlue,
      builder: () => const WorldPrayerSettingsScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: '১০টি মুয়াজ্জিনের আজান',
      titleEn: '10 Muezzin Adhans',
      subBn: 'বিল্ট-ইন অফলাইন আজান ও অ্যালার্ট',
      subEn: 'Built-in offline adhan voices',
      icon: Icons.mosque_rounded,
      color: QalbePalette.emerald,
      builder: () => const AzanLibraryScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: 'ফজর ও মাগরিব পরবর্তী আমল',
      titleEn: 'Fajr & Maghrib Adhkar',
      subBn: 'সকাল-সন্ধ্যার ৩৬টি আমল ও দৈনিক রুটিন',
      subEn: '36 morning/evening adhkar & routine',
      icon: Icons.wb_twilight_rounded,
      color: QalbePalette.cyan,
      builder: () => const FajrMaghribDailyAmalScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: 'নামাজ শিক্ষা ও নিয়ম',
      titleEn: 'Namaz Step-by-Step',
      subBn: '৫ ওয়াক্ত, সুন্নাত, ওযু ও জরুরি দোয়া',
      subEn: 'Complete Salah & Wudu guide',
      icon: Icons.accessibility_new_rounded,
      color: QalbePalette.emerald,
      builder: () => const NamazGuideScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: 'রুকইয়াহ শারইয়াহ (৪৭+)',
      titleEn: 'Ruqyah Shariah (47+)',
      subBn: 'কুরআন-হাদিস ভিত্তিক সুস্থতা ও সুরক্ষা',
      subEn: 'Authentic healing & protection',
      icon: Icons.health_and_safety_rounded,
      color: QalbePalette.violet,
      builder: () => const RuqyahShariyyahScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: 'ডিজিটাল তাসবিহ ও জিকির',
      titleEn: 'Digital Tasbih & Zikr',
      subBn: 'হ্যাপটিক কাউন্টার ও সালাতের পর জিকির',
      subEn: 'Tactile counter & post-prayer zikr',
      icon: Icons.fingerprint_rounded,
      color: QalbePalette.royalBlue,
      builder: () => const DigitalTasbihScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: 'কিবলা কম্পাস',
      titleEn: 'Qibla Compass',
      subBn: 'কাবা শরীফের দিক নির্ণয়',
      subEn: 'Exact Ka‘bah direction',
      icon: Icons.explore_rounded,
      color: QalbePalette.cyan,
      builder: () => const QiblaCompassScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: 'মুনাজাত ও মাসনূন দোয়া',
      titleEn: 'Munajat & Duas',
      subBn: 'রব্বানা দোয়া ও হৃদয়স্পর্শী মুনাজাত',
      subEn: 'Rabbana & essential supplications',
      icon: Icons.volunteer_activism_rounded,
      color: QalbePalette.violet,
      builder: () => const MunajatDuasScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: 'নামাজের পর জিকির ও তাওবা',
      titleEn: 'Post-Salah Zikr',
      subBn: 'মাসনূন দোয়া, দরুদ ও তাওবা',
      subEn: 'Tasbih Fatimi & Istighfar',
      icon: Icons.spa_rounded,
      color: QalbePalette.emerald,
      builder: () => const NamazZikrScreen(),
    ),
    _HubFeature(
      category: 'amal',
      titleBn: 'মুসলিমের দৈনন্দিন দিন',
      titleEn: 'A Muslim’s Day',
      subBn: 'ফজর থেকে ঘুম পর্যন্ত সুন্নাহ আমল',
      subEn: 'Sunnah schedule dawn to night',
      icon: Icons.wb_sunny_rounded,
      color: QalbePalette.royalBlue,
      builder: () => const MuslimDayScreen(),
    ),

    // Quran, Hadith & Knowledge
    _HubFeature(
      category: 'knowledge',
      titleBn: 'আল-কুরআন (১১৪ সূরা)',
      titleEn: 'Al-Quran (114 Surahs)',
      subBn: 'বাংলা অনুবাদ, শব্দার্থ ও তাজবীদ',
      subEn: 'Full 114 Surahs with translation',
      icon: Icons.menu_book_rounded,
      color: QalbePalette.emerald,
      builder: () => const SurahReaderScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: 'কুরআন তিলাওয়াত অডিও',
      titleEn: 'Quran Audio Player',
      subBn: 'মিশারি, সুদাইস ও হুসাইনীর তিলাওয়াত',
      subEn: 'Stream & offline Surah recitations',
      icon: Icons.headphones_rounded,
      color: QalbePalette.royalBlue,
      builder: () => const QuranAudioPlayerScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: 'নূরানী কায়দা ও মাখরাজ',
      titleEn: 'Noorani Qaida & Madd',
      subBn: 'মাখরাজ ডায়াগ্রাম, মাদ্দ ওয়েভ ও তাজবীদ',
      subEn: 'Articulation, Madd waves & Tajweed',
      icon: Icons.auto_stories_rounded,
      color: QalbePalette.cyan,
      builder: () => const NooraniQaidaScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: 'ইসলামিক গল্প (৭০+)',
      titleEn: 'Islamic Stories (25+)',
      subBn: 'নবী-রাসূল ও সাহাবায়ে কেরামের সত্য ঘটনা',
      subEn: 'Inspiring stories of Prophets & Sahaba',
      icon: Icons.history_edu_rounded,
      color: QalbePalette.violet,
      builder: () => const IslamicStoriesScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: 'যৌবন, চরিত্র ও প্রশ্নোত্তর',
      titleEn: 'Youth Guidance & Q&A',
      subBn: 'দৃষ্টি, ফিকহ, তাওবা, আলোচনা ও বিবাহ প্রস্তুতি',
      subEn: 'Chastity, purity fiqh, mindset & marriage prep',
      icon: Icons.psychology_alt_rounded,
      color: QalbePalette.emerald,
      builder: () => const YouthGuidanceScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: 'শিরক, বিদআত ও আকীদা গল্প',
      titleEn: 'Aqeedah, Shirk & Stories',
      subBn: '৫৮+ দলীলসমৃদ্ধ প্রবন্ধ ও ঈমানি গল্প',
      subEn: '58+ verified Tawheed topics & stories',
      icon: Icons.shield_outlined,
      color: QalbePalette.royalBlue,
      builder: () => const ShirkBidahScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: '৪ মাযহাব ও ফিকহ নির্দেশিকা',
      titleEn: '4 Madhhabs Guide',
      subBn: 'হানাফি, শাফেয়ী, মালেকি ও হাম্বলি',
      subEn: 'Scholarly etiquette & comparisons',
      icon: Icons.balance_rounded,
      color: QalbePalette.cyan,
      builder: () => const MadhhabGuideScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: 'ইসলামিক কুইজ',
      titleEn: 'Islamic Quiz',
      subBn: 'জ্ঞান যাচাই ও শিক্ষামূলক কুইজ',
      subEn: 'Test your Islamic knowledge',
      icon: Icons.quiz_rounded,
      color: QalbePalette.violet,
      builder: () => const IslamicQuizScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: 'QS ওয়ার্ল্ড গেমিং (৭ ওয়ার্ল্ড)',
      titleEn: 'QS WORLD Gaming (7 Worlds)',
      subBn: 'অ্যাডভেঞ্চার, রেসিং, পাজল, ক্রিয়েটিভ, মহাকাশ ও ওয়ার্ড গেম',
      subEn: 'Play Adventure, Racing, Puzzle, Cosmos & Word Together',
      icon: Icons.sports_esports_rounded,
      color: QalbePalette.violet,
      builder: () => const QSWorldHubScreen(),
    ),
    _HubFeature(
      category: 'knowledge',
      titleBn: 'QS ওয়ার্ল্ড · ৫ মূল চরিত্র',
      titleEn: 'QS World · 5 Characters',
      subBn: 'রায়ান, জায়েন, আইরা, মীরা ও সামিয়ার অফিসিয়াল প্রোফাইল',
      subEn: 'Official 3D portraits & abilities of Rayan, Zayn, Aira, Mira & Samia',
      icon: Icons.groups_rounded,
      color: QalbePalette.royalBlue,
      builder: () => const QSWorldCharactersScreen(),
    ),

    // Ramadan, Hajj & Islamic Calendar
    _HubFeature(
      category: 'ramadan_hajj',
      titleBn: 'রোজার মাসআলা ও ফজিলত',
      titleEn: 'Fasting Rules & Q&A',
      subBn: 'কী কী কারণে রোজা ভাঙে ও ভাঙে না',
      subEn: 'What breaks fast, Niyyah & Hadith',
      icon: Icons.nights_stay_rounded,
      color: QalbePalette.emerald,
      builder: () => const RozaMasalaScreen(),
    ),
    _HubFeature(
      category: 'ramadan_hajj',
      titleBn: 'সাহরি ও ইফতারের ক্যালেন্ডার',
      titleEn: 'Ramadan Timetable',
      subBn: '৩০ দিনের সাহরি ও ইফতারের সময়সূচি',
      subEn: 'Full Ramadan Sehri & Iftar schedule',
      icon: Icons.schedule_rounded,
      color: QalbePalette.royalBlue,
      builder: () => const RamadanCalendarScreen(),
    ),
    _HubFeature(
      category: 'ramadan_hajj',
      titleBn: 'হজ ও উমরাহ গাইড',
      titleEn: 'Hajj & Umrah Guide',
      subBn: 'ইহরাম, তাওয়াফ, সাঈ ও আরাফাহ নির্দেশনা',
      subEn: 'Step-by-step Ihram to Tawaf',
      icon: Icons.flight_takeoff_rounded,
      color: QalbePalette.cyan,
      builder: () => const HajjUmrahGuideScreen(),
    ),
    _HubFeature(
      category: 'ramadan_hajj',
      titleBn: 'কুরবানির ইতিহাস ও ফিতরা',
      titleEn: 'Qurbani History & Fitrah',
      subBn: 'হাবিল-কাবিল, ইবরাহীম আ., নিয়ম ও হিসাব',
      subEn: 'Rules, animal criteria & calculator',
      icon: Icons.card_giftcard_rounded,
      color: QalbePalette.emerald,
      builder: () => const QurbaniFitrahScreen(),
    ),
    _HubFeature(
      category: 'ramadan_hajj',
      titleBn: 'ইসলামিক দিন ও কাউন্টডাউন',
      titleEn: 'Islamic Days Countdown',
      subBn: 'শবে বরাত, রমজান, ঈদ — কত দিন বাকি',
      subEn: 'Live countdown to Islamic dates',
      icon: Icons.event_available_rounded,
      color: QalbePalette.violet,
      builder: () => const IslamicDaysScreen(),
    ),
    _HubFeature(
      category: 'ramadan_hajj',
      titleBn: '৩-ক্যালেন্ডার (ইংরেজি · হিজরি · বাংলা)',
      titleEn: '3-in-1 Monthly Calendar',
      subBn: 'ইংরেজি, হিজরি ও বঙ্গাব্দ একসাথে',
      subEn: 'Gregorian, Hijri & Bangla calendar',
      icon: Icons.calendar_month_rounded,
      color: QalbePalette.royalBlue,
      builder: () => const ThreeInOneCalendarScreen(),
    ),
    _HubFeature(
      category: 'ramadan_hajj',
      titleBn: 'জানাজা ও দাফন গাইড',
      titleEn: 'Janazah & Burial Guide',
      subBn: 'মৃত্যু পরবর্তী করণীয়, নামাজ ও দোয়া',
      subEn: 'Funerary rites, Salah & duas',
      icon: Icons.auto_awesome_rounded,
      color: QalbePalette.deepSapphire,
      builder: () => const JanazahGuideScreen(),
    ),

    // Calculations, Family & Reminders
    _HubFeature(
      category: 'calc',
      titleBn: 'যাকাত ক্যালকুলেটর',
      titleEn: 'Zakat Calculator',
      subBn: 'সোনা, রুপা, নগদ ও ব্যবসায়ের যাকাত',
      subEn: 'Gold, silver & wealth Zakat tool',
      icon: Icons.calculate_rounded,
      color: QalbePalette.emerald,
      builder: () => const ZakatCalculatorScreen(),
    ),
    _HubFeature(
      category: 'calc',
      titleBn: 'পারিবারিক সুন্নাহ ও ১২০০+ শিশুর নাম',
      titleEn: 'Family Sunnah & 1200+ Names',
      subBn: 'অর্থসহ নাম, দাম্পত্য সুন্নাহ ও লালন-পালন',
      subEn: 'Baby names, marriage & parenting',
      icon: Icons.family_restroom_rounded,
      color: QalbePalette.violet,
      builder: () => const FamilySunnahScreen(),
    ),
    _HubFeature(
      category: 'calc',
      titleBn: 'স্মার্ট রিমাইন্ডার ও আজান কাস্টমাইজ',
      titleEn: 'Smart Reminders & Alerts',
      subBn: 'নামাজ, কুরআন, জুমুআ ও তাসবিহ অ্যালার্ট',
      subEn: 'Custom reminders for daily worship',
      icon: Icons.notifications_active_rounded,
      color: QalbePalette.cyan,
      builder: () => const SmartReminderCenterScreen(),
    ),
    _HubFeature(
      category: 'calc',
      titleBn: 'বুকমার্ক ও সংরক্ষিত আয়াত',
      titleEn: 'Saved Bookmarks',
      subBn: 'পছন্দের আয়াত, হাদিস, গল্প ও দোয়া',
      subEn: 'Saved Quran, Hadith & stories',
      icon: Icons.bookmark_rounded,
      color: QalbePalette.royalBlue,
      builder: () => const BookmarksScreen(),
    ),
  ];

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = QalbeLocaleService.isBengali;
    final q = _query.trim().toLowerCase();

    final list = _features.where((f) {
      if (_cat != 'all' && f.category != _cat) return false;
      if (q.isEmpty) return true;
      return f.titleBn.toLowerCase().contains(q) ||
          f.titleEn.toLowerCase().contains(q) ||
          f.subBn.toLowerCase().contains(q) ||
          f.subEn.toLowerCase().contains(q);
    }).toList();

    return Scaffold(
      appBar: AppBar(
        title: Text(
          QalbeLocaleService.tr('সব ফিচার ও টুলস', 'All Features Hub'),
          style: qalbeBnStyle(fontWeight: FontWeight.w900, fontSize: 16.5),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.fromLTRB(16, 8, 16, 30),
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(20),
            child: Container(
              padding: const EdgeInsets.all(16),
              decoration: const BoxDecoration(gradient: QalbePalette.heroGradient),
              child: Stack(
                children: [
                  const Positioned.fill(
                    child: CustomPaint(painter: IslamicGeometricPainter(color: Color(0x16FFFFFF))),
                  ),
                  Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
                              decoration: BoxDecoration(
                                color: Colors.white.withValues(alpha: 0.16),
                                borderRadius: BorderRadius.circular(99),
                              ),
                              child: Text(
                                QalbeLocaleService.tr('সকল ইসলামিক সেবা একসাথে', 'Complete Offline Islamic Suite'),
                                style: qalbeBnStyle(color: const Color(0xFFA5F3FC), fontSize: 10.8, fontWeight: FontWeight.w800),
                              ),
                            ),
                            const SizedBox(height: 6),
                            Text(
                              '${toBnDigits(_features.length)}টি ${QalbeLocaleService.tr('ফিচার', 'Features')}',
                              style: qalbeBnStyle(color: Colors.white, fontSize: 22, fontWeight: FontWeight.w900),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              QalbeLocaleService.tr('যা আপনার প্রয়োজন — সব এক জায়গায় সাজানো', 'Everything for your daily worship in one clean hub'),
                              style: qalbeBnStyle(color: const Color(0xFFE0F2FE), fontSize: 12),
                            ),
                          ],
                        ),
                      ),
                      Container(
                        width: 48,
                        height: 48,
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.18),
                          borderRadius: BorderRadius.circular(14),
                        ),
                        child: const Icon(Icons.grid_view_rounded, color: Color(0xFFA5F3FC), size: 26),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),
          TextField(
            onChanged: (v) => setState(() => _query = v),
            decoration: InputDecoration(
              isDense: true,
              hintText: QalbeLocaleService.tr('ফিচার খুঁজুন... (যেমন: দোয়া, যাকাত, গল্প, রোজা)', 'Search features... (e.g. Zakat, Stories, Fasting)'),
              hintStyle: qalbeBnStyle(fontSize: 12.4),
              prefixIcon: const Icon(Icons.search_rounded, color: QalbePalette.cyan, size: 20),
              filled: true,
              fillColor: isDark ? QalbePalette.darkCard : Colors.white,
              border: OutlineInputBorder(borderRadius: BorderRadius.circular(15)),
            ),
          ),
          const SizedBox(height: 11),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            child: Row(
              children: [
                _catChip('all', QalbeLocaleService.tr('সব', 'All'), isDark),
                const SizedBox(width: 7),
                _catChip('amal', QalbeLocaleService.tr('আমল ও নামাজ', 'Worship & Prayer'), isDark),
                const SizedBox(width: 7),
                _catChip('knowledge', QalbeLocaleService.tr('হাদিস, কুরআন ও গল্প', 'Quran & Stories'), isDark),
                const SizedBox(width: 7),
                _catChip('ramadan_hajj', QalbeLocaleService.tr('রমজান, হজ ও দিন', 'Ramadan & Hajj'), isDark),
                const SizedBox(width: 7),
                _catChip('calc', QalbeLocaleService.tr('হিসাব ও পরিবার', 'Calc & Family'), isDark),
              ],
            ),
          ),
          const SizedBox(height: 14),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: list.length,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              mainAxisSpacing: 11,
              crossAxisSpacing: 11,
              mainAxisExtent: 170,
            ),
            itemBuilder: (_, idx) {
              final f = list[idx];
              return InkWell(
                borderRadius: BorderRadius.circular(18),
                onTap: () {
                  QalbeNativeBridge.playSound('click');
                  Navigator.push(context, MaterialPageRoute(builder: (_) => f.builder()));
                },
                child: Container(
                  padding: const EdgeInsets.all(13),
                  decoration: qalbeCardDecoration(isDark, accentBorder: f.color.withValues(alpha: 0.28)),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Container(
                        width: 36,
                        height: 36,
                        decoration: BoxDecoration(
                          color: f.color.withValues(alpha: isDark ? 0.22 : 0.12),
                          borderRadius: BorderRadius.circular(11),
                        ),
                        child: Icon(f.icon, color: f.color, size: 20),
                      ),
                      const SizedBox(height: 10),
                      Text(
                        isBn ? f.titleBn : f.titleEn,
                        maxLines: 2,
                        style: qalbeBnStyle(fontSize: 12.6, height: 1.25, fontWeight: FontWeight.w900),
                      ),
                      const SizedBox(height: 3),
                      Expanded(
                        child: Text(
                          isBn ? f.subBn : f.subEn,
                          maxLines: 3,
                          style: qalbeBnStyle(
                            fontSize: 10.6,
                            height: 1.28,
                            color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        ],
      ),
    );
  }

  Widget _catChip(String key, String label, bool isDark) {
    final active = _cat == key;
    return GestureDetector(
      onTap: () {
        QalbeNativeBridge.playSound('toggle');
        setState(() => _cat = key);
      },
      child: Container(
        padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 8),
        decoration: BoxDecoration(
          color: active ? QalbePalette.royalBlue : (isDark ? QalbePalette.darkCard : Colors.white),
          borderRadius: BorderRadius.circular(13),
          border: Border.all(
            color: active ? QalbePalette.royalBlue : (isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder),
          ),
        ),
        child: Text(
          label,
          style: qalbeBnStyle(
            fontSize: 12,
            fontWeight: FontWeight.w800,
            color: active ? Colors.white : (isDark ? Colors.white : QalbePalette.deepSapphire),
          ),
        ),
      ),
    );
  }
}
