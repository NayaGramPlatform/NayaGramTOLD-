import 'dart:async';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../data/offline_library.dart';
import '../services/hadith_library_loader.dart';
import '../services/bookmark_service.dart';
import '../services/locale_service.dart';
import '../services/native_bridge.dart';
import '../services/tajweed_engine.dart';
import '../theme/qalbe_theme.dart';
import '../widgets/islamic_pattern.dart';
import '../widgets/home_salam_asma_carousel.dart';
import '../widgets/notification_center_sheet.dart';
import '../widgets/ramadan_countdown_widget.dart';
import '../widgets/qalbe_components.dart';
import 'bookmarks_screen.dart';
import 'islamic_quiz_screen.dart';
import 'azan_library_screen.dart';
import 'fajr_maghrib_daily_amal_screen.dart';
import 'shirk_bidah_screen.dart';
import 'noorani_qaida_screen.dart';
import 'ruqyah_shariyyah_screen.dart';
import 'smart_reminder_center_screen.dart';
import 'quran_audio_player_screen.dart';
import 'qibla_compass_screen.dart';
import 'ramadan_calendar_screen.dart';
import 'islamic_stories_screen.dart';
import 'janazah_guide_screen.dart';
import 'madhhab_guide_screen.dart';
import 'namaz_guide_screen.dart';
import '../services/azan_manager_service.dart';
import '../services/global_prayer_service.dart';
import 'digital_tasbih_screen.dart';
import 'munajat_duas_screen.dart';
import 'muslim_day_screen.dart';
import 'surah_reader_screen.dart';
import 'world_prayer_settings_screen.dart';
import 'taqwa_shield_screen.dart';
import 'zakat_calculator_screen.dart';
import 'islamic_calendar_days_screen.dart';
import 'qurbani_fitrah_screen.dart';
import 'roza_masala_screen.dart';
import 'all_features_hub_screen.dart';
import 'qs_world_hub_screen.dart';
import 'youth_guidance_screen.dart';

class HomeScreen extends StatefulWidget {
  final ValueChanged<int> onJumpTab;

  const HomeScreen({super.key, required this.onJumpTab});

  @override
  State<HomeScreen> createState() => _HomeScreenState();
}

class _HomeScreenState extends State<HomeScreen> {
  final ValueNotifier<DateTime> _clockNotifier = ValueNotifier<DateTime>(DateTime.now());
  Timer? _clock;

  int _streakStartMs = DateTime.now().millisecondsSinceEpoch;
  int _bestDays = 0;
  int _victories = 0;
  String? _nightlyStatus;

  final Map<String, bool> _namaz = {
    'fajr': false,
    'dhuhr': false,
    'asr': false,
    'maghrib': false,
    'isha': false,
  };
  final Map<String, bool> _sunnah = {
    'zikr': false,
    'surah': false,
    'durood': false,
    'parents': false,
    'sadaqah': false,
  };

  String get _todayKey {
    final d = DateTime.now();
    return '${d.year}-${d.month.toString().padLeft(2, '0')}-${d.day.toString().padLeft(2, '0')}';
  }

  @override
  void initState() {
    super.initState();
    HadithLibraryLoader.ensureLoaded();
    _load();
    _clock = Timer.periodic(const Duration(seconds: 1), (_) {
      if (mounted) _clockNotifier.value = DateTime.now();
    });
  }

  Future<void> _load() async {
    final p = await QalbeNativeBridge.getPrefs();
    final start = p.getInt('qalbe_streak_start') ?? DateTime.now().millisecondsSinceEpoch;
    if (!p.containsKey('qalbe_streak_start')) {
      await p.setInt('qalbe_streak_start', start);
    }
    final map = <String, bool>{};
    for (final k in const ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      map[k] = p.getBool('qalbe_namaz_${_todayKey}_$k') ?? false;
    }
    final sMap = <String, bool>{};
    for (final k in const ['zikr', 'surah', 'durood', 'parents', 'sadaqah']) {
      sMap[k] = p.getBool('qalbe_sunnah_${_todayKey}_$k') ?? false;
    }
    if (!mounted) return;
    setState(() {
      _streakStartMs = start;
      _bestDays = p.getInt('qalbe_best_days') ?? 0;
      _victories = p.getInt('qalbe_victories') ?? 0;
      _nightlyStatus = p.getString('qalbe_nightly_$_todayKey');
      _namaz.addAll(map);
      _sunnah.addAll(sMap);
    });
  }

  Future<void> _toggleNamaz(String key) async {
    QalbeNativeBridge.vibrate('tasbih_tick');
    final next = !(_namaz[key] ?? false);
    final p = await QalbeNativeBridge.getPrefs();
    await p.setBool('qalbe_namaz_${_todayKey}_$key', next);
    if (!mounted) return;
    setState(() => _namaz[key] = next);
  }

  Future<void> _toggleSunnah(String key) async {
    QalbeNativeBridge.playSound('click');
    QalbeNativeBridge.vibrate('tasbih_tick');
    final next = !(_sunnah[key] ?? false);
    final p = await QalbeNativeBridge.getPrefs();
    await p.setBool('qalbe_sunnah_${_todayKey}_$key', next);
    if (!mounted) return;
    setState(() => _sunnah[key] = next);
  }

  Future<void> _setNightly(String status) async {
    QalbeNativeBridge.vibrate(status == 'won' ? 'victory' : 'tasbih_tick');
    final p = await QalbeNativeBridge.getPrefs();
    await p.setString('qalbe_nightly_$_todayKey', status);
    if (!mounted) return;
    setState(() => _nightlyStatus = status);
  }

  Future<void> _resetStreak() async {
    final p = await QalbeNativeBridge.getPrefs();
    final days = ((DateTime.now().millisecondsSinceEpoch - _streakStartMs) ~/ 86400000)
        .clamp(0, 99999);
    final best = days > _bestDays ? days : _bestDays;
    final nowMs = DateTime.now().millisecondsSinceEpoch;
    await p.setInt('qalbe_best_days', best);
    await p.setInt('qalbe_streak_start', nowMs);
    if (!mounted) return;
    setState(() {
      _bestDays = best;
      _streakStartMs = nowMs;
    });
  }

  Future<void> _recordVictory() async {
    final p = await QalbeNativeBridge.getPrefs();
    final next = _victories + 1;
    await p.setInt('qalbe_victories', next);
    if (mounted) setState(() => _victories = next);
  }

