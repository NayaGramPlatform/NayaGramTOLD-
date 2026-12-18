import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import '../data/asmaul_husna.dart';
import '../data/akhirat_khutbah_data.dart';
import '../data/offline_library.dart';
import '../data/surah_library.dart';
import '../services/quran_114_service.dart';
import '../services/hadith_library_loader.dart';
import 'quran_audio_player_screen.dart';

import '../services/bookmark_service.dart';
import '../services/locale_service.dart';
import '../services/native_bridge.dart';
import '../services/tajweed_engine.dart';
import '../theme/qalbe_theme.dart';
import '../widgets/qalbe_components.dart';
import 'janazah_guide_screen.dart';
import 'surah_reader_screen.dart';
import 'shirk_bidah_screen.dart';
import 'islamic_stories_screen.dart';

class LibraryScreen extends StatefulWidget {
  const LibraryScreen({super.key});

  @override
  State<LibraryScreen> createState() => _LibraryScreenState();
}

class _LibraryScreenState extends State<LibraryScreen> {
  int _tab = 0; // 0=114 & 18 Surahs, 1=Articles & Science/Tech, 2=Hadith, 3=99 Names, 4=Akhirah
  int _quranSubMode = 0; // 0=All 114 Surahs (first!), 1=18 Salah Surahs
  int _articleSubMode = 0; // 0=Science, Logic & Tech (12), 1=Curated Tafsir Ayats (41)
  String _hadithCategory = 'all';
  String _search = '';
  String _expandedKhutbahId = 'akh_01_death';
  double _arabicSize = 23;
  List<QuranSurahEntry> _all114 = const [];
  bool _loading114 = true;
  final TextEditingController _searchCtrl = TextEditingController();

  @override
  void initState() {
    super.initState();
    _load114();
    HadithLibraryLoader.ensureLoaded();
  }

