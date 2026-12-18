import 'package:flutter/material.dart';
import '../services/locale_service.dart';
import '../services/native_bridge.dart';
import '../services/qs_world_game_service.dart';
import '../theme/qalbe_theme.dart';
import 'qs_world_characters_screen.dart';
import 'qs_world_play_screen.dart';

class QSWorldHubScreen extends StatefulWidget {
  const QSWorldHubScreen({super.key});

  @override
  State<QSWorldHubScreen> createState() => _QSWorldHubScreenState();
}

class _QSWorldHubScreenState extends State<QSWorldHubScreen> {
  int _tab = 0; // 0 = 7 Worlds, 1 = Quests, 2 = Upgrades

  @override
  void initState() {
    super.initState();
    QSWorldGameService.ensureLoaded();
  }

  void _launchWorld(String worldId) {
    QalbeNativeBridge.playSound('click');
    Navigator.push(
      context,
      MaterialPageRoute(builder: (_) => QSWorldPlayScreen(worldId: worldId)),
    );
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = QalbeLocaleService.isBengali;

    return Scaffold(
      backgroundColor: isDark ? QalbePalette.darkBg : QalbePalette.lightBg,
      appBar: AppBar(
        title: Text(
          isBn ? 'QS ওয়ার্ল্ড · গেমিং ইউনিভার্স' : 'QS WORLD · Gaming Universe',
          style: qalbeBnStyle(fontWeight: FontWeight.w900, fontSize: 16),
        ),
        actions: [
          IconButton(
            tooltip: isBn ? '৫ মূল চরিত্রের প্রোফাইল' : '5 Main Characters',
            onPressed: () {
              QalbeNativeBridge.playSound('click');
              Navigator.push(context, MaterialPageRoute(builder: (_) => const QSWorldCharactersScreen()));
            },
            icon: const Icon(Icons.groups_rounded),
          ),
        ],
      ),
      body: ValueListenableBuilder<QSGameSave>(
        valueListenable: QSWorldGameService.saveNotifier,
        builder: (_, save, __) {
          final activeChar = QSWorldGameService.characters.firstWhere(
            (c) => c.id == save.selectedCharacterId,
            orElse: () => QSWorldGameService.characters.first,
          );

          return ListView(
            physics: const BouncingScrollPhysics(parent: AlwaysScrollableScrollPhysics()),
            padding: const EdgeInsets.fromLTRB(16, 10, 16, 28),
            children: [
              // 1. Flagship Hero Banner
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  gradient: QalbePalette.heroGradient,
                  borderRadius: BorderRadius.circular(22),
                  boxShadow: [
                    BoxShadow(
                      color: QalbePalette.royalBlue.withValues(alpha: 0.25),
                      blurRadius: 16,
                      offset: const Offset(0, 6),
                    ),
                  ],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 68,
                          height: 82,
                          padding: const EdgeInsets.all(4),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(16),
                            border: Border.all(color: QalbePalette.brightCyan, width: 2),
                          ),
                          child: Image.asset(activeChar.assetPath, fit: BoxFit.contain),
                        ),
                        const SizedBox(width: 14),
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
                                  isBn
                                      ? 'লেভেল ${toBnDigits(save.level)} · নূর পয়েন্ট: ${toBnDigits(save.noorPoints)}'
                                      : 'Level ${save.level} · Noor Points: ${save.noorPoints}',
                                  style: qalbeBnStyle(color: const Color(0xFFA5F3FC), fontSize: 11, fontWeight: FontWeight.w800),
                                ),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                isBn ? 'QS WORLD — নেক্সট-জেন গেমিং' : 'QS WORLD — Next-Gen Universe',
                                style: qalbeBnStyle(color: Colors.white, fontSize: 16.5, fontWeight: FontWeight.w900),
                              ),
                              const SizedBox(height: 3),
                              Text(
                                isBn
                                    ? 'সক্রিয় চরিত্র: ${activeChar.nameBn}'
                                    : 'Active Hero: ${activeChar.nameEn}',
                                style: qalbeBnStyle(color: const Color(0xFFE0F2FE), fontSize: 12, fontWeight: FontWeight.w700),
                              ),
                            ],
                          ),
                        ),
                      ],
                    ),
                    const SizedBox(height: 12),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(99),
                      child: LinearProgressIndicator(
                        value: (save.currentXp / 250.0).clamp(0.0, 1.0),
                        minHeight: 7,
                        backgroundColor: Colors.white24,
                        valueColor: const AlwaysStoppedAnimation<Color>(Color(0xFF34D399)),
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Expanded(
                          child: ElevatedButton.icon(
                            style: ElevatedButton.styleFrom(
                              backgroundColor: Colors.white,
                              foregroundColor: QalbePalette.deepSapphire,
                              padding: const EdgeInsets.symmetric(vertical: 11),
                              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                            ),
                            onPressed: () => _launchWorld('adventure'),
                            icon: const Icon(Icons.play_arrow_rounded),
                            label: Text(
                              isBn ? 'অ্যাডভেঞ্চার শুরু করুন' : 'Play Adventure',
                              style: qalbeBnStyle(fontWeight: FontWeight.w900),
                            ),
                          ),
                        ),
                        const SizedBox(width: 8),
                        ElevatedButton.icon(
                          style: ElevatedButton.styleFrom(
                            backgroundColor: const Color(0xFF0F294E),
                            foregroundColor: Colors.white,
                            padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 11),
                            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                          ),
                          onPressed: () => _launchWorld('multiplayer'),
                          icon: const Icon(Icons.groups_rounded, size: 18),
                          label: Text(
                            isBn ? 'ওয়ার্ড গেম' : 'Words',
                            style: qalbeBnStyle(fontWeight: FontWeight.w800),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
              const SizedBox(height: 14),

              // 2. Choose Your Hero (5 Official Characters)
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Text(
                    isBn ? 'মূল চরিত্র নির্বাচন করুন (৫ জন)' : 'Select Your Hero (5 Cast)',
                    style: qalbeBnStyle(fontSize: 14.5, fontWeight: FontWeight.w900),
                  ),
                  TextButton(
                    onPressed: () {
                      QalbeNativeBridge.playSound('click');
                      Navigator.push(context, MaterialPageRoute(builder: (_) => const QSWorldCharactersScreen()));
                    },
                    child: Text(isBn ? 'বিস্তারিত গল্প' : 'Lore & Bio', style: qalbeBnStyle(fontWeight: FontWeight.w800)),
                  ),
                ],
              ),
              SizedBox(
                height: 122,
                child: ListView.separated(
                  scrollDirection: Axis.horizontal,
                  itemCount: QSWorldGameService.characters.length,
                  separatorBuilder: (_, __) => const SizedBox(width: 10),
                  itemBuilder: (_, idx) {
                    final c = QSWorldGameService.characters[idx];
                    final selected = c.id == save.selectedCharacterId;
                    return GestureDetector(
                      onTap: () {
                        QalbeNativeBridge.playSound('toggle');
                        QSWorldGameService.updateSave((s) => s.copyWith(selectedCharacterId: c.id));
                      },
                      child: Container(
                        width: 96,
                        padding: const EdgeInsets.all(8),
                        decoration: BoxDecoration(
                          color: isDark ? QalbePalette.darkCard : Colors.white,
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(
                            color: selected ? c.accent : (isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder),
                            width: selected ? 2.4 : 1,
                          ),
                        ),
                        child: Column(
                          children: [
                            Expanded(
                              child: Image.asset(c.assetPath, fit: BoxFit.contain),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              isBn ? c.nameBn.split(' ').first : c.nameEn.split(' ').first,
                              maxLines: 1,
                              style: qalbeBnStyle(
                                fontSize: 12,
                                fontWeight: FontWeight.w900,
                                color: selected ? c.accent : null,
                              ),
                            ),
                          ],
                        ),
                      ),
                    );
                  },
                ),
              ),
              const SizedBox(height: 14),

              // 3. Hub Sub-Tabs (7 Worlds | Quests | Upgrades)
              Row(
                children: [
                  _tabButton(0, isBn ? '৭টি ওয়ার্ল্ড' : '7 Worlds', isDark),
                  const SizedBox(width: 8),
                  _tabButton(1, isBn ? 'মিশন (${toBnDigits(QSWorldGameService.quests.length)})' : 'Missions', isDark),
                  const SizedBox(width: 8),
                  _tabButton(2, isBn ? 'আপগ্রেড' : 'Upgrades', isDark),
                ],
              ),
              const SizedBox(height: 14),

              if (_tab == 0) _buildWorldsList(isDark, isBn),
              if (_tab == 1) _buildQuestsList(isDark, isBn, save),
              if (_tab == 2) _buildUpgradesList(isDark, isBn, save),
            ],
          );
        },
      ),
    );
  }

  Widget _tabButton(int index, String label, bool isDark) {
    final active = _tab == index;
    return Expanded(
      child: GestureDetector(
        onTap: () {
          QalbeNativeBridge.playSound('toggle');
          setState(() => _tab = index);
        },
        child: Container(
          padding: const EdgeInsets.symmetric(vertical: 10),
          decoration: BoxDecoration(
            gradient: active ? QalbePalette.primaryBtnGradient : null,
            color: active ? null : (isDark ? QalbePalette.darkCard : Colors.white),
            borderRadius: BorderRadius.circular(14),
            border: Border.all(
              color: active ? Colors.transparent : (isDark ? QalbePalette.darkBorder : QalbePalette.lightBorder),
            ),
          ),
          child: Text(
            label,
            textAlign: TextAlign.center,
            style: qalbeBnStyle(
              fontSize: 12.2,
              fontWeight: FontWeight.w900,
              color: active ? Colors.white : null,
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildWorldsList(bool isDark, bool isBn) {
    return Column(
      children: QSWorldGameService.worlds.map((w) {
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          decoration: qalbeCardDecoration(isDark, accentBorder: w.accent.withValues(alpha: 0.35)),
          child: InkWell(
            borderRadius: BorderRadius.circular(20),
            onTap: () => _launchWorld(w.id),
            child: Padding(
              padding: const EdgeInsets.all(14),
              child: Row(
                children: [
                  Container(
                    width: 48,
                    height: 48,
                    decoration: BoxDecoration(
                      color: w.accent.withValues(alpha: isDark ? 0.22 : 0.12),
                      borderRadius: BorderRadius.circular(14),
                    ),
                    child: Icon(w.icon, color: w.accent, size: 25),
                  ),
                  const SizedBox(width: 12),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Row(
                          children: [
                            Expanded(
                              child: Text(
                                isBn ? w.titleBn : w.titleEn,
                                style: qalbeBnStyle(fontSize: 14.5, fontWeight: FontWeight.w900),
                              ),
                            ),
                            Container(
                              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
                              decoration: BoxDecoration(
                                color: w.accent.withValues(alpha: 0.14),
                                borderRadius: BorderRadius.circular(99),
                              ),
                              child: Text(
                                isBn ? w.badgeBn : w.badgeEn,
                                style: qalbeBnStyle(fontSize: 10.5, fontWeight: FontWeight.w800, color: w.accent),
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 4),
                        Text(
                          isBn ? w.subtitleBn : w.subtitleEn,
                          style: qalbeBnStyle(
                            fontSize: 11.8,
                            height: 1.32,
                            color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                          ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          isBn ? w.controlsBn : w.controlsEn,
                          style: qalbeBnStyle(fontSize: 10.8, fontWeight: FontWeight.w700, color: w.accent),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 8),
                  const Icon(Icons.play_circle_fill_rounded, color: QalbePalette.emerald, size: 32),
                ],
              ),
            ),
          ),
        );
      }).toList(),
    );
  }

  Widget _buildQuestsList(bool isDark, bool isBn, QSGameSave save) {
    return Column(
      children: QSWorldGameService.quests.map((q) {
        final cur = q.progressGetter(save);
        final done = cur >= q.target;
        final claimed = save.claimedQuests.contains(q.id);
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(14),
          decoration: qalbeCardDecoration(isDark),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(isBn ? q.titleBn : q.titleEn, style: qalbeBnStyle(fontSize: 14, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 3),
                    Text(
                      isBn ? q.descBn : q.descEn,
                      style: qalbeBnStyle(
                        fontSize: 11.8,
                        color: isDark ? QalbePalette.darkMuted : QalbePalette.lightMuted,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      '${isBn ? 'অগ্রগতি' : 'Progress'}: ${toBnDigits(cur.clamp(0, q.target))}/${toBnDigits(q.target)} · +${toBnDigits(q.rewardPoints)} ${isBn ? 'নূর' : 'Noor'}',
                      style: qalbeBnStyle(fontSize: 11.5, fontWeight: FontWeight.w800, color: QalbePalette.cyan),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: claimed ? Colors.grey : (done ? QalbePalette.emerald : QalbePalette.royalBlue),
                  foregroundColor: Colors.white,
                ),
                onPressed: (done && !claimed)
                    ? () {
                        QalbeNativeBridge.playSound('success');
                        QSWorldGameService.updateSave((s) => s.copyWith(
                              noorPoints: s.noorPoints + q.rewardPoints,
                              claimedQuests: [...s.claimedQuests, q.id],
                            ));
                      }
                    : null,
                child: Text(
                  claimed
                      ? (isBn ? 'সংগৃহীত' : 'Claimed')
                      : (done ? (isBn ? 'সংগ্রহ' : 'Claim') : (isBn ? 'চলমান' : 'Active')),
                  style: qalbeBnStyle(fontSize: 11.8, fontWeight: FontWeight.w800),
                ),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }

  Widget _buildUpgradesList(bool isDark, bool isBn, QSGameSave save) {
    final items = [
      {
        'id': 'lantern',
        'bn': 'নূর লণ্ঠন প্রভা (অরব ম্যাগনেট)',
        'en': 'Lantern Radiance (Orb Magnet)',
        'level': save.lanternLevel,
        'max': 5,
        'cost': save.lanternLevel * 120,
      },
      {
        'id': 'boots',
        'bn': 'বায়ু-গতি বুট (দৌড় ও রেস স্পিড)',
        'en': 'Zephyr Stride Boots (Speed)',
        'level': save.bootsLevel,
        'max': 5,
        'cost': save.bootsLevel * 140,
      },
      {
        'id': 'shield',
        'bn': 'ফোকাস শিল্ড (+অতিরিক্ত হার্ট)',
        'en': 'Focus Shield (+Extra Heart)',
        'level': save.shieldLevel,
        'max': 3,
        'cost': save.shieldLevel * 180,
      },
    ];

    return Column(
      children: items.map((u) {
        final level = u['level'] as int;
        final max = u['max'] as int;
        final cost = u['cost'] as int;
        final maxed = level >= max;
        final canAfford = save.noorPoints >= cost;

        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(14),
          decoration: qalbeCardDecoration(isDark),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(isBn ? u['bn'] as String : u['en'] as String, style: qalbeBnStyle(fontSize: 13.8, fontWeight: FontWeight.w900)),
                    const SizedBox(height: 4),
                    Text(
                      '${isBn ? 'লেভেল' : 'Level'} ${toBnDigits(level)}/${toBnDigits(max)}',
                      style: qalbeBnStyle(fontSize: 12, fontWeight: FontWeight.w800, color: QalbePalette.emerald),
                    ),
                  ],
                ),
              ),
              ElevatedButton(
                style: ElevatedButton.styleFrom(
                  backgroundColor: maxed ? Colors.grey : QalbePalette.royalBlue,
                  foregroundColor: Colors.white,
                ),
                onPressed: (!maxed && canAfford)
                    ? () {
                        QalbeNativeBridge.playSound('success');
                        QSWorldGameService.updateSave((s) {
                          final id = u['id'] as String;
                          return s.copyWith(
                            noorPoints: s.noorPoints - cost,
                            lanternLevel: id == 'lantern' ? s.lanternLevel + 1 : s.lanternLevel,
                            bootsLevel: id == 'boots' ? s.bootsLevel + 1 : s.bootsLevel,
                            shieldLevel: id == 'shield' ? s.shieldLevel + 1 : s.shieldLevel,
                          );
                        });
                      }
                    : null,
                child: Text(
                  maxed ? (isBn ? 'সর্বোচ্চ' : 'Maxed') : '${toBnDigits(cost)} ${isBn ? 'নূর' : 'Noor'}',
                  style: qalbeBnStyle(fontSize: 12, fontWeight: FontWeight.w800),
                ),
              ),
            ],
          ),
        );
      }).toList(),
    );
  }
}