  @override
  void dispose() {
    _clock?.cancel();
    _clockNotifier.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final today = DateTime.now();
    final daySeed = today.year * 366 + today.month * 31 + today.day;
    final dailyAyat = kQuranAyats[daySeed % kQuranAyats.length];
    final allHadiths = HadithLibraryLoader.allHadiths;
    final dailyHadith = allHadiths[daySeed % allHadiths.length];
    final dailyDua = kEssentialDuas[daySeed % kEssentialDuas.length];
    final completedNamaz = _namaz.values.where((v) => v).length;

    return ValueListenableBuilder<int>(
      valueListenable: GlobalPrayerService.notifier,
      builder: (_, __, ___) {
        final localToday = GlobalPrayerService.cityNow(today);
        final fullSchedule = computeFullDaySchedule(localToday);
        return ValueListenableBuilder<String>(
      valueListenable: QalbeLocaleService.langNotifier,
      builder: (_, __, ___) => ListView(
        physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
        padding: const EdgeInsets.fromLTRB(18, 14, 18, 36),
        children: [
          // 1. Animated Salam (3s) + 5 Names of Allah (5s) Hero Carousel & Live Country Clock
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: HomeSalamAsmaCarousel(
              iftarTimeFormatted: fullSchedule.maghrib.formatted12hPeriodBn,
            ),
          ),

          // 2. Pillars / Muslim Day Prayer Times Hero Card
          // 1b. Quick Search Bar (Offline Search across Quran, Hadith, Surahs & Duas)
          Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: GestureDetector(
              onTap: () {
                QalbeNativeBridge.playSound('click');
                widget.onJumpTab(1);
              },
              child: Container(
                padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
                decoration: BoxDecoration(
                  color: isDark ? QalbePalette.darkCard : Colors.white,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: isDark ? QalbePalette.darkBorder : const Color(0xFFDCE7F0),
                  ),
                ),
                child: Row(
                  children: [
                    const Icon(Icons.search_rounded, size: 19, color: QalbePalette.cyan),
                    const SizedBox(width: 9),
                    Expanded(
                      child: Text(
                        QalbeLocaleService.t('search_surah'),
                        maxLines: 1,
                        overflow: TextOverflow.ellipsis,
                        style: qalbeBnStyle(
                          fontSize: 12.5,
                          color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                      decoration: BoxDecoration(
                        color: QalbePalette.emerald.withValues(alpha: isDark ? 0.22 : 0.10),
                        borderRadius: BorderRadius.circular(8),
                      ),
                      child: Text(
                        QalbeLocaleService.t('offline_ready'),
                        style: qalbeBnStyle(
                          fontSize: 10.2,
                          fontWeight: FontWeight.w800,
                          color: QalbePalette.emerald,
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),

          // 2. Pillars / Muslim Day Prayer Times Hero Card
          _buildPrayerHeroCard(context, fullSchedule),
          const SizedBox(height: 14),
          const LiveRamadanCountdownBanner(),
          const SizedBox(height: 14),

          // 2b. Personal Ibadah Dashboard Strip + Last Reading Resume
          _buildPersonalDashboardCard(context, isDark, completedNamaz),

          const SizedBox(height: 16),

          // 2c. Dedicated Adhan & Smart Reminder Banner Card (Part 6)
          _buildDedicatedAdhanCard(context, isDark),

          const SizedBox(height: 12),

          // 2d. Quick Access Bar: All Features Hub + 3-Calendar + Islamic Days + Roza & Qurbani
          InkWell(
            borderRadius: BorderRadius.circular(18),
            onTap: () {
              QalbeNativeBridge.playSound('click');
              Navigator.push(context, MaterialPageRoute(builder: (_) => const AllFeaturesHubScreen()));
            },
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              decoration: BoxDecoration(
                gradient: isDark
                    ? const LinearGradient(colors: [Color(0xFF0C2A47), Color(0xFF0D3A58)])
                    : const LinearGradient(colors: [Color(0xFFE0F2FE), Color(0xFFECFEFF)]),
                borderRadius: BorderRadius.circular(18),
                border: Border.all(color: QalbePalette.royalBlue.withValues(alpha: 0.28)),
              ),
              child: Row(
                children: [
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      gradient: QalbePalette.primaryBtnGradient,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: const Icon(Icons.grid_view_rounded, color: Colors.white, size: 21),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          QalbeLocaleService.tr('সব ফিচার ও ইসলামিক সেবা (২৯+)', 'All Features & Tools Hub (29+)'),
                          style: qalbeBnStyle(
                            fontSize: 13.6,
                            fontWeight: FontWeight.w900,
                            color: isDark ? Colors.white : QalbePalette.deepSapphire,
                          ),
                        ),
                        Text(
                          QalbeLocaleService.tr('রোজার মাসআলা, কুরবানি, ৩-ক্যালেন্ডার, ইসলামিক দিন ও গল্প', 'Fasting, Qurbani, 3-Calendar, Islamic Days & Stories'),
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: qalbeBnStyle(
                            fontSize: 11.2,
                            fontWeight: FontWeight.w700,
                            color: isDark ? QalbePalette.brightCyan : QalbePalette.royalBlue,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const Icon(Icons.arrow_forward_ios_rounded, size: 14, color: QalbePalette.royalBlue),
                ],
              ),
            ),
          ),
          const SizedBox(height: 12),

          // 2e. Quick Access Banner: QS WORLD — Next-Gen Gaming Universe (7 Worlds & 5 Heroes)
          InkWell(
            borderRadius: BorderRadius.circular(18),
            onTap: () {
              QalbeNativeBridge.playSound('click');
              Navigator.push(context, MaterialPageRoute(builder: (_) => const QSWorldHubScreen()));
            },
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF0A2E4D), Color(0xFF1D4ED8), Color(0xFF059669)],
                ),
                borderRadius: BorderRadius.circular(18),
                boxShadow: [
                  BoxShadow(
                    color: QalbePalette.royalBlue.withValues(alpha: 0.24),
                    blurRadius: 12,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Row(
                children: [
                  Container(
                    width: 44,
                    height: 44,
                    padding: const EdgeInsets.all(3),
                    decoration: BoxDecoration(
                      color: Colors.white,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Image.asset('assets/images/characters/rayan.png', fit: BoxFit.contain),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          QalbeLocaleService.tr('QS ওয়ার্ল্ড · নেক্সট-জেন গেমিং (৭ ওয়ার্ল্ড)', 'QS WORLD · Gaming Universe (7 Worlds)'),
                          style: qalbeBnStyle(
                            fontSize: 13.6,
                            fontWeight: FontWeight.w900,
                            color: Colors.white,
                          ),
                        ),
                        Text(
                          QalbeLocaleService.tr('রায়ান, জায়েন, আইরা, মীরা ও সামিয়া · অ্যাডভেঞ্চার, রেসিং ও ওয়ার্ড গেম', 'Play Adventure, Racing, Puzzle, Cosmos & Word Together'),
                          maxLines: 2,
                          style: qalbeBnStyle(
                            fontSize: 11.2,
                            height: 1.25,
                            fontWeight: FontWeight.w700,
                            color: const Color(0xFFA5F3FC),
                          ),
                        ),
                      ],
                    ),
                  ),
                  const Icon(Icons.play_circle_fill_rounded, size: 28, color: Color(0xFF6EE7B7)),
                ],
              ),
            ),
          ),

          const SizedBox(height: 22),

          // 3. Complete Islamic Platform Feature Grid (Icon + Title + Short Description)
          QalbeSectionHeader(
            icon: Icons.grid_view_rounded,
            color: QalbePalette.royalBlue,
            title: QalbeLocaleService.t('features_title'),
            trailingLabel: QalbeLocaleService.t('ramadan_mode'),
            onTrailingTap: () {
              QalbeNativeBridge.playSound('click');
              Navigator.push(
                context,
                MaterialPageRoute(builder: (_) => const RamadanCalendarScreen()),
              );
            },
          ),
          const SizedBox(height: 10),
          _buildFeatureGrid(context),

          const SizedBox(height: 22),

          // 4. Daily Muslim Day Section: 5-Waqt Tracker + Purity Streak + Nightly Muhasaba
          QalbeSectionHeader(
            icon: Icons.auto_awesome_rounded,
            color: QalbePalette.emerald,
            title: QalbeLocaleService.t('muslim_day_title'),
            trailingLabel: '${toBnDigits(completedNamaz)}/${toBnDigits(5)}',
          ),
          const SizedBox(height: 10),
          _buildNamazTrackerCard(isDark, fullSchedule.fiveWaqts, completedNamaz),
          const SizedBox(height: 14),
          _buildSunnahChecklistCard(isDark),

          const SizedBox(height: 14),
          _buildPurityStreakCard(context, isDark),

          const SizedBox(height: 14),
          _buildNightlyMuhasabaCard(isDark),

          const SizedBox(height: 22),

          // 5. Quran of the Day (with Bookmark & Copy)
          _buildDailyAyatCard(context, isDark, dailyAyat),

          const SizedBox(height: 14),

          // 6. Hadith of the Day (with Bookmark & Copy)
          _buildDailyHadithCard(context, isDark, dailyHadith),

          const SizedBox(height: 14),

          // 7. Daily Dua of the Day (with Bookmark & Copy)
          _buildDailyDuaCard(context, isDark, dailyDua),
        ],
      ),
        );
      },
    );
  }

  Widget _buildPrayerHeroCard(BuildContext context, SunDaySchedule full) {
    return ClipRRect(
      borderRadius: BorderRadius.circular(24),
      child: Container(
        decoration: const BoxDecoration(gradient: QalbePalette.heroGradient),
        child: Stack(
          children: [
            const Positioned.fill(
              child: CustomPaint(
                painter: IslamicGeometricPainter(color: Color(0x18FFFFFF)),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(18, 16, 18, 16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    children: [
                      Expanded(
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                          decoration: BoxDecoration(
                            color: Colors.white.withValues(alpha: 0.16),
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: FittedBox(
                            fit: BoxFit.scaleDown,
                            alignment: Alignment.centerLeft,
                            child: Text(
                              '${QalbeLocaleService.tr('তাহাজ্জুদ', 'Tahajjud')} ${full.tahajjudStart.formatted12hAmPm} · ${QalbeLocaleService.t('sehri_end')} ${full.sehriEnd.formatted12hAmPm}',
                              maxLines: 1,
                              style: qalbeBnStyle(
                                color: Colors.white,
                                fontSize: 10.8,
                                fontWeight: FontWeight.w700,
                              ),
                            ),
                          ),
                        ),
                      ),
                      const SizedBox(width: 8),
                      InkWell(
                        onTap: () {
                          QalbeNativeBridge.playSound('click');
                          showNotificationCenterSheet(context);
                        },
                        borderRadius: BorderRadius.circular(99),
                        child: Container(
                          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                          decoration: BoxDecoration(
                            color: const Color(0xFF06B6D4).withValues(alpha: 0.25),
                            borderRadius: BorderRadius.circular(99),
                            border: Border.all(
                              color: const Color(0xFF06B6D4).withValues(alpha: 0.55),
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(
                                Icons.notifications_active_rounded,
                                size: 13,
                                color: Color(0xFFA5F3FC),
                              ),
                              const SizedBox(width: 4),
                              Text(
                                QalbeLocaleService.tr('অ্যালার্ট', 'Alerts'),
                                style: qalbeBnStyle(
                                  color: Colors.white,
                                  fontSize: 11,
                                  fontWeight: FontWeight.w800,
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 14),
                  ValueListenableBuilder<DateTime>(
                    valueListenable: _clockNotifier,
                    builder: (_, now, __) {
                      final next = computeNextPrayer(now);
                      final rem = next.remaining;
                      final hh = rem.inHours.toString().padLeft(2, '0');
                      final mm = (rem.inMinutes % 60).toString().padLeft(2, '0');
                      final ss = (rem.inSeconds % 60).toString().padLeft(2, '0');
                      return Row(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  QalbeLocaleService.t('next_prayer'),
                                  style: qalbeBnStyle(
                                    color: const Color(0xFFCCFBF1),
                                    fontSize: 11.5,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                                const SizedBox(height: 3),
                                Row(
                                  crossAxisAlignment: CrossAxisAlignment.baseline,
                                  textBaseline: TextBaseline.alphabetic,
                                  children: [
                                    Text(
                                      next.localizedName,
                                      style: qalbeBnStyle(
                                        color: Colors.white,
                                        fontSize: 26,
                                        fontWeight: FontWeight.w900,
                                      ),
                                    ),
                                    const SizedBox(width: 8),
                                    Flexible(
                                      child: FittedBox(
                                        fit: BoxFit.scaleDown,
                                        alignment: Alignment.centerLeft,
                                        child: Text(
                                          next.timeStr,
                                          maxLines: 1,
                                          style: qalbeBnStyle(
                                            color: const Color(0xFFA5F3FC),
                                            fontSize: 16,
                                            fontWeight: FontWeight.w800,
                                          ),
                                        ),
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                          ),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                            decoration: BoxDecoration(
                              color: Colors.black.withValues(alpha: 0.24),
                              borderRadius: BorderRadius.circular(14),
                              border: Border.all(color: Colors.white.withValues(alpha: 0.16)),
                            ),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.end,
                              children: [
                                Text(
                                  QalbeLocaleService.t('remaining'),
                                  style: qalbeBnStyle(
                                    color: const Color(0xFF99F6E4),
                                    fontSize: 10.5,
                                    fontWeight: FontWeight.w700,
                                  ),
                                ),
                                Text(
                                  '${toBnDigits(hh)}:${toBnDigits(mm)}:${toBnDigits(ss)}',
                                  style: qalbeBnStyle(
                                    color: Colors.white,
                                    fontSize: 16.5,
                                    fontWeight: FontWeight.w900,
                                    letterSpacing: 0.5,
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      );
                    },
                  ),
                  const SizedBox(height: 14),
                  ValueListenableBuilder<DateTime>(
                    valueListenable: _clockNotifier,
                    builder: (_, now, __) {
                      final nextName = computeNextPrayer(now).localizedName;
                      return Container(
                        padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 8),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.12),
                          borderRadius: BorderRadius.circular(16),
                        ),
                        child: Row(
                          children: full.fiveWaqts.map((w) {
                            final isNext = w.localizedName == nextName;
                            return Expanded(
                              child: Container(
                                padding: const EdgeInsets.symmetric(vertical: 5, horizontal: 2),
                                decoration: BoxDecoration(
                                  color: isNext
                                      ? Colors.white.withValues(alpha: 0.22)
                                      : Colors.transparent,
                                  borderRadius: BorderRadius.circular(11),
                                ),
                                child: Column(
                                  children: [
                                    Text(
                                      w.localizedName,
                                      style: qalbeBnStyle(
                                        color: isNext
                                            ? const Color(0xFFA5F3FC)
                                            : const Color(0xFFCCFBF1),
                                        fontSize: 11,
                                        fontWeight: isNext ? FontWeight.w800 : FontWeight.w600,
                                      ),
                                    ),
                                    const SizedBox(height: 2),
                                    FittedBox(
                                      fit: BoxFit.scaleDown,
                                      child: Text(
                                        w.formatted12hBn,
                                        style: qalbeBnStyle(
                                          color: Colors.white,
                                          fontSize: 12,
                                          fontWeight: FontWeight.w800,
                                        ),
                                      ),
                                    ),
                                    Text(
                                      QalbeLocaleService.isBengali ? '${w.periodBn} ${w.amPm}' : w.amPm,
                                      maxLines: 1,
                                      overflow: TextOverflow.ellipsis,
                                      style: qalbeBnStyle(
                                        color: const Color(0xFFBAE6FD),
                                        fontSize: 8.8,
                                        fontWeight: FontWeight.w700,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            );
                          }).toList(),
                        ),
                      );
                    },
                  ),
                ],
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildDedicatedAdhanCard(BuildContext context, bool isDark) {
    final activeVoice = AzanManagerService.titleForId(AzanManagerService.defaultAzanId);
    return InkWell(
      borderRadius: BorderRadius.circular(20),
      onTap: () {
        QalbeNativeBridge.playSound('click');
        Navigator.push(
          context,
          MaterialPageRoute(builder: (_) => const AzanLibraryScreen()),
        );
      },
      child: Container(
        padding: const EdgeInsets.all(15),
        decoration: BoxDecoration(
          gradient: isDark
              ? const LinearGradient(
                  colors: [Color(0xFF0C2E4E), Color(0xFF0A4A63), Color(0xFF154E5A)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                )
              : const LinearGradient(
                  colors: [Color(0xFF0284C7), Color(0xFF0891B2), Color(0xFF059669)],
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                ),
          borderRadius: BorderRadius.circular(20),
          boxShadow: const [
            BoxShadow(
              color: Color(0x260284C7),
              blurRadius: 14,
              offset: Offset(0, 6),
            ),
          ],
        ),
        child: Row(
          children: [
            Container(
              width: 48,
              height: 48,
              decoration: BoxDecoration(
                color: Colors.white.withValues(alpha: 0.18),
                borderRadius: BorderRadius.circular(15),
              ),
              child: const Icon(Icons.volume_up_rounded, color: Colors.white, size: 26),
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(
                    QalbeLocaleService.t('adhan_home_banner_title'),
                    style: const TextStyle(
                      color: Colors.white,
                      fontSize: 15,
                      fontWeight: FontWeight.w900,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 2),
                  Text(
                    activeVoice,
                    style: const TextStyle(
                      color: Color(0xFFE0F2FE),
                      fontSize: 12,
                      fontWeight: FontWeight.w600,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                  const SizedBox(height: 2),
                  Text(
                    QalbeLocaleService.t('adhan_home_banner_sub'),
                    style: const TextStyle(
                      color: Color(0xCCFFFFFF),
                      fontSize: 11,
                    ),
                    maxLines: 1,
                    overflow: TextOverflow.ellipsis,
                  ),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Column(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(11),
                  ),
                  child: const Icon(
                    Icons.arrow_forward_rounded,
                    size: 18,
                    color: QalbePalette.deepSapphire,
                  ),
                ),
                const SizedBox(height: 6),
                InkWell(
                  onTap: () {
                    QalbeNativeBridge.playSound('click');
                    Navigator.push(
                      context,
                      MaterialPageRoute(builder: (_) => const SmartReminderCenterScreen()),
                    );
                  },
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                    decoration: BoxDecoration(
                      color: Colors.white.withValues(alpha: 0.2),
                      borderRadius: BorderRadius.circular(9),
                    ),
                    child: const Icon(
                      Icons.alarm_rounded,
                      size: 15,
                      color: Colors.white,
                    ),
                  ),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildPersonalDashboardCard(BuildContext context, bool isDark, int completedNamaz) {
    final sunnahDone = _sunnah.values.where((v) => v).length;
    return ValueListenableBuilder<int>(
      valueListenable: QalbeReadingPrefs.notifier,
      builder: (_, __, ___) => ValueListenableBuilder<List<QalbeBookmark>>(
        valueListenable: QalbeBookmarkService.notifier,
        builder: (_, bms, ___) => Container(
          padding: const EdgeInsets.all(13),
          decoration: qalbeCardDecoration(isDark),
          child: Column(
            children: [
              Row(
                children: [
                  _miniStat(isDark, QalbeLocaleService.t('nav_prayer'), '${toBnDigits(completedNamaz)}/${toBnDigits(5)}', QalbePalette.emerald),
                  const SizedBox(width: 8),
                  _miniStat(isDark, QalbeLocaleService.tr('সুন্নাহ', 'Sunnah'), '${toBnDigits(sunnahDone)}/${toBnDigits(5)}', QalbePalette.violet),
                  const SizedBox(width: 8),
                  _miniStat(isDark, QalbeLocaleService.t('bookmarks'), toBnDigits(bms.length), QalbePalette.royalBlue),
                ],
              ),
              const SizedBox(height: 10),
              GestureDetector(
                onTap: () {
                  QalbeNativeBridge.playSound('click');
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => SurahReaderScreen(
                        initialSurahNumber: QalbeReadingPrefs.lastSurahNumber,
                      ),
                    ),
                  );
                },
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
                  decoration: BoxDecoration(
                    color: QalbePalette.royalBlue.withValues(alpha: isDark ? 0.16 : 0.07),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Row(
                    children: [
                      const Icon(Icons.menu_book_rounded, size: 17, color: QalbePalette.royalBlue),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          '${QalbeLocaleService.t('continue_reading')}: ${QalbeLocaleService.isBengali ? QalbeReadingPrefs.lastSurahNameBn : "${QalbeLocaleService.t('surah_label')} ${QalbeLocaleService.formatDigits(QalbeReadingPrefs.lastSurahNumber)}"} (${QalbeLocaleService.t('ayah_label')} ${toBnDigits(QalbeReadingPrefs.lastAyahNumber)})',
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: qalbeBnStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.w800,
                            color: isDark ? QalbePalette.brightCyan : QalbePalette.deepSapphire,
                          ),
                        ),
                      ),
                      const Icon(Icons.arrow_forward_ios_rounded, size: 12, color: QalbePalette.royalBlue),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _miniStat(bool isDark, String label, String val, Color color) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 8, horizontal: 6),
        decoration: BoxDecoration(
          color: color.withValues(alpha: isDark ? 0.14 : 0.07),
          borderRadius: BorderRadius.circular(11),
        ),
        child: Column(
          children: [
            Text(
              val,
              style: qalbeBnStyle(fontSize: 14.5, fontWeight: FontWeight.w900, color: color),
            ),
            Text(
              label,
              style: qalbeBnStyle(
                fontSize: 10.5,
                fontWeight: FontWeight.w700,
                color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildFeatureGrid(BuildContext context) {
    final tiles = [
      QalbeFeatureTile(
        icon: Icons.auto_stories_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.t('quran_114_title'),
        subtitle: QalbeLocaleService.t('quran_114_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const SurahReaderScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.headphones_rounded,
        color: QalbePalette.royalBlue,
        title: QalbeLocaleService.t('quran_audio_title'),
        subtitle: QalbeLocaleService.t('quran_audio_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const QuranAudioPlayerScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.school_rounded,
        color: const Color(0xFF0284C7),
        title: QalbeLocaleService.t('noorani_qaida_title'),
        subtitle: QalbeLocaleService.t('noorani_qaida_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const NooraniQaidaScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.health_and_safety_rounded,
        color: const Color(0xFF0F766E),
        title: QalbeLocaleService.t('ruqyah_title'),
        subtitle: QalbeLocaleService.t('ruqyah_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const RuqyahShariyyahScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.fingerprint_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.t('tasbih_title'),
        subtitle: QalbeLocaleService.t('tasbih_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const DigitalTasbihScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.mosque_rounded,
        color: QalbePalette.cyan,
        title: QalbeLocaleService.t('azan_library_title'),
        subtitle: QalbeLocaleService.t('azan_library_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const AzanLibraryScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.wb_twilight_rounded,
        color: QalbePalette.royalBlue,
        title: QalbeLocaleService.t('fajr_maghrib_tile_title'),
        subtitle: QalbeLocaleService.t('fajr_maghrib_tile_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const FajrMaghribDailyAmalScreen(initialTab: 0)));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.schedule_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.t('daily_sunnah_tile_title'),
        subtitle: QalbeLocaleService.t('daily_sunnah_tile_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const FajrMaghribDailyAmalScreen(initialTab: 1)));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.verified_user_rounded,
        color: QalbePalette.violet,
        title: QalbeLocaleService.t('shirk_bidah_tile_title'),
        subtitle: QalbeLocaleService.t('shirk_bidah_tile_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const ShirkBidahScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.public_rounded,
        color: QalbePalette.royalBlue,
        title: QalbeLocaleService.t('world_prayer_title'),
        subtitle: QalbeLocaleService.t('world_prayer_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const WorldPrayerSettingsScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.explore_rounded,
        color: QalbePalette.royalBlue,
        title: QalbeLocaleService.t('qibla_compass'),
        subtitle: QalbeLocaleService.t('qibla_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const QiblaCompassScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.nights_stay_rounded,
        color: QalbePalette.violet,
        title: QalbeLocaleService.t('ramadan_mode'),
        subtitle: QalbeLocaleService.t('ramadan_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const RamadanCalendarScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.balance_rounded,
        color: const Color(0xFF0E7490),
        title: QalbeLocaleService.t('madhhab_title'),
        subtitle: QalbeLocaleService.t('madhhab_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const MadhhabGuideScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.quiz_rounded,
        color: QalbePalette.royalBlue,
        title: QalbeLocaleService.t('islamic_quiz'),
        subtitle: QalbeLocaleService.t('quiz_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const IslamicQuizScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.sports_esports_rounded,
        color: QalbePalette.violet,
        title: QalbeLocaleService.tr('QS ওয়ার্ল্ড গেমিং', 'QS WORLD Gaming'),
        subtitle: QalbeLocaleService.tr('৭ ওয়ার্ল্ড, ৫ চরিত্র ও ওয়ার্ড গেম', '7 Worlds, 5 Heroes & Word Game'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const QSWorldHubScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.wb_sunny_rounded,
        color: QalbePalette.cyan,
        title: QalbeLocaleService.t('muslim_day_title'),
        subtitle: QalbeLocaleService.t('muslim_day_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const MuslimDayScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.volunteer_activism_rounded,
        color: QalbePalette.violet,
        title: QalbeLocaleService.t('munajat_title'),
        subtitle: QalbeLocaleService.t('munajat_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const MunajatDuasScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.mosque_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.t('namaz_guide_title'),
        subtitle: QalbeLocaleService.t('namaz_guide_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const NamazGuideScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.auto_awesome_rounded,
        color: QalbePalette.deepSapphire,
        title: QalbeLocaleService.t('janazah_title'),
        subtitle: QalbeLocaleService.t('janazah_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const JanazahGuideScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.calculate_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.t('zakat_title'),
        subtitle: QalbeLocaleService.t('zakat_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const ZakatCalculatorScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.history_edu_rounded,
        color: QalbePalette.violet,
        title: QalbeLocaleService.t('stories_title'),
        subtitle: QalbeLocaleService.tr('৭০+ নবী, সাহাবা ও মুজিযার গল্প', '70+ Prophets, Sahaba & Miracle Stories'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const IslamicStoriesScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.nights_stay_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.tr('রোজার মাসআলা', 'Fasting Rules'),
        subtitle: QalbeLocaleService.tr('ভাঙে কি?, নিয়ত, দোয়া ও ফজিলত', 'What breaks fast, Niyyah & Virtues'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const RozaMasalaScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.card_giftcard_rounded,
        color: QalbePalette.royalBlue,
        title: QalbeLocaleService.tr('কুরবানি ও ফিতরা', 'Qurbani & Fitrah'),
        subtitle: QalbeLocaleService.tr('নিয়ম, পশু, ফিতরা ও শরীক হিসাব', 'Rules, Animals & Share Calculator'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const QurbaniFitrahScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.calendar_month_rounded,
        color: QalbePalette.cyan,
        title: QalbeLocaleService.tr('৩-ক্যালেন্ডার', '3-in-1 Calendar'),
        subtitle: QalbeLocaleService.tr('ইংরেজি, হিজরি ও বাংলা তারিখ', 'Gregorian, Hijri & Bangla'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const ThreeInOneCalendarScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.event_available_rounded,
        color: QalbePalette.violet,
        title: QalbeLocaleService.tr('ইসলামিক দিন', 'Islamic Days'),
        subtitle: QalbeLocaleService.tr('গুরুত্বপূর্ণ দিন ও দিন বাকি কাউন্টডাউন', 'Upcoming occasions & countdown'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const IslamicDaysScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.flight_takeoff_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.tr('হজ ও উমরাহ গাইড', 'Hajj & Umrah'),
        subtitle: QalbeLocaleService.tr('ধাপে ধাপে ইহরাম, তাওয়াফ ও সাঈ', 'Step-by-step Ihram to Tawaf'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const HajjUmrahGuideScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.science_rounded,
        color: QalbePalette.cyan,
        title: QalbeLocaleService.t('science_title'),
        subtitle: QalbeLocaleService.t('science_sub'),
        onTap: () => widget.onJumpTab(1),
      ),
      QalbeFeatureTile(
        icon: Icons.bookmark_rounded,
        color: const Color(0xFFE11D48),
        title: QalbeLocaleService.t('bookmarks'),
        subtitle: QalbeLocaleService.t('bookmarks_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const BookmarksScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.school_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.t('family_sunnah_title'),
        subtitle: QalbeLocaleService.t('family_sunnah_sub'),
        onTap: () => widget.onJumpTab(3),
      ),
      QalbeFeatureTile(
        icon: Icons.psychology_alt_rounded,
        color: QalbePalette.emerald,
        title: QalbeLocaleService.tr('যৌবন ও প্রশ্নোত্তর', 'Youth Q&A'),
        subtitle: QalbeLocaleService.tr('চরিত্র, ফিকহ, আলোচনা ও দোয়া', 'Chastity, Fiqh, Talks & Duas'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(context, MaterialPageRoute(builder: (_) => const YouthGuidanceScreen()));
        },
      ),
      QalbeFeatureTile(
        icon: Icons.shield_rounded,
        color: QalbePalette.violet,
        title: QalbeLocaleService.t('taqwa_shield_title'),
        subtitle: QalbeLocaleService.t('taqwa_shield_sub'),
        onTap: () {
          QalbeNativeBridge.playSound('click');
          Navigator.push(
            context,
            MaterialPageRoute(
              builder: (_) => TaqwaShieldScreen(
                totalVictories: _victories,
                onVictory: _recordVictory,
              ),
            ),
          );
        },
      ),
      QalbeFeatureTile(
        icon: Icons.lock_rounded,
        color: QalbePalette.royalBlue,
        title: QalbeLocaleService.t('diary_title'),
        subtitle: QalbeLocaleService.t('diary_sub'),
        onTap: () => widget.onJumpTab(4),
      ),
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: tiles.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 14,
        crossAxisSpacing: 14,
        mainAxisExtent: 164,
      ),
      itemBuilder: (_, i) => tiles[i],
    );
  }

  Widget _buildSunnahChecklistCard(bool isDark) {
    final items = [
      ('zikr', QalbeLocaleService.tr('সকাল-সন্ধ্যার মাসনূন যিকির', 'Morning & Evening Adhkar')),
      ('surah', QalbeLocaleService.tr(QalbeLocaleService.tr('আয়াতুল কুরসী / সূরা পাঠ', 'Ayatul Kursi / Daily Surah'), 'Ayatul Kursi / Daily Surah')),
      ('durood', QalbeLocaleService.tr(QalbeLocaleService.tr('দরুদ শরীফ ও ইস্তিগফার', 'Salawat & Istighfar'), 'Durood & Istighfar')),
      ('parents', QalbeLocaleService.tr(QalbeLocaleService.tr('মাতা-পিতার খোঁজ ও দোয়া', 'Dua & Kindness for Parents'), 'Dua & Care for Parents')),
      ('sadaqah', QalbeLocaleService.tr(QalbeLocaleService.tr('গোপন সদকা বা ভালো কাজ', 'Secret Charity or Good Deed'), 'Secret Charity / Good Deed')),
    ];
    final done = _sunnah.values.where((v) => v).length;
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: qalbeCardDecoration(isDark),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.checklist_rounded, color: QalbePalette.violet, size: 20),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  QalbeLocaleService.tr('আজকের সুন্নাহ আমল', 'Daily Sunnah Checklist'),
                  style: qalbeBnStyle(fontSize: 14.5, fontWeight: FontWeight.w900),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 9, vertical: 3),
                decoration: BoxDecoration(
                  color: QalbePalette.violet.withValues(alpha: isDark ? 0.24 : 0.12),
                  borderRadius: BorderRadius.circular(99),
                ),
                child: Text(
                  '${toBnDigits(done)}/${toBnDigits(5)}',
                  style: qalbeBnStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    color: isDark ? QalbePalette.brightViolet : QalbePalette.violet,
                  ),
                ),
              ),
            ],
          ),
          const SizedBox(height: 10),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: items.map((it) {
              final checked = _sunnah[it.$1] ?? false;
              return InkWell(
                onTap: () => _toggleSunnah(it.$1),
                borderRadius: BorderRadius.circular(12),
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 7),
                  decoration: BoxDecoration(
                    color: checked
                        ? QalbePalette.emerald.withValues(alpha: isDark ? 0.25 : 0.12)
                        : (isDark ? const Color(0xFF0A1926) : const Color(0xFFF5F9FC)),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(
                      color: checked
                          ? QalbePalette.emerald
                          : (isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder),
                    ),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      Icon(
                        checked ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded,
                        size: 16,
                        color: checked ? QalbePalette.emerald : (isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted),
                      ),
                      const SizedBox(width: 6),
                      Text(
                        it.$2,
                        style: qalbeBnStyle(
                          fontSize: 12,
                          fontWeight: checked ? FontWeight.w800 : FontWeight.w600,
                          color: checked
                              ? (isDark ? const Color(0xFF6EE7B7) : QalbePalette.deepEmerald)
                              : null,
                        ),
                      ),
                    ],
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildNamazTrackerCard(bool isDark, List<PrayerWaqt> schedule, int completed) {
    final progress = completed / 5.0;
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: qalbeCardDecoration(isDark),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(99),
            child: LinearProgressIndicator(
              value: progress,
              minHeight: 7,
              backgroundColor: isDark ? const Color(0xFF1A3342) : const Color(0xFFE2EFF6),
              valueColor: const AlwaysStoppedAnimation<Color>(QalbePalette.emerald),
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: schedule.map((w) {
              final done = _namaz[w.key] ?? false;
              return Expanded(
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 3),
                  child: InkWell(
                    onTap: () => _toggleNamaz(w.key),
                    borderRadius: BorderRadius.circular(14),
                    child: AnimatedContainer(
                      duration: const Duration(milliseconds: 180),
                      padding: const EdgeInsets.symmetric(vertical: 10, horizontal: 4),
                      decoration: BoxDecoration(
                        gradient: done ? QalbePalette.emeraldGradient : null,
                        color: done
                            ? null
                            : (isDark ? const Color(0xFF142A3D) : const Color(0xFFF3F8FC)),
                        borderRadius: BorderRadius.circular(14),
                        border: Border.all(
                          color: done
                              ? Colors.transparent
                              : (isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder),
                        ),
                      ),
                      child: Column(
                        children: [
                          Icon(
                            done ? Icons.check_circle_rounded : Icons.radio_button_unchecked_rounded,
                            size: 20,
                            color: done
                                ? Colors.white
                                : (isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            w.localizedName,
                            style: qalbeBnStyle(
                              fontSize: 11.5,
                              fontWeight: FontWeight.w800,
                              color: done
                                  ? Colors.white
                                  : (isDark ? QalbePalette.darkInk : QalbePalette.lightInk),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildPurityStreakCard(BuildContext context, bool isDark) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: qalbeCardDecoration(isDark),
      child: ValueListenableBuilder<DateTime>(
        valueListenable: _clockNotifier,
        builder: (_, now, __) {
          final elapsedSec =
              ((now.millisecondsSinceEpoch - _streakStartMs) ~/ 1000).clamp(0, 999999999);
          final days = elapsedSec ~/ 86400;
          final hours = (elapsedSec % 86400) ~/ 3600;
          final mins = (elapsedSec % 3600) ~/ 60;
          final secs = elapsedSec % 60;
          final badge = days >= 30
              ? QalbeLocaleService.tr('১ মাসের বিজয়ী', '30-Day Champion')
              : days >= 23
                  ? QalbeLocaleService.tr('২৩ দিনের দৃঢ় পথিক', '23-Day Steadfast')
                  : days >= 7
                      ? QalbeLocaleService.tr('১ সপ্তাহের যোদ্ধা', '7-Day Warrior')
                      : days >= 1
                          ? QalbeLocaleService.tr('প্রথম বিজয়ের পথে', 'First Victory')
                          : QalbeLocaleService.tr('নতুন পবিত্র সূচনা', 'Fresh Pure Beginning');

          return Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Container(
                    width: 34,
                    height: 34,
                    decoration: BoxDecoration(
                      color: QalbePalette.violet.withValues(alpha: isDark ? 0.24 : 0.12),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: const Icon(Icons.shield_rounded, color: QalbePalette.violet, size: 19),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(QalbeLocaleService.t('purity_streak_title'), style: qalbeBnStyle(fontSize: 15, fontWeight: FontWeight.w800)),
                        Text(
                          QalbeLocaleService.tr('$badge · সর্বোচ্চ ${toBnDigits(_bestDays)} দিন · বিজয় ${toBnDigits(_victories)} বার', '$badge · Best ${toBnDigits(_bestDays)}d · ${toBnDigits(_victories)} wins'),
                          style: qalbeBnStyle(
                            fontSize: 11.5,
                            color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                          ),
                        ),
                      ],
                    ),
                  ),
                  IconButton(
                    tooltip: QalbeLocaleService.t('reset'),
                    onPressed: () => _confirmReset(context),
                    icon: const Icon(Icons.refresh_rounded, size: 20),
                  ),
                ],
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  _timeUnit(isDark, toBnDigits(days), QalbeLocaleService.tr('দিন', 'Days')),
                  const SizedBox(width: 8),
                  _timeUnit(isDark, toBnDigits(hours.toString().padLeft(2, '0')), QalbeLocaleService.tr('ঘণ্টা', 'Hrs')),
                  const SizedBox(width: 8),
                  _timeUnit(isDark, toBnDigits(mins.toString().padLeft(2, '0')), QalbeLocaleService.tr('মিনিট', 'Min')),
                  const SizedBox(width: 8),
                  _timeUnit(isDark, toBnDigits(secs.toString().padLeft(2, '0')), QalbeLocaleService.tr('সেকেন্ড', 'Sec')),
                ],
              ),
              const SizedBox(height: 16),
              QalbePrimaryButton(
                label: QalbeLocaleService.tr('জরুরি তাকওয়া শিল্ড (গুনাহ থেকে বাঁচুন)', 'Emergency Taqwa Shield'),
                icon: Icons.emergency_rounded,
                gradient: QalbePalette.violetBtnGradient,
                onTap: () {
                  QalbeNativeBridge.vibrate('taqwa_shield');
                  Navigator.push(
                    context,
                    MaterialPageRoute(
                      builder: (_) => TaqwaShieldScreen(
                        totalVictories: _victories,
                        onVictory: _recordVictory,
                      ),
                    ),
                  );
                },
              ),
            ],
          );
        },
      ),
    );
  }

  Widget _timeUnit(bool isDark, String val, String label) {
    return Expanded(
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 10),
        decoration: BoxDecoration(
          color: isDark ? const Color(0xFF142A3D) : const Color(0xFFF3F8FC),
          borderRadius: BorderRadius.circular(14),
        ),
        child: Column(
          children: [
            Text(
              val,
              style: qalbeBnStyle(
                fontSize: 19,
                fontWeight: FontWeight.w900,
                color: isDark ? QalbePalette.brightCyan : QalbePalette.sapphire,
              ),
            ),
            Text(
              label,
              style: qalbeBnStyle(
                fontSize: 11,
                fontWeight: FontWeight.w700,
                color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildNightlyMuhasabaCard(bool isDark) {
    return Container(
      padding: const EdgeInsets.all(16),
      decoration: qalbeCardDecoration(isDark),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(Icons.bedtime_rounded, color: QalbePalette.cyan, size: 20),
              const SizedBox(width: 8),
              Text(QalbeLocaleService.t('nightly_muhasaba_title'), style: qalbeBnStyle(fontSize: 15, fontWeight: FontWeight.w800)),
            ],
          ),
          const SizedBox(height: 6),
          Text(
            QalbeLocaleService.t('nightly_muhasaba_q'),
            style: qalbeBnStyle(
              fontSize: 13,
              color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
            ),
          ),
          const SizedBox(height: 16),
          Row(
            children: [
              Expanded(
                child: QalbeSecondaryButton(
                  label: QalbeLocaleService.t('nightly_muhasaba_yes'),
                  icon: Icons.verified_rounded,
                  color: QalbePalette.emerald,
                  onTap: () => _setNightly('won'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: QalbeSecondaryButton(
                  label: QalbeLocaleService.t('nightly_muhasaba_tawbah'),
                  icon: Icons.favorite_border_rounded,
                  color: _nightlyStatus == 'tawbah' ? QalbePalette.royalBlue : QalbePalette.royalBlue,
                  onTap: () => _setNightly('tawbah'),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildDailyAyatCard(BuildContext context, bool isDark, QuranAyat ayat) {
    final bmId = 'quran_${ayat.id}';
    return ValueListenableBuilder<List<QalbeBookmark>>(
      valueListenable: QalbeBookmarkService.notifier,
      builder: (_, __, ___) {
        final saved = QalbeBookmarkService.isBookmarked(bmId);
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: qalbeCardDecoration(isDark),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  const Icon(Icons.menu_book_rounded, color: QalbePalette.royalBlue, size: 19),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      '${QalbeLocaleService.t('quran_of_day')} · ${ayat.surah}',
                      style: qalbeBnStyle(fontSize: 14, fontWeight: FontWeight.w800),
                    ),
                  ),
                  IconButton(
                    tooltip: QalbeLocaleService.t('bookmarks'),
                    onPressed: () {
                      QalbeNativeBridge.playSound('click');
                      QalbeBookmarkService.toggle(
                        QalbeBookmark(
                          id: bmId,
                          type: 'quran',
                          title: ayat.surah,
                          subtitle: ayat.lessonBn,
                          arabic: ayat.arabic,
                          body: ayat.meaningBn,
                          savedAtMs: DateTime.now().millisecondsSinceEpoch,
                        ),
                      );
                    },
                    icon: Icon(
                      saved ? Icons.bookmark_rounded : Icons.bookmark_border_rounded,
                      size: 20,
                      color: saved ? QalbePalette.royalBlue : null,
                    ),
                  ),
                  IconButton(
                    tooltip: QalbeLocaleService.tr('কপি করুন', 'Copy'),
                    onPressed: () {
                      QalbeNativeBridge.playSound('click');
                      Clipboard.setData(
                        ClipboardData(text: '${ayat.arabic}\n${ayat.meaningBn}\n— ${ayat.surah}'),
                      );
                      ScaffoldMessenger.of(context).showSnackBar(
                        SnackBar(content: Text(QalbeLocaleService.tr('আয়াত কপি হয়েছে', 'Verse copied'), style: qalbeBnStyle())),
                      );
                    },
                    icon: const Icon(Icons.copy_rounded, size: 18),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                ayat.arabic,
                textAlign: TextAlign.right,
                textDirection: TextDirection.rtl,
                style: qalbeArabicStyle(
                  fontSize: 22,
                  color: isDark ? const Color(0xFFE0F2FE) : QalbePalette.deepSapphire,
                ),
              ),
              const SizedBox(height: 8),
              Text(ayat.meaningBn, style: qalbeBnStyle(fontSize: 13.5, height: 1.55, fontWeight: FontWeight.w600)),
              if (ayat.lessonBn.isNotEmpty) ...[
                const SizedBox(height: 8),
                Container(
                  padding: const EdgeInsets.all(10),
                  decoration: BoxDecoration(
                    color: QalbePalette.cyan.withValues(alpha: isDark ? 0.16 : 0.08),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Text(
                    '${QalbeLocaleService.tr('শিক্ষা', 'Lesson')}: ${ayat.lessonBn}',
                    style: qalbeBnStyle(
                      fontSize: 12.5,
                      height: 1.45,
                      color: isDark ? const Color(0xFFA5F3FC) : QalbePalette.sapphire,
                    ),
                  ),
                ),
              ],
            ],
          ),
        );
      },
    );
  }

  Widget _buildDailyHadithCard(BuildContext context, bool isDark, SahihHadith hadith) {
    final bmId = 'hadith_${hadith.id}';
    return ValueListenableBuilder<List<QalbeBookmark>>(
      valueListenable: QalbeBookmarkService.notifier,
      builder: (_, __, ___) {
        final saved = QalbeBookmarkService.isBookmarked(bmId);
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: qalbeCardDecoration(isDark),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  const Icon(Icons.auto_stories_rounded, color: QalbePalette.emerald, size: 19),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      '${QalbeLocaleService.t('hadith_of_day')} · ${hadith.titleBn}',
                      style: qalbeBnStyle(fontSize: 14, fontWeight: FontWeight.w800),
                    ),
                  ),
                  IconButton(
                    tooltip: QalbeLocaleService.t('bookmarks'),
                    onPressed: () {
                      QalbeNativeBridge.playSound('click');
                      QalbeBookmarkService.toggle(
                        QalbeBookmark(
                          id: bmId,
                          type: 'hadith',
                          title: hadith.titleBn,
                          subtitle: '${QalbeLocaleService.tr('সূত্র', 'Source')}: ${hadith.source}',
                          arabic: hadith.arabic,
                          body: hadith.textBn,
                          savedAtMs: DateTime.now().millisecondsSinceEpoch,
                        ),
                      );
                    },
                    icon: Icon(
                      saved ? Icons.bookmark_rounded : Icons.bookmark_border_rounded,
                      size: 20,
                      color: saved ? QalbePalette.emerald : null,
                    ),
                  ),
                ],
              ),
              if (hadith.arabic.isNotEmpty) ...[
                const SizedBox(height: 8),
                Text(
                  hadith.arabic,
                  textAlign: TextAlign.right,
                  textDirection: TextDirection.rtl,
                  style: qalbeArabicStyle(fontSize: 18),
                ),
              ],
              const SizedBox(height: 8),
              Text(hadith.textBn, style: qalbeBnStyle(fontSize: 13.5, height: 1.55)),
              const SizedBox(height: 6),
              Text(
                '${QalbeLocaleService.tr('সূত্র', 'Source')}: ${hadith.source}',
                style: qalbeBnStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w700,
                  color: QalbePalette.emerald,
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildDailyDuaCard(BuildContext context, bool isDark, EssentialDua dua) {
    final bmId = 'dua_${dua.id}';
    return ValueListenableBuilder<List<QalbeBookmark>>(
      valueListenable: QalbeBookmarkService.notifier,
      builder: (_, __, ___) {
        final saved = QalbeBookmarkService.isBookmarked(bmId);
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: qalbeCardDecoration(isDark),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  const Icon(Icons.volunteer_activism_rounded, color: QalbePalette.violet, size: 19),
                  const SizedBox(width: 8),
                  Expanded(
                    child: Text(
                      '${QalbeLocaleService.t('dua_of_day')} · ${dua.titleBn}',
                      style: qalbeBnStyle(fontSize: 14, fontWeight: FontWeight.w800),
                    ),
                  ),
                  IconButton(
                    tooltip: QalbeLocaleService.t('bookmarks'),
                    onPressed: () {
                      QalbeNativeBridge.playSound('click');
                      QalbeBookmarkService.toggle(
                        QalbeBookmark(
                          id: bmId,
                          type: 'dua',
                          title: dua.titleBn,
                          subtitle: '${QalbeLocaleService.tr('সূত্র', 'Source')}: ${dua.source}',
                          arabic: dua.arabic,
                          body: dua.meaningBn,
                          savedAtMs: DateTime.now().millisecondsSinceEpoch,
                        ),
                      );
                    },
                    icon: Icon(
                      saved ? Icons.bookmark_rounded : Icons.bookmark_border_rounded,
                      size: 20,
                      color: saved ? QalbePalette.violet : null,
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                dua.arabic,
                textAlign: TextAlign.right,
                textDirection: TextDirection.rtl,
                style: qalbeArabicStyle(fontSize: 20),
              ),
              const SizedBox(height: 6),
              Text(
                dua.pronunciation,
                style: qalbeBnStyle(
                  fontSize: 12.5,
                  fontWeight: FontWeight.w700,
                  color: QalbePalette.cyan,
                ),
              ),
              const SizedBox(height: 6),
              Text(dua.meaningBn, style: qalbeBnStyle(fontSize: 13.5, height: 1.5)),
              const SizedBox(height: 4),
              Text(
                '${QalbeLocaleService.tr('সূত্র', 'Source')}: ${dua.source}',
                style: qalbeBnStyle(
                  fontSize: 11.5,
                  fontWeight: FontWeight.w700,
                  color: isDark ? QalbePalette.brightViolet : QalbePalette.violet,
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  void _confirmReset(BuildContext context) {
    QalbeNativeBridge.playSound('click');
    showDialog(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(QalbeLocaleService.tr('নতুন করে শুরু করবেন?', 'Start Fresh?'), style: qalbeBnStyle(fontWeight: FontWeight.w800)),
        content: Text(
          QalbeLocaleService.tr('হতাশ হবেন না! আল্লাহর রহমত অসীম। খাঁটি তওবা করে আবার নতুন করে পবিত্রতার যাত্রা শুরু করুন।', 'Never lose hope in the mercy of Allah. Renew your sincere Tawbah and begin fresh.'),
          style: qalbeBnStyle(fontSize: 13.5, height: 1.5),
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(ctx), child: Text(QalbeLocaleService.t('cancel'), style: qalbeBnStyle())),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(ctx);
              _resetStreak();
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: QalbePalette.emerald,
              foregroundColor: Colors.white,
            ),
            child: Text(QalbeLocaleService.t('reset'), style: qalbeBnStyle(fontWeight: FontWeight.w700)),
          ),
        ],
      ),
    );
  }
}