  Future<void> _load114() async {
    try {
      final list = await Quran114Service.loadAll();
      if (!mounted) return;
      setState(() {
        _all114 = list;
        _loading114 = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() => _loading114 = false);
    }
  }

  @override
  void dispose() {
    _searchCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final content = _buildContent(context);
    if (Scaffold.maybeOf(context) != null) return content;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    return Scaffold(
      backgroundColor: isDark ? QalbePalette.darkBg : QalbePalette.lightBg,
      appBar: AppBar(
        title: Text(QalbeLocaleService.t('nav_quran'), style: qalbeBnStyle(fontWeight: FontWeight.w800)),
      ),
      body: SafeArea(top: false, child: content),
    );
  }

  Widget _buildContent(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final q = _search.trim().toLowerCase();

    return Column(
      children: [
        // Top Smart Search + Arabic Font Size Controls
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 6),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _searchCtrl,
                  onChanged: (v) => setState(() => _search = v),
                  style: qalbeBnStyle(fontSize: 13.5),
                  decoration: InputDecoration(
                    isDense: true,
                    hintText: QalbeLocaleService.tr('সূরা, আয়াত, হাদিস, ৯৯ নাম বা বিজ্ঞান খুঁজুন...', 'Search Surah, Ayat, Hadith, 99 Names or Science...'),
                    hintStyle: qalbeBnStyle(
                      fontSize: 12.5,
                      color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                    ),
                    prefixIcon: const Icon(Icons.search_rounded, size: 20, color: QalbePalette.cyan),
                    suffixIcon: _search.isNotEmpty
                        ? IconButton(
                            icon: const Icon(Icons.close_rounded, size: 18),
                            onPressed: () {
                              _searchCtrl.clear();
                              setState(() => _search = '');
                            },
                          )
                        : null,
                    filled: true,
                    fillColor: isDark ? QalbePalette.darkCard : Colors.white,
                    border: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(16),
                      borderSide: BorderSide(
                        color: isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder,
                      ),
                    ),
                    enabledBorder: OutlineInputBorder(
                      borderRadius: BorderRadius.circular(16),
                      borderSide: BorderSide(
                        color: isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder,
                      ),
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 8),
              Container(
                decoration: BoxDecoration(
                  color: isDark ? QalbePalette.darkCard : Colors.white,
                  borderRadius: BorderRadius.circular(14),
                  border: Border.all(
                    color: isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder,
                  ),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    IconButton(
                      visualDensity: VisualDensity.compact,
                      tooltip: QalbeLocaleService.tr('আরবি ছোট করুন', 'Decrease Arabic size'),
                      onPressed: () {
                        QalbeNativeBridge.playSound('click');
                        setState(() => _arabicSize = (_arabicSize - 2).clamp(18, 32));
                      },
                      icon: const Icon(Icons.text_decrease_rounded, size: 18),
                    ),
                    IconButton(
                      visualDensity: VisualDensity.compact,
                      tooltip: QalbeLocaleService.tr('আরবি বড় করুন', 'Increase Arabic size'),
                      onPressed: () {
                        QalbeNativeBridge.playSound('click');
                        setState(() => _arabicSize = (_arabicSize + 2).clamp(18, 32));
                      },
                      icon: const Icon(Icons.text_increase_rounded, size: 18),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),

        // Horizontal Category Tabs (114 Surahs FIRST, then Articles & Science/Logic, Hadith, 99 Names, Hereafter)
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
          child: Row(
            children: [
              _tabBtn(isDark, 0, QalbeLocaleService.tr('১১৪ সূরা', '114 Surahs'), Icons.menu_book_rounded),
              _tabBtn(isDark, 1, QalbeLocaleService.tr('আর্টিকেল ও বিজ্ঞান', 'Articles & Science'), Icons.science_rounded),
              ValueListenableBuilder<List<SahihHadith>>(
                valueListenable: HadithLibraryLoader.hadithsNotifier,
                builder: (_, hadiths, __) => _tabBtn(
                  isDark,
                  2,
                  '${QalbeLocaleService.tr('সহীহ হাদিস', 'Sahih Hadith')} (${toBnDigits(hadiths.length)})',
                  Icons.auto_stories_rounded,
                ),
              ),
              _tabBtn(isDark, 3, QalbeLocaleService.tr('৯৯ নাম', '99 Names'), Icons.auto_awesome_rounded),
              _tabBtn(isDark, 4, QalbeLocaleService.tr('আখিরাত ও জানাজা', 'Hereafter & Janazah'), Icons.hourglass_bottom_rounded),
              const SizedBox(width: 8),
              GestureDetector(
                onTap: () {
                  QalbeNativeBridge.playSound('click');
                  Navigator.push(context, MaterialPageRoute(builder: (_) => const IslamicStoriesScreen()));
                },
                child: Container(
                  padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 9),
                  decoration: BoxDecoration(
                    color: QalbePalette.violet.withValues(alpha: isDark ? 0.22 : 0.10),
                    borderRadius: BorderRadius.circular(14),
                    border: Border.all(color: QalbePalette.violet.withValues(alpha: 0.35)),
                  ),
                  child: Row(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      const Icon(Icons.history_edu_rounded, size: 16, color: QalbePalette.violet),
                      const SizedBox(width: 6),
                      Text(
                        QalbeLocaleService.tr('ইসলামিক গল্প (৭০+)', 'Islamic Stories (70+)'),
                        style: qalbeBnStyle(
                          fontSize: 12.2,
                          fontWeight: FontWeight.w800,
                          color: isDark ? Colors.white : QalbePalette.violet,
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ),
        Expanded(
          child: ValueListenableBuilder<List<QalbeBookmark>>(
            valueListenable: QalbeBookmarkService.notifier,
            builder: (_, __, ___) {
              if (_tab == 0) return _buildSurahsDirectory(isDark, q);
              if (_tab == 1) return _buildArticlesAndScience(isDark, q);
              if (_tab == 2) return _buildHadithList(isDark, q);
              if (_tab == 3) return _buildNamesList(isDark, q);
              return _buildGraveList(isDark, q);
            },
          ),
        ),
      ],
    );
  }

  Widget _buildSurahsDirectory(bool isDark, String q) {
    final isBn = QalbeLocaleService.isBengali;
    final filtered114 = _all114.where((s) {
      if (q.isEmpty) return true;
      return s.nameBn.toLowerCase().contains(q) ||
          s.nameEn.toLowerCase().contains(q) ||
          s.meaningEn.toLowerCase().contains(q) ||
          s.nameAr.contains(_search.trim()) ||
          s.number.toString() == q;
    }).toList();

    final filtered18 = kCompleteSurahs.where((s) {
      if (q.isEmpty) return true;
      return s.nameBn.toLowerCase().contains(q) ||
          s.nameEn.toLowerCase().contains(q) ||
          s.nameAr.contains(_search.trim()) ||
          s.number.toString() == q;
    }).toList();

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 10),
          child: Row(
            children: [
              Expanded(
                child: _subModePill(
                  isDark: isDark,
                  active: _quranSubMode == 0,
                  label: QalbeLocaleService.tr('সম্পূর্ণ ১১৪ সূরা', 'All 114 Surahs'),
                  icon: Icons.auto_stories_rounded,
                  onTap: () => setState(() => _quranSubMode = 0),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _subModePill(
                  isDark: isDark,
                  active: _quranSubMode == 1,
                  label: QalbeLocaleService.tr('নামাজের ১৮ সূরা', '18 Salah Surahs'),
                  icon: Icons.mosque_rounded,
                  onTap: () => setState(() => _quranSubMode = 1),
                ),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 10),
          child: InkWell(
            borderRadius: BorderRadius.circular(16),
            onTap: () {
              QalbeNativeBridge.playSound('click');
              setState(() => _tab = 1);
            },
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
              decoration: BoxDecoration(
                gradient: QalbePalette.violetBtnGradient,
                borderRadius: BorderRadius.circular(16),
                boxShadow: [
                  BoxShadow(
                    color: QalbePalette.violet.withValues(alpha: 0.22),
                    blurRadius: 10,
                    offset: const Offset(0, 4),
                  ),
                ],
              ),
              child: Row(
                children: [
                  const Icon(Icons.science_rounded, color: Color(0xFFA5F3FC), size: 20),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      QalbeLocaleService.tr(
                        'বিস্তারিত তাফসির, কোরআন ও বিজ্ঞান-প্রযুক্তির যুক্তি পড়ুন',
                        'Explore Detailed Tafsir, Quran, Science & Tech Essays',
                      ),
                      style: qalbeBnStyle(
                        color: Colors.white,
                        fontSize: 12.2,
                        height: 1.35,
                        fontWeight: FontWeight.w800,
                      ),
                      maxLines: 2,
                    ),
                  ),
                  const Icon(Icons.arrow_forward_ios_rounded, color: Colors.white, size: 14),
                ],
              ),
            ),
          ),
        ),
        Expanded(
          child: _quranSubMode == 0
              ? (_loading114
                  ? const Center(child: CircularProgressIndicator())
                  : ListView.builder(
                      physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
                      padding: const EdgeInsets.fromLTRB(16, 2, 16, 36),
                      itemCount: filtered114.length,
                      itemBuilder: (ctx, i) {
                        final s = filtered114[i];
                        return Container(
                          margin: const EdgeInsets.only(bottom: 10),
                          decoration: qalbeCardDecoration(isDark),
                          child: InkWell(
                            borderRadius: BorderRadius.circular(20),
                            onTap: () {
                              QalbeNativeBridge.playSound('click');
                              Navigator.push(
                                ctx,
                                MaterialPageRoute(
                                  builder: (_) => SurahReaderScreen(
                                    initialSurahNumber: s.number,
                                    startInAll114: true,
                                  ),
                                ),
                              );
                            },
                            child: Padding(
                              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 12),
                              child: Row(
                                children: [
                                  Container(
                                    width: 40,
                                    height: 40,
                                    alignment: Alignment.center,
                                    decoration: BoxDecoration(
                                      gradient: QalbePalette.primaryBtnGradient,
                                      borderRadius: BorderRadius.circular(13),
                                    ),
                                    child: Text(
                                      toBnDigits(s.number),
                                      style: qalbeBnStyle(
                                        color: Colors.white,
                                        fontSize: 13,
                                        fontWeight: FontWeight.w900,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          isBn ? s.nameBn : s.nameEn,
                                          style: qalbeBnStyle(
                                            fontSize: 14,
                                            height: 1.25,
                                            fontWeight: FontWeight.w800,
                                          ),
                                          maxLines: 2,
                                        ),
                                        const SizedBox(height: 3),
                                        Text(
                                          '${s.isMakki ? QalbeLocaleService.t('makki') : QalbeLocaleService.t('madani')} · ${toBnDigits(s.ayahs.length)} ${QalbeLocaleService.t('ayahs_label')}',
                                          style: qalbeBnStyle(
                                            fontSize: 11.2,
                                            color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  const SizedBox(width: 8),
                                  ConstrainedBox(
                                    constraints: const BoxConstraints(maxWidth: 116),
                                    child: Text(
                                      s.nameAr,
                                      textDirection: TextDirection.rtl,
                                      textAlign: TextAlign.end,
                                      maxLines: 2,
                                      style: qalbeArabicStyle(
                                        fontSize: 18,
                                        height: 1.25,
                                        color: isDark ? const Color(0xFFBAE6FD) : QalbePalette.deepSapphire,
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 4),
                                  IconButton(
                                    visualDensity: VisualDensity.compact,
                                    tooltip: QalbeLocaleService.tr('তিলাওয়াত শুনুন', 'Listen Audio'),
                                    icon: const Icon(Icons.play_circle_fill_rounded, color: QalbePalette.emerald, size: 28),
                                    onPressed: () {
                                      QalbeNativeBridge.playSound('click');
                                      Navigator.push(
                                        ctx,
                                        MaterialPageRoute(
                                          builder: (_) => QuranAudioPlayerScreen(
                                            initialSurahNumber: s.number,
                                            autoPlay: true,
                                          ),
                                        ),
                                      );
                                    },
                                  ),
                                ],
                              ),
                            ),
                          ),
                        );
                      },
                    ))
              : ListView.builder(
                  physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
                  padding: const EdgeInsets.fromLTRB(16, 2, 16, 36),
                  itemCount: filtered18.length,
                  itemBuilder: (ctx, i) {
                    final s = filtered18[i];
                    return Container(
                      margin: const EdgeInsets.only(bottom: 10),
                      decoration: qalbeCardDecoration(isDark),
                      child: InkWell(
                        borderRadius: BorderRadius.circular(20),
                        onTap: () {
                          QalbeNativeBridge.playSound('click');
                          Navigator.push(
                            ctx,
                            MaterialPageRoute(
                              builder: (_) => SurahReaderScreen(
                                initialSurahNumber: s.number,
                                startInAll114: false,
                              ),
                            ),
                          );
                        },
                        child: Padding(
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 13),
                          child: Row(
                            children: [
                              Container(
                                width: 40,
                                height: 40,
                                alignment: Alignment.center,
                                decoration: BoxDecoration(
                                  gradient: QalbePalette.emeraldGradient,
                                  borderRadius: BorderRadius.circular(13),
                                ),
                                child: Text(
                                  toBnDigits(s.number),
                                  style: qalbeBnStyle(color: Colors.white, fontSize: 13, fontWeight: FontWeight.w900),
                                ),
                              ),
                              const SizedBox(width: 12),
                              Expanded(
                                child: Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      isBn ? s.nameBn : s.nameEn,
                                      style: qalbeBnStyle(
                                        fontSize: 14,
                                        height: 1.25,
                                        fontWeight: FontWeight.w800,
                                      ),
                                      maxLines: 2,
                                    ),
                                    const SizedBox(height: 3),
                                    Text(
                                      '${toBnDigits(s.ayahs.length)} ${QalbeLocaleService.t('ayahs_label')} · ${isBn ? s.fazilatBn : s.nameEn}',
                                      maxLines: 2,
                                      style: qalbeBnStyle(
                                        fontSize: 11.2,
                                        height: 1.3,
                                        color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                              const SizedBox(width: 8),
                              ConstrainedBox(
                                constraints: const BoxConstraints(maxWidth: 116),
                                child: Text(
                                  s.nameAr,
                                  textDirection: TextDirection.rtl,
                                  textAlign: TextAlign.end,
                                  maxLines: 2,
                                  style: qalbeArabicStyle(
                                    fontSize: 18,
                                    height: 1.25,
                                    color: isDark ? const Color(0xFF6EE7B7) : QalbePalette.deepEmerald,
                                  ),
                                ),
                              ),
                            ],
                          ),
                        ),
                      ),
                    );
                  },
                ),
        ),
      ],
    );
  }

  Widget _subModePill({
    required bool isDark,
    required bool active,
    required String label,
    required IconData icon,
    required VoidCallback onTap,
  }) {
    return InkWell(
      borderRadius: BorderRadius.circular(14),
      onTap: () {
        QalbeNativeBridge.playSound('toggle');
        onTap();
      },
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 10),
        decoration: BoxDecoration(
          gradient: active ? QalbePalette.primaryBtnGradient : null,
          color: active ? null : (isDark ? QalbePalette.darkCard : Colors.white),
          borderRadius: BorderRadius.circular(14),
          border: Border.all(
            color: active
                ? Colors.transparent
                : (isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            Icon(icon, size: 16, color: active ? Colors.white : QalbePalette.royalBlue),
            const SizedBox(width: 6),
            Flexible(
              child: Text(
                label,
                maxLines: 2,
                textAlign: TextAlign.center,
                style: qalbeBnStyle(
                  fontSize: 11.8,
                  height: 1.2,
                  fontWeight: FontWeight.w800,
                  color: active ? Colors.white : null,
                ),
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildArticlesAndScience(bool isDark, String q) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
          child: Row(
            children: [
              Expanded(
                child: _subModePill(
                  isDark: isDark,
                  active: _articleSubMode == 0,
                  label: '${QalbeLocaleService.tr('বিজ্ঞান ও যুক্তি', 'Science & Logic')} (${toBnDigits(kQuranMiracles.length)})',
                  icon: Icons.science_rounded,
                  onTap: () => setState(() => _articleSubMode = 0),
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _subModePill(
                  isDark: isDark,
                  active: _articleSubMode == 1,
                  label: '${QalbeLocaleService.tr('আয়াত ও তাফসির', 'Tafsir Articles')} (${toBnDigits(kQuranAyats.length)})',
                  icon: Icons.auto_awesome_rounded,
                  onTap: () => setState(() => _articleSubMode = 1),
                ),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 0, 16, 8),
          child: GestureDetector(
            onTap: () {
              QalbeNativeBridge.playSound('click');
              Navigator.push(context, MaterialPageRoute(builder: (_) => const ShirkBidahScreen()));
            },
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
              decoration: BoxDecoration(
                gradient: const LinearGradient(
                  colors: [Color(0xFF1E3A8A), Color(0xFF4F46E5)],
                ),
                borderRadius: BorderRadius.circular(16),
              ),
              child: Row(
                children: [
                  const Icon(Icons.verified_user_rounded, color: Colors.white, size: 22),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          QalbeLocaleService.t('shirk_bidah_title'),
                          style: qalbeBnStyle(fontSize: 13.5, fontWeight: FontWeight.w800, color: Colors.white),
                        ),
                        Text(
                          QalbeLocaleService.t('shirk_bidah_tile_sub'),
                          maxLines: 2,
                          style: qalbeBnStyle(fontSize: 11, height: 1.3, color: Colors.white.withValues(alpha: 0.88)),
                        ),
                      ],
                    ),
                  ),
                  const Icon(Icons.arrow_forward_ios_rounded, color: Colors.white, size: 15),
                ],
              ),
            ),
          ),
        ),
        Expanded(
          child: _articleSubMode == 0
              ? _buildScienceList(isDark, q)
              : _buildQuranList(isDark, q),
        ),
      ],
    );
  }

  Widget _buildQuranList(bool isDark, String q) {
    final items = q.isEmpty
        ? kQuranAyats
        : kQuranAyats
            .where((a) =>
                a.surah.toLowerCase().contains(q) ||
                a.meaningBn.toLowerCase().contains(q) ||
                a.lessonBn.toLowerCase().contains(q))
            .toList();
    if (items.isEmpty) {
      return QalbeEmptyState(
        icon: Icons.search_off_rounded,
        title: QalbeLocaleService.tr('কোনো আয়াত পাওয়া যায়নি', 'No verses found'),
        subtitle: QalbeLocaleService.tr('অন্য শব্দ দিয়ে খুঁজে দেখুন।', 'Try searching with another keyword.'),
      );
    }
    return ListView.builder(
      physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
      padding: const EdgeInsets.fromLTRB(18, 10, 18, 36),
      itemCount: items.length + 1,
      itemBuilder: (ctx, i) {
        if (i == 0) {
          return Padding(
            padding: const EdgeInsets.only(bottom: 12),
            child: Material(
              color: Colors.transparent,
              child: InkWell(
                borderRadius: BorderRadius.circular(20),
                onTap: () {
                  QalbeNativeBridge.playSound('click');
                  Navigator.push(ctx, MaterialPageRoute(builder: (_) => const SurahReaderScreen()));
                },
                child: Ink(
                  padding: const EdgeInsets.all(15),
                  decoration: BoxDecoration(
                    gradient: QalbePalette.heroGradient,
                    borderRadius: BorderRadius.circular(20),
                  ),
                  child: Row(
                    children: [
                      Container(
                        width: 44,
                        height: 44,
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: 0.18),
                          borderRadius: BorderRadius.circular(13),
                        ),
                        child: const Icon(Icons.menu_book_rounded, color: Colors.white, size: 24),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              QalbeLocaleService.tr('সম্পূর্ণ আল-কোরআন (১১৪ সূরা ও ১৮ নামাজ সূরা)', 'Complete Al-Quran (114 Surahs & 18 Salah Surahs)'),
                              style: qalbeBnStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 13.8),
                            ),
                            const SizedBox(height: 2),
                            Text(
                              QalbeLocaleService.tr('আরবি, বাংলা উচ্চারণ ও অর্থসহ নামাজের প্রয়োজনীয় সূরা', 'Arabic text, audio recitation & translation for all 114 Surahs'),
                              style: qalbeBnStyle(color: const Color(0xFFCCFBF1), fontSize: 11.5),
                            ),
                          ],
                        ),
                      ),
                      const Icon(Icons.arrow_forward_ios_rounded, color: Colors.white, size: 16),
                    ],
                  ),
                ),
              ),
            ),
          );
        }
        final a = items[i - 1];
        return _readingCard(
          isDark: isDark,
          bookmarkId: 'quran_${a.id}',
          bookmarkType: 'quran',
          header: a.surah,
          badgeColor: QalbePalette.royalBlue,
          arabic: a.arabic,
          pronunciation: a.pronunciation,
          body: a.meaningBn,
          noteLabel: QalbeLocaleService.tr('তাফসির ও শিক্ষা', 'Tafsir & Lesson'),
          noteText: a.lessonBn,
          copyText: '${a.arabic}\n${a.meaningBn}\n— ${a.surah}',
        );
      },
    );
  }

  Widget _buildHadithList(bool isDark, String q) {
    return ValueListenableBuilder<List<SahihHadith>>(
      valueListenable: HadithLibraryLoader.hadithsNotifier,
      builder: (_, allHadiths, __) {
        final categories = <MapEntry<String, String>>[
          MapEntry('all', QalbeLocaleService.tr('সব', 'All')),
          MapEntry('iman', QalbeLocaleService.tr('ঈমান', 'Iman')),
          MapEntry('salah', QalbeLocaleService.tr('নামাজ', 'Salah')),
          MapEntry('quran', QalbeLocaleService.tr('কুরআন ও জিকির', 'Quran & Dhikr')),
          MapEntry('character', QalbeLocaleService.tr('চরিত্র', 'Character')),
          MapEntry('family', QalbeLocaleService.tr('পরিবার', 'Family')),
          MapEntry('charity', QalbeLocaleService.tr('দান ও রিজিক', 'Charity')),
          MapEntry('dua', QalbeLocaleService.tr('দোয়া ও তাওবা', 'Dua & Tawbah')),
          MapEntry('knowledge', QalbeLocaleService.tr('ইলম', 'Knowledge')),
          MapEntry('fasting', QalbeLocaleService.tr('রোজা ও জুমা', 'Fasting & Jumuah')),
          MapEntry('akhirah', QalbeLocaleService.tr('আখিরাত', 'Hereafter')),
        ];

        final catFiltered = _hadithCategory == 'all'
            ? allHadiths
            : allHadiths.where((h) => h.resolvedCategory == _hadithCategory).toList();

        final items = q.isEmpty
            ? catFiltered
            : catFiltered
                .where((h) =>
                    h.titleBn.toLowerCase().contains(q) ||
                    h.titleEn.toLowerCase().contains(q) ||
                    h.textBn.toLowerCase().contains(q) ||
                    h.textEn.toLowerCase().contains(q) ||
                    h.arabic.contains(_search.trim()) ||
                    h.source.toLowerCase().contains(q))
                .toList();

        return Column(
          children: [
            SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.fromLTRB(16, 4, 16, 8),
              child: Row(
                children: categories.map((entry) {
                  final key = entry.key;
                  final active = _hadithCategory == key;
                  final count = key == 'all'
                      ? allHadiths.length
                      : allHadiths.where((h) => h.resolvedCategory == key).length;
                  return Padding(
                    padding: const EdgeInsets.only(right: 8),
                    child: InkWell(
                      onTap: () {
                        QalbeNativeBridge.playSound('click');
                        setState(() => _hadithCategory = key);
                      },
                      borderRadius: BorderRadius.circular(18),
                      child: Container(
                        padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 7),
                        decoration: BoxDecoration(
                          color: active
                              ? QalbePalette.emerald
                              : (isDark ? const Color(0xFF13223D) : Colors.white),
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(
                            color: active
                                ? QalbePalette.emerald
                                : QalbePalette.emerald.withValues(alpha: 0.28),
                          ),
                        ),
                        child: Text(
                          '${entry.value} (${toBnDigits(count)})',
                          style: qalbeBnStyle(
                            fontSize: 11.8,
                            fontWeight: FontWeight.w800,
                            color: active
                                ? Colors.white
                                : (isDark ? const Color(0xFFD1FAE5) : const Color(0xFF065F46)),
                          ),
                        ),
                      ),
                    ),
                  );
                }).toList(),
              ),
            ),
            Expanded(
              child: items.isEmpty
                  ? QalbeEmptyState(
                      icon: Icons.search_off_rounded,
                      title: QalbeLocaleService.tr('কোনো হাদিস পাওয়া যায়নি', 'No Hadith found'),
                      subtitle: QalbeLocaleService.tr('অন্য শব্দ বা ক্যাটাগরি বেছে নিন।', 'Try another keyword or category.'),
                    )
                  : ListView.builder(
                      physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
                      padding: const EdgeInsets.fromLTRB(18, 6, 18, 36),
                      itemCount: items.length,
                      itemBuilder: (_, i) {
                        final h = items[i];
                        return _readingCard(
                          isDark: isDark,
                          bookmarkId: 'hadith_${h.id}',
                          bookmarkType: 'hadith',
                          header: '#${toBnDigits(i + 1)} · ${QalbeLocaleService.tr('সূত্র', 'Source')}: ${h.source}',
                          badgeColor: QalbePalette.emerald,
                          title: h.displayTitle,
                          arabic: h.arabic,
                          body: h.displayText,
                          copyText: '${h.displayTitle}\n${h.arabic}\n${h.displayText}\n— ${h.source}',
                        );
                      },
                    ),
            ),
          ],
        );
      },
    );
  }

  Widget _buildNamesList(bool isDark, String q) {
    final items = q.isEmpty
        ? kAsmaulHusna
        : kAsmaulHusna
            .where((n) =>
                n.bnName.toLowerCase().contains(q) ||
                n.meaningBn.toLowerCase().contains(q) ||
                n.displayName.toLowerCase().contains(q) ||
                n.displayMeaning.toLowerCase().contains(q))
            .toList();
    if (items.isEmpty) {
      return QalbeEmptyState(
        icon: Icons.search_off_rounded,
        title: QalbeLocaleService.tr('কোনো নাম পাওয়া যায়নি', 'No Names found'),
        subtitle: QalbeLocaleService.tr('অন্য শব্দ দিয়ে খুঁজে দেখুন।', 'Try searching with another keyword.'),
      );
    }
    return GridView.builder(
      physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
      padding: const EdgeInsets.fromLTRB(18, 10, 18, 36),
      itemCount: items.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        mainAxisSpacing: 14,
        crossAxisSpacing: 14,
        childAspectRatio: 0.96,
      ),
      itemBuilder: (_, i) {
        final n = items[i];
        return Container(
          padding: const EdgeInsets.all(14),
          decoration: qalbeCardDecoration(isDark),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 2),
                decoration: BoxDecoration(
                  color: QalbePalette.cyan.withValues(alpha: isDark ? 0.22 : 0.12),
                  borderRadius: BorderRadius.circular(99),
                ),
                child: Text(
                  toBnDigits(n.number),
                  style: qalbeBnStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.w800,
                    color: QalbePalette.cyan,
                  ),
                ),
              ),
              const SizedBox(height: 6),
              Text(
                n.arabic,
                textAlign: TextAlign.center,
                style: qalbeArabicStyle(
                  fontSize: 22,
                  height: 1.4,
                  color: isDark ? const Color(0xFFBAE6FD) : QalbePalette.deepSapphire,
                ),
              ),
              const SizedBox(height: 4),
              Text(
                n.displayName,
                maxLines: 2,
                textAlign: TextAlign.center,
                style: qalbeBnStyle(fontSize: 13.2, height: 1.2, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 2),
              Text(
                n.displayMeaning,
                maxLines: 3,
                textAlign: TextAlign.center,
                style: qalbeBnStyle(
                  fontSize: 11,
                  height: 1.25,
                  color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _buildScienceList(bool isDark, String q) {
    final items = q.isEmpty
        ? kQuranMiracles
        : kQuranMiracles
            .where((m) =>
                m.titleBn.toLowerCase().contains(q) ||
                m.scienceNoteBn.toLowerCase().contains(q) ||
                m.meaningBn.toLowerCase().contains(q))
            .toList();
    return ListView(
      physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
      padding: const EdgeInsets.fromLTRB(18, 10, 18, 36),
      children: [
        Container(
          margin: const EdgeInsets.only(bottom: 14),
          clipBehavior: Clip.antiAlias,
          decoration: BoxDecoration(
            borderRadius: BorderRadius.circular(22),
            boxShadow: [
              BoxShadow(
                color: QalbePalette.royalBlue.withValues(alpha: 0.22),
                blurRadius: 16,
                offset: const Offset(0, 6),
              ),
            ],
          ),
          child: Stack(
            children: [
              AspectRatio(
                aspectRatio: 16 / 9,
                child: Image.asset(
                  'assets/images/quran_science_cosmos.jpg',
                  fit: BoxFit.cover,
                ),
              ),
              Positioned.fill(
                child: DecoratedBox(
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      begin: Alignment.topCenter,
                      end: Alignment.bottomCenter,
                      colors: [Colors.transparent, const Color(0xCC061A30)],
                    ),
                  ),
                ),
              ),
              Positioned(
                left: 16,
                right: 16,
                bottom: 14,
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      QalbeLocaleService.tr(
                        'কোরআন, বিজ্ঞান, যুক্তি ও আধুনিক প্রযুক্তি',
                        'Quran, Science, Logic & Modern Technology',
                      ),
                      style: qalbeBnStyle(color: Colors.white, fontSize: 16, fontWeight: FontWeight.w900),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      QalbeLocaleService.tr(
                        'মহাবিশ্ব, নিউরোসায়েন্স, বায়োমেট্রিক্স ও প্রকৌশলের আলোকে গভীর বিশ্লেষণ',
                        'In-depth analysis through cosmology, neuroscience, biometrics & engineering',
                      ),
                      style: qalbeBnStyle(color: const Color(0xFFBAE6FD), fontSize: 11.8, fontWeight: FontWeight.w600),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
        Container(
          margin: const EdgeInsets.only(bottom: 16),
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: QalbePalette.violet.withValues(alpha: isDark ? 0.18 : 0.08),
            borderRadius: BorderRadius.circular(18),
            border: Border.all(color: QalbePalette.violet.withValues(alpha: 0.30)),
          ),
          child: Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Icon(Icons.verified_outlined, color: QalbePalette.violet, size: 20),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  QalbeLocaleService.tr('বিজ্ঞান ও কুরআন নীতিমালা: কুরআন হলো হেদায়াতের কিতাব—বিজ্ঞানগ্রন্থ নয়। এখানে প্রতিটি আয়াতের প্রাসঙ্গিক প্রকৃতি ও মহাকাশ ভাবনা নির্ভরযোগ্য বৈজ্ঞানিক তথ্যের সাথে ভারসাম্যপূর্ণভাবে তুলে ধরা হয়েছে।', 'Quran & Science Note: The Quran is a Book of Guidance, not a science textbook. Each verse below pairs its reflections on nature and cosmology with verified scientific context.'),
                  style: qalbeBnStyle(fontSize: 12, height: 1.48),
                ),
              ),
            ],
          ),
        ),
        for (final m in items)
          _readingCard(
            isDark: isDark,
            bookmarkId: 'science_${m.id}',
            bookmarkType: 'science',
            header: m.surahRef,
            badgeColor: QalbePalette.violet,
            title: m.titleBn,
            arabic: m.arabic,
            pronunciation: m.pronunciation,
            body: '${m.meaningBn}\n\n${m.reflectionBn}',
            noteLabel: QalbeLocaleService.tr('বৈজ্ঞানিক প্রেক্ষাপট', 'Scientific Context'),
            noteText: m.scienceNoteBn,
            copyText: '${m.titleBn} (${m.surahRef})\n${m.arabic}\n${m.meaningBn}\n${m.scienceNoteBn}',
          ),
      ],
    );
  }

  Widget _buildGraveList(bool isDark, String q) {
    final khutbahs = q.isEmpty
        ? kAkhiratKhutbahs
        : kAkhiratKhutbahs
            .where((k) =>
                k.titleBn.toLowerCase().contains(q) ||
                k.subtitleBn.toLowerCase().contains(q) ||
                k.bayanBn.toLowerCase().contains(q) ||
                k.refsBn.toLowerCase().contains(q))
            .toList();
    final items = q.isEmpty
        ? kGraveReminders
        : kGraveReminders
            .where((g) => g.titleBn.toLowerCase().contains(q) || g.bodyBn.toLowerCase().contains(q))
            .toList();
    final totalCount = 1 + khutbahs.length + (khutbahs.isNotEmpty && items.isNotEmpty ? 1 : 0) + items.length;
    return ListView.builder(
      physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
      padding: const EdgeInsets.fromLTRB(18, 10, 18, 36),
      itemCount: totalCount,
      itemBuilder: (ctx, i) {
        if (i == 0) {
          return Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Padding(
                padding: const EdgeInsets.only(bottom: 14),
                child: Container(
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    gradient: const LinearGradient(
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                      colors: [Color(0xFF0A2A43), Color(0xFF0F4C5C), Color(0xFF0B5D51)],
                    ),
                    borderRadius: BorderRadius.circular(20),
                    border: Border(
                      top: BorderSide(color: Colors.white.withValues(alpha: 0.24)),
                      bottom: BorderSide(color: Colors.black.withValues(alpha: 0.30), width: 3),
                    ),
                    boxShadow: const [
                      BoxShadow(color: Color(0x280A2A43), blurRadius: 14, offset: Offset(0, 6)),
                    ],
                  ),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            width: 44,
                            height: 44,
                            decoration: BoxDecoration(
                              color: Colors.white.withValues(alpha: 0.14),
                              borderRadius: BorderRadius.circular(13),
                              border: Border.all(color: const Color(0x66A5F3FC)),
                            ),
                            child: const Icon(Icons.mosque_rounded, color: Color(0xFFA5F3FC), size: 23),
                          ),
                          const SizedBox(width: 12),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  QalbeLocaleService.tr('জানাজার নামাজ ও কবর যিয়ারত গাইড', 'Janazah Prayer & Grave Visit Guide'),
                                  style: qalbeBnStyle(color: Colors.white, fontSize: 15, fontWeight: FontWeight.w900),
                                ),
                                const SizedBox(height: 2),
                                Text(
                                  QalbeLocaleService.tr('৪ তাকবীর, প্রাপ্তবয়স্ক ও শিশুর দোয়া এবং দাফনের সুন্নত', '4 Takbirs, adult & child supplications, and Sunnah of burial'),
                                  style: qalbeBnStyle(color: const Color(0xFFCCFBF1), fontSize: 11.5),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ),
                      const SizedBox(height: 12),
                      QalbePrimaryButton(
                        label: QalbeLocaleService.tr('জানাজার নামাজের পূর্ণ নিয়ম দেখুন', 'Open Complete Janazah Guide'),
                        icon: Icons.auto_stories_rounded,
                        gradient: QalbePalette.primaryBtnGradient,
                        onTap: () => Navigator.push(
                          ctx,
                          MaterialPageRoute(builder: (_) => const JanazahGuideScreen()),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              if (khutbahs.isNotEmpty)
                Padding(
                  padding: const EdgeInsets.only(bottom: 10),
                  child: Row(
                    children: [
                      Container(
                        width: 30,
                        height: 30,
                        decoration: BoxDecoration(
                          gradient: QalbePalette.violetBtnGradient,
                          borderRadius: BorderRadius.circular(9),
                        ),
                        child: const Icon(Icons.menu_book_rounded, color: Colors.white, size: 17),
                      ),
                      const SizedBox(width: 9),
                      Expanded(
                        child: Text(
                          QalbeLocaleService.tr(
                            'জুমুআ ও আলেমদের বয়ান: আখিরাতের ৮ স্তর',
                            'Scholarly Khutbah Series: 8 Stages of Akhirat',
                          ),
                          style: qalbeBnStyle(
                            fontSize: 14.5,
                            fontWeight: FontWeight.w900,
                            color: isDark ? QalbePalette.brightCyan : QalbePalette.deepSapphire,
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
            ],
          );
        }

        final khEnd = 1 + khutbahs.length;
        if (i < khEnd) {
          final k = khutbahs[i - 1];
          final expanded = _expandedKhutbahId == k.id || q.isNotEmpty;
          return Container(
            margin: const EdgeInsets.only(bottom: 12),
            decoration: qalbeCardDecoration(isDark),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                InkWell(
                  borderRadius: BorderRadius.circular(18),
                  onTap: () {
                    QalbeNativeBridge.playSound('click');
                    setState(() {
                      _expandedKhutbahId = _expandedKhutbahId == k.id ? '' : k.id;
                    });
                  },
                  child: Padding(
                    padding: const EdgeInsets.all(15),
                    child: Row(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Container(
                          width: 36,
                          height: 36,
                          alignment: Alignment.center,
                          decoration: BoxDecoration(
                            gradient: expanded ? QalbePalette.primaryBtnGradient : QalbePalette.violetBtnGradient,
                            borderRadius: BorderRadius.circular(11),
                          ),
                          child: Text(
                            toBnDigits('${i}'),
                            style: qalbeBnStyle(color: Colors.white, fontSize: 14, fontWeight: FontWeight.w900),
                          ),
                        ),
                        const SizedBox(width: 11),
                        Expanded(
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Container(
                                padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                                decoration: BoxDecoration(
                                  color: QalbePalette.violet.withValues(alpha: isDark ? 0.22 : 0.10),
                                  borderRadius: BorderRadius.circular(7),
                                ),
                                child: Text(
                                  k.stageBn,
                                  style: qalbeBnStyle(
                                    fontSize: 10.6,
                                    fontWeight: FontWeight.w800,
                                    color: isDark ? QalbePalette.brightViolet : QalbePalette.violet,
                                  ),
                                ),
                              ),
                              const SizedBox(height: 5),
                              Text(
                                k.titleBn,
                                style: qalbeBnStyle(fontSize: 14.8, fontWeight: FontWeight.w900, height: 1.35),
                              ),
                              const SizedBox(height: 2),
                              Text(
                                k.subtitleBn,
                                style: qalbeBnStyle(
                                  fontSize: 11.8,
                                  fontWeight: FontWeight.w600,
                                  color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                                ),
                              ),
                            ],
                          ),
                        ),
                        Icon(
                          expanded ? Icons.keyboard_arrow_up_rounded : Icons.keyboard_arrow_down_rounded,
                          color: isDark ? QalbePalette.brightCyan : QalbePalette.royalBlue,
                        ),
                      ],
                    ),
                  ),
                ),
                if (expanded) ...[
                  const Divider(height: 1),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(15, 13, 15, 15),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.stretch,
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(horizontal: 13, vertical: 11),
                          decoration: BoxDecoration(
                            color: QalbePalette.royalBlue.withValues(alpha: isDark ? 0.16 : 0.06),
                            borderRadius: BorderRadius.circular(13),
                            border: Border(
                              right: BorderSide(
                                color: isDark ? QalbePalette.brightCyan : QalbePalette.royalBlue,
                                width: 3.5,
                              ),
                            ),
                          ),
                          child: Column(
                            crossAxisAlignment: CrossAxisAlignment.stretch,
                            children: [
                              Text(
                                k.arabicKhutbah,
                                textDirection: TextDirection.rtl,
                                textAlign: TextAlign.right,
                                style: qalbeArabicStyle(
                                  fontSize: (_arabicSize - 2).clamp(17.0, 26.0),
                                  height: 1.85,
                                  color: isDark ? QalbePalette.brightCyan : QalbePalette.deepSapphire,
                                ),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                k.arabicMeaningBn,
                                style: qalbeBnStyle(
                                  fontSize: 12.2,
                                  fontWeight: FontWeight.w700,
                                  color: isDark ? const Color(0xFFE0F2FE) : QalbePalette.deepSapphire,
                                  height: 1.5,
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 12),
                        Text(
                          k.bayanBn,
                          style: qalbeBnStyle(fontSize: 13.6, height: 1.68),
                        ),
                        const SizedBox(height: 12),
                        Container(
                          padding: const EdgeInsets.all(12),
                          decoration: BoxDecoration(
                            color: QalbePalette.emerald.withValues(alpha: isDark ? 0.16 : 0.08),
                            borderRadius: BorderRadius.circular(13),
                            border: Border.all(color: QalbePalette.emerald.withValues(alpha: 0.28)),
                          ),
                          child: Row(
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              const Icon(Icons.task_alt_rounded, color: QalbePalette.emerald, size: 18),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  'আমলি করণীয়: ${k.reflectionBn}',
                                  style: qalbeBnStyle(fontSize: 12.5, fontWeight: FontWeight.w700, height: 1.55),
                                ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 10),
                        Container(
                          padding: const EdgeInsets.all(11),
                          decoration: BoxDecoration(
                            color: QalbePalette.cyan.withValues(alpha: isDark ? 0.15 : 0.07),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Text(
                            k.duaBn,
                            style: qalbeBnStyle(
                              fontSize: 12.3,
                              fontWeight: FontWeight.w700,
                              color: isDark ? QalbePalette.brightCyan : QalbePalette.sapphire,
                              height: 1.55,
                            ),
                          ),
                        ),
                        const SizedBox(height: 10),
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                'সূত্র: ${k.refsBn}',
                                style: qalbeBnStyle(
                                  fontSize: 11.2,
                                  fontWeight: FontWeight.w600,
                                  color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                                ),
                              ),
                            ),
                            TextButton.icon(
                              onPressed: () {
                                QalbeNativeBridge.playSound('click');
                                final copyText =
                                    '${k.titleBn}\n${k.arabicKhutbah}\n${k.arabicMeaningBn}\n\n${k.bayanBn}\n\nআমলি করণীয়: ${k.reflectionBn}\nদোয়া: ${k.duaBn}\nসূত্র: ${k.refsBn}\n— Qalbe Salim';
                                Clipboard.setData(ClipboardData(text: copyText));
                                ScaffoldMessenger.of(ctx).showSnackBar(
                                  SnackBar(
                                    duration: const Duration(seconds: 2),
                                    content: Text('আখিরাতের খুতবা কপি হয়েছে', style: qalbeBnStyle(color: Colors.white)),
                                  ),
                                );
                              },
                              icon: const Icon(Icons.copy_rounded, size: 16),
                              label: Text('কপি', style: qalbeBnStyle(fontSize: 12, fontWeight: FontWeight.w800)),
                            ),
                          ],
                        ),
                      ],
                    ),
                  ),
                ],
              ],
            ),
          );
        }

        final hasSep = khutbahs.isNotEmpty && items.isNotEmpty;
        if (hasSep && i == khEnd) {
          return Padding(
            padding: const EdgeInsets.only(top: 6, bottom: 10),
            child: Text(
              QalbeLocaleService.tr('মউত ও কবরের সংক্ষিপ্ত স্মরণ', 'Brief Reminders on Death & Grave'),
              style: qalbeBnStyle(
                fontSize: 14,
                fontWeight: FontWeight.w900,
                color: isDark ? QalbePalette.brightCyan : QalbePalette.deepSapphire,
              ),
            ),
          );
        }

        final g = items[i - khEnd - (hasSep ? 1 : 0)];
        return Container(
          margin: const EdgeInsets.only(bottom: 16),
          padding: const EdgeInsets.all(16),
          decoration: qalbeCardDecoration(isDark),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(g.titleBn, style: qalbeBnStyle(fontSize: 15.5, fontWeight: FontWeight.w800)),
              const SizedBox(height: 8),
              Text(g.bodyBn, style: qalbeBnStyle(fontSize: 13.5, height: 1.58)),
              const SizedBox(height: 10),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: QalbePalette.cyan.withValues(alpha: isDark ? 0.16 : 0.08),
                  borderRadius: BorderRadius.circular(12),
                ),
                child: Text(
                  g.closingBn,
                  style: qalbeBnStyle(
                    fontSize: 12.5,
                    fontWeight: FontWeight.w700,
                    color: isDark ? QalbePalette.brightCyan : QalbePalette.sapphire,
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }

  Widget _tabBtn(bool isDark, int index, String label, IconData icon) {
    final active = _tab == index;
    return Padding(
      padding: const EdgeInsets.only(right: 8),
      child: InkWell(
        onTap: () {
          QalbeNativeBridge.playSound('click');
          setState(() => _tab = index);
        },
        borderRadius: BorderRadius.circular(14),
        child: Container(
          padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 9),
          decoration: BoxDecoration(
            gradient: active ? QalbePalette.primaryBtnGradient : null,
            color: active ? null : (isDark ? QalbePalette.darkCard : Colors.white),
            borderRadius: BorderRadius.circular(14),
            border: Border.all(
              color: active
                  ? Colors.transparent
                  : (isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder),
            ),
          ),
          child: Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(
                icon,
                size: 16,
                color: active ? Colors.white : QalbePalette.royalBlue,
              ),
              const SizedBox(width: 6),
              Text(
                label,
                style: qalbeBnStyle(
                  fontSize: 12,
                  fontWeight: FontWeight.w800,
                  color: active
                      ? Colors.white
                      : (isDark ? QalbePalette.darkInk : QalbePalette.lightInk),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _readingCard({
    required bool isDark,
    required String bookmarkId,
    required String bookmarkType,
    required String header,
    required Color badgeColor,
    String? title,
    required String arabic,
    String? pronunciation,
    required String body,
    String? noteLabel,
    String? noteText,
    required String copyText,
  }) {
    final saved = QalbeBookmarkService.isBookmarked(bookmarkId);
    return Container(
      margin: const EdgeInsets.only(bottom: 16),
      padding: const EdgeInsets.all(16),
      decoration: qalbeCardDecoration(isDark),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
                decoration: BoxDecoration(
                  color: badgeColor.withValues(alpha: isDark ? 0.22 : 0.11),
                  borderRadius: BorderRadius.circular(99),
                ),
                child: Text(
                  header,
                  style: qalbeBnStyle(
                    color: badgeColor,
                    fontSize: 11.5,
                    fontWeight: FontWeight.w800,
                  ),
                ),
              ),
              const Spacer(),
              IconButton(
                visualDensity: VisualDensity.compact,
                tooltip: QalbeLocaleService.tr('বুকমার্ক', 'Bookmark'),
                onPressed: () {
                  QalbeNativeBridge.playSound('click');
                  QalbeBookmarkService.toggle(
                    QalbeBookmark(
                      id: bookmarkId,
                      type: bookmarkType,
                      title: title ?? header,
                      subtitle: title != null ? header : (noteText ?? ''),
                      arabic: arabic,
                      body: body,
                      savedAtMs: DateTime.now().millisecondsSinceEpoch,
                    ),
                  );
                },
                icon: Icon(
                  saved ? Icons.bookmark_rounded : Icons.bookmark_border_rounded,
                  size: 20,
                  color: saved ? badgeColor : null,
                ),
              ),
              IconButton(
                visualDensity: VisualDensity.compact,
                tooltip: QalbeLocaleService.tr('কপি করুন', 'Copy'),
                onPressed: () {
                  QalbeNativeBridge.playSound('click');
                  Clipboard.setData(ClipboardData(text: copyText));
                  ScaffoldMessenger.of(context).showSnackBar(
                    SnackBar(content: Text(QalbeLocaleService.tr('ক্লিপবোর্ডে কপি হয়েছে', 'Copied to clipboard'), style: qalbeBnStyle())),
                  );
                },
                icon: const Icon(Icons.copy_rounded, size: 18),
              ),
            ],
          ),
          if (title != null) ...[
            const SizedBox(height: 6),
            Text(title, style: qalbeBnStyle(fontSize: 16, fontWeight: FontWeight.w800)),
          ],
          if (arabic.isNotEmpty) ...[
            const SizedBox(height: 10),
            Directionality(
              textDirection: TextDirection.rtl,
              child: RichText(
                textAlign: TextAlign.right,
                text: buildTajweedTextSpan(
                  arabic: arabic,
                  baseStyle: qalbeArabicStyle(
                    fontSize: _arabicSize,
                    height: 2.0,
                    color: isDark ? const Color(0xFFBAE6FD) : QalbePalette.deepSapphire,
                  ),
                  enabled: bookmarkType == 'quran' && QalbeReadingPrefs.tajweedEnabled,
                  isDark: isDark,
                ),
              ),
            ),
          ],
          if (pronunciation != null && pronunciation.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(
              pronunciation,
              style: qalbeBnStyle(
                color: QalbePalette.cyan,
                fontWeight: FontWeight.w700,
                fontSize: 12.5,
              ),
            ),
          ],
          const SizedBox(height: 8),
          Text(body, style: qalbeBnStyle(fontSize: QalbeReadingPrefs.bodySize, height: QalbeReadingPrefs.lineSpacing)),
          if (noteText != null && noteText.isNotEmpty) ...[
            const SizedBox(height: 10),
            Container(
              padding: const EdgeInsets.all(11),
              decoration: BoxDecoration(
                color: badgeColor.withValues(alpha: isDark ? 0.16 : 0.07),
                borderRadius: BorderRadius.circular(12),
              ),
              child: Text(
                '${noteLabel ?? QalbeLocaleService.tr('ব্যাখ্যা', 'Note')}: $noteText',
                style: qalbeBnStyle(fontSize: 12.5, height: 1.48),
              ),
            ),
          ],
        ],
      ),
    );
  }
}
