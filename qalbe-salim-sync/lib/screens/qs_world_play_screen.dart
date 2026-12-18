import 'dart:async';
import 'dart:math' as math;
import 'package:flutter/material.dart';
import '../services/locale_service.dart';
import '../services/native_bridge.dart';
import '../services/qs_world_game_service.dart';
import '../theme/qalbe_theme.dart';

class QSWorldPlayScreen extends StatefulWidget {
  final String worldId;
  const QSWorldPlayScreen({super.key, required this.worldId});

  @override
  State<QSWorldPlayScreen> createState() => _QSWorldPlayScreenState();
}

class _QSWorldPlayScreenState extends State<QSWorldPlayScreen> {
  QSWorldDef get _world => QSWorldGameService.worlds.firstWhere(
        (w) => w.id == widget.worldId,
        orElse: () => QSWorldGameService.worlds.first,
      );

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = QalbeLocaleService.isBengali;
    final char = QSWorldGameService.activeCharacter;

    return Scaffold(
      backgroundColor: isDark ? QalbePalette.darkBg : QalbePalette.lightBg,
      appBar: AppBar(
        title: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text(
              isBn ? _world.titleBn : _world.titleEn,
              style: qalbeBnStyle(fontWeight: FontWeight.w900, fontSize: 15.5),
            ),
            Text(
              isBn ? '${char.nameBn} · সক্রিয়' : '${char.nameEn} · Active',
              style: qalbeBnStyle(
                fontSize: 10.8,
                fontWeight: FontWeight.w700,
                color: _world.accent,
              ),
            ),
          ],
        ),
        actions: [
          ValueListenableBuilder<QSGameSave>(
            valueListenable: QSWorldGameService.saveNotifier,
            builder: (_, save, __) => Container(
              margin: const EdgeInsets.only(right: 12),
              padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
              decoration: BoxDecoration(
                color: QalbePalette.cyan.withValues(alpha: 0.14),
                borderRadius: BorderRadius.circular(12),
                border: Border.all(color: QalbePalette.cyan.withValues(alpha: 0.35)),
              ),
              child: Row(
                mainAxisSize: MainAxisSize.min,
                children: [
                  const Icon(Icons.auto_awesome_rounded, size: 15, color: QalbePalette.cyan),
                  const SizedBox(width: 4),
                  Text(
                    toBnDigits(save.noorPoints),
                    style: qalbeBnStyle(fontWeight: FontWeight.w900, fontSize: 12.5, color: QalbePalette.cyan),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
      body: SafeArea(
        top: false,
        child: _buildWorldWidget(),
      ),
    );
  }

  Widget _buildWorldWidget() {
    switch (widget.worldId) {
      case 'adventure':
        return _AdventureRunnerGame(character: QSWorldGameService.activeCharacter);
      case 'racing':
        return _RacingGrandPrixGame(character: QSWorldGameService.activeCharacter);
      case 'openworld':
        return _NoorValleyExplorerGame(character: QSWorldGameService.activeCharacter);
      case 'puzzle':
        return const _CrystalSequencePuzzleGame();
      case 'creative':
        return const _SanctuaryCreativeBuilder();
      case 'education':
        return const _CosmosAstronomyLab();
      case 'multiplayer':
      default:
        return const _WordTogetherCoopGame();
    }
  }
}

// Helper: 3D Perspective Projection along horizon track (z: 0.0 horizon -> 1.0 camera)
double _perspectiveX(double width, double laneNorm, double z) {
  final center = width * 0.5;
  final halfRoadWidth = width * (0.09 + 0.41 * z);
  final laneOffset = (laneNorm - 1.0) * 0.68; // -0.68, 0, +0.68
  return center + laneOffset * halfRoadWidth;
}

double _perspectiveY(double height, double z) {
  final horizonY = height * 0.22;
  return horizonY + (height - horizonY) * (z * z * 0.55 + z * 0.45);
}

// ============================================================================
// 1. ADVENTURE WORLD (3D-Perspective Runner + Combo + Particles + Checkpoints)
// ============================================================================
class _RunnerEntity {
  double lane; // 0, 1, 2
  double z; // 0.0 horizon -> 1.0 foreground
  final String kind; // 'orb' | 'relic' | 'trap' | 'heart'
  bool collected = false;
  _RunnerEntity({required this.lane, required this.z, required this.kind});
}

class _BurstParticle {
  double x;
  double y;
  double vx;
  double vy;
  double life;
  final Color color;
  _BurstParticle({
    required this.x,
    required this.y,
    required this.vx,
    required this.vy,
    required this.life,
    required this.color,
  });
}

class _AdventureRunnerGame extends StatefulWidget {
  final QSCharacterDef character;
  const _AdventureRunnerGame({required this.character});

  @override
  State<_AdventureRunnerGame> createState() => _AdventureRunnerGameState();
}

class _AdventureRunnerGameState extends State<_AdventureRunnerGame> with SingleTickerProviderStateMixin {
  late final AnimationController _ticker;
  final math.Random _rng = math.Random();

  int _playerLane = 1;
  int _hearts = 3;
  int _maxHearts = 3;
  int _score = 0;
  int _orbs = 0;
  int _combo = 0;
  double _progress = 0.0;
  double _boostRemaining = 0.0;
  double _invulnTimer = 0.0;
  double _spawnTimer = 0.0;
  double _roadOffset = 0.0;
  bool _paused = false;
  bool _gameOver = false;
  bool _victory = false;
  final List<_RunnerEntity> _entities = [];
  final List<_BurstParticle> _particles = [];
  DateTime _lastFrame = DateTime.now();

  @override
  void initState() {
    super.initState();
    _resetRun();
    _ticker = AnimationController(vsync: this, duration: const Duration(days: 1))
      ..addListener(_onTick)
      ..forward();
  }

  void _resetRun() {
    final save = QSWorldGameService.saveNotifier.value;
    _maxHearts = 3 + widget.character.extraShields + (save.shieldLevel - 1).clamp(0, 2);
    _hearts = _maxHearts;
    _playerLane = 1;
    _score = 0;
    _orbs = 0;
    _combo = 0;
    _progress = 0.0;
    _boostRemaining = 0.0;
    _invulnTimer = 0.0;
    _spawnTimer = 0.0;
    _paused = false;
    _gameOver = false;
    _victory = false;
    _entities.clear();
    _particles.clear();
    _lastFrame = DateTime.now();
  }

  void _spawnBurst(double laneNorm, double z, Color color) {
    for (int i = 0; i < 8; i++) {
      final angle = (i / 8.0) * math.pi * 2;
      _particles.add(_BurstParticle(
        x: laneNorm,
        y: z,
        vx: math.cos(angle) * 0.45,
        vy: math.sin(angle) * 0.35 - 0.15,
        life: 0.45,
        color: color,
      ));
    }
  }

  void _onTick() {
    final now = DateTime.now();
    final dt = (now.difference(_lastFrame).inMicroseconds / 1000000.0).clamp(0.0, 0.05);
    _lastFrame = now;
    if (_paused || _gameOver || _victory || !mounted) return;

    final save = QSWorldGameService.saveNotifier.value;
    final bootMult = 1.0 + (save.bootsLevel - 1) * 0.06;
    final speedBase = (0.46 * widget.character.speedMult * bootMult) + (_progress * 0.24);
    final speed = _boostRemaining > 0 ? speedBase * 1.48 : speedBase;

    if (_boostRemaining > 0) _boostRemaining = (_boostRemaining - dt).clamp(0.0, 10.0);
    if (_invulnTimer > 0) _invulnTimer = (_invulnTimer - dt).clamp(0.0, 5.0);

    _roadOffset = (_roadOffset + speed * dt * 2.4) % 1.0;
    _progress = (_progress + dt * 0.030).clamp(0.0, 1.0);

    _spawnTimer -= dt;
    if (_spawnTimer <= 0) {
      _spawnTimer = _rng.nextDouble() * 0.34 + 0.38;
      final lane = _rng.nextInt(3).toDouble();
      final roll = _rng.nextDouble();
      String kind = 'orb';
      if (roll < 0.28) {
        kind = 'trap';
      } else if (roll < 0.36) {
        kind = 'relic';
      } else if (roll < 0.40 && _hearts < _maxHearts) {
        kind = 'heart';
      }
      _entities.add(_RunnerEntity(lane: lane, z: 0.02, kind: kind));
    }

    final magnetRange = 0.08 * widget.character.magnetMult * (1.0 + (save.lanternLevel - 1) * 0.12);
    for (final e in _entities) {
      e.z += speed * dt;
      if (e.collected) continue;
      final dz = (e.z - 0.85).abs();
      final laneDist = (e.lane - _playerLane).abs();
      final hitRange = e.kind == 'trap' ? 0.068 : (0.078 + magnetRange * 0.38);

      if (dz < hitRange && (laneDist < 0.45 || (e.kind != 'trap' && laneDist <= 1.05 && magnetRange > 0.10))) {
        e.collected = true;
        if (e.kind == 'trap') {
          if (_invulnTimer <= 0 && _boostRemaining <= 0) {
            _hearts -= 1;
            _combo = 0;
            _invulnTimer = 1.2;
            _spawnBurst(e.lane, e.z, const Color(0xFFF43F5E));
            QalbeNativeBridge.vibrate('warning');
            if (_hearts <= 0) {
              _gameOver = true;
              _commitRunReward(completed: false);
            }
          }
        } else if (e.kind == 'heart') {
          _hearts = (_hearts + 1).clamp(1, _maxHearts);
          _spawnBurst(e.lane, e.z, const Color(0xFF10B981));
          QalbeNativeBridge.playSound('success');
        } else if (e.kind == 'relic') {
          _orbs += 3;
          _combo += 1;
          final mult = 1 + (_combo ~/ 5).clamp(0, 3);
          _score += (45 * widget.character.scoreMult * mult).round();
          _spawnBurst(e.lane, e.z, const Color(0xFFF59E0B));
          QalbeNativeBridge.playSound('success');
          QalbeNativeBridge.vibrate('click');
        } else {
          _orbs += 1;
          _combo += 1;
          final mult = 1 + (_combo ~/ 5).clamp(0, 3);
          _score += (15 * widget.character.scoreMult * mult).round();
          _spawnBurst(e.lane, e.z, const Color(0xFF22D3EE));
          QalbeNativeBridge.playSound('click');
        }
      }
    }
    _entities.removeWhere((e) => e.z > 1.12 || e.collected);

    for (final p in _particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    _particles.removeWhere((p) => p.life <= 0);

    if (_progress >= 1.0 && !_gameOver) {
      _victory = true;
      _score += 140;
      QalbeNativeBridge.playSound('success');
      QalbeNativeBridge.vibrate('success');
      _commitRunReward(completed: true);
    }

    setState(() {});
  }

  void _commitRunReward({required bool completed}) {
    final earned = math.max(15, (_score ~/ 4));
    QSWorldGameService.updateSave((s) {
      return s.copyWith(
        noorPoints: s.noorPoints + earned,
        totalOrbs: s.totalOrbs + _orbs,
        bestAdventureScore: math.max(s.bestAdventureScore, _score),
        adventureCompletions: s.adventureCompletions + (completed ? 1 : 0),
        relicsFound: s.relicsFound + (_orbs ~/ 5),
      );
    });
  }

  void _moveLane(int delta) {
    if (_paused || _gameOver || _victory) return;
    final next = (_playerLane + delta).clamp(0, 2);
    if (next != _playerLane) {
      QalbeNativeBridge.playSound('toggle');
      setState(() => _playerLane = next);
    }
  }

  void _triggerBoost() {
    if (_paused || _gameOver || _victory || _boostRemaining > 0) return;
    QalbeNativeBridge.playSound('click');
    QalbeNativeBridge.vibrate('click');
    setState(() => _boostRemaining = 2.0 + widget.character.boostBonusSec);
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isBn = QalbeLocaleService.isBengali;
    final stageLabel = _progress < 0.33
        ? (isBn ? 'অধ্যায় ১ · ভোরের যাত্রা' : 'Stage 1 · Dawn Trail')
        : _progress < 0.66
            ? (isBn ? 'অধ্যায় ২ · নূর সেতু' : 'Stage 2 · Light Bridge')
            : (isBn ? 'অধ্যায় ৩ · শান্তির তোরণ' : 'Stage 3 · Sanctuary Gate');
    final comboMult = 1 + (_combo ~/ 5).clamp(0, 3);

    return Column(
      children: [
        Container(
          margin: const EdgeInsets.fromLTRB(14, 6, 14, 8),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: BoxDecoration(
            gradient: QalbePalette.heroGradient,
            borderRadius: BorderRadius.circular(16),
          ),
          child: Row(
            children: [
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Text(
                          stageLabel,
                          style: qalbeBnStyle(color: const Color(0xFFA5F3FC), fontSize: 11.2, fontWeight: FontWeight.w800),
                        ),
                        if (comboMult > 1) ...[
                          const SizedBox(width: 6),
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 1),
                            decoration: BoxDecoration(
                              color: QalbePalette.softGold,
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Text(
                              'x${toBnDigits(comboMult)}',
                              style: qalbeBnStyle(color: Colors.black, fontSize: 10.5, fontWeight: FontWeight.w900),
                            ),
                          ),
                        ],
                      ],
                    ),
                    const SizedBox(height: 2),
                    Text(
                      '${isBn ? 'হাসানাত/স্কোর' : 'Score'}: ${toBnDigits(_score)} · ${isBn ? 'অরব' : 'Orbs'}: ${toBnDigits(_orbs)}',
                      style: qalbeBnStyle(color: Colors.white, fontSize: 13.5, fontWeight: FontWeight.w900),
                    ),
                  ],
                ),
              ),
              Row(
                children: List.generate(
                  _maxHearts,
                  (i) => Padding(
                    padding: const EdgeInsets.only(left: 3),
                    child: Icon(
                      i < _hearts ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                      color: i < _hearts ? const Color(0xFFF43F5E) : Colors.white38,
                      size: 19,
                    ),
                  ),
                ),
              ),
              const SizedBox(width: 6),
              IconButton(
                visualDensity: VisualDensity.compact,
                icon: Icon(_paused ? Icons.play_arrow_rounded : Icons.pause_rounded, color: Colors.white),
                onPressed: () => setState(() => _paused = !_paused),
              ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: ClipRRect(
            borderRadius: BorderRadius.circular(99),
            child: LinearProgressIndicator(
              value: _progress,
              minHeight: 7,
              backgroundColor: QalbePalette.cyan.withValues(alpha: 0.16),
              valueColor: const AlwaysStoppedAnimation<Color>(QalbePalette.emerald),
            ),
          ),
        ),
        const SizedBox(height: 8),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(22),
              child: GestureDetector(
                onHorizontalDragEnd: (d) {
                  if ((d.primaryVelocity ?? 0) > 120) _moveLane(1);
                  if ((d.primaryVelocity ?? 0) < -120) _moveLane(-1);
                },
                onTapDown: (d) {
                  final w = MediaQuery.of(context).size.width;
                  if (d.globalPosition.dx < w / 2) {
                    _moveLane(-1);
                  } else {
                    _moveLane(1);
                  }
                },
                child: Stack(
                  fit: StackFit.expand,
                  children: [
                    CustomPaint(
                      painter: _RunnerTrackPainter(
                        roadOffset: _roadOffset,
                        playerLane: _playerLane.toDouble(),
                        boostActive: _boostRemaining > 0,
                        invulnActive: _invulnTimer > 0,
                        entities: _entities,
                        particles: _particles,
                        accent: widget.character.accent,
                      ),
                    ),
                    // 3D-scaled Player Hero with Neon Aura Shadow
                    Align(
                      alignment: Alignment(
                        _playerLane == 0 ? -0.58 : (_playerLane == 1 ? 0.0 : 0.58),
                        0.72,
                      ),
                      child: AnimatedContainer(
                        duration: const Duration(milliseconds: 110),
                        width: 72,
                        height: 88,
                        padding: const EdgeInsets.all(4),
                        decoration: BoxDecoration(
                          color: Colors.white.withValues(alpha: _invulnTimer > 0 ? 0.65 : 0.94),
                          borderRadius: BorderRadius.circular(18),
                          border: Border.all(
                            color: _boostRemaining > 0 ? QalbePalette.brightCyan : widget.character.accent,
                            width: _boostRemaining > 0 ? 3.2 : 2.2,
                          ),
                          boxShadow: [
                            BoxShadow(
                              color: (_boostRemaining > 0 ? QalbePalette.brightCyan : widget.character.accent)
                                  .withValues(alpha: 0.55),
                              blurRadius: 18,
                              spreadRadius: 2,
                            ),
                          ],
                        ),
                        child: Image.asset(widget.character.assetPath, fit: BoxFit.contain),
                      ),
                    ),
                    if (_gameOver || _victory)
                      Container(
                        color: const Color(0xCC06111B),
                        padding: const EdgeInsets.all(24),
                        child: Center(
                          child: Container(
                            padding: const EdgeInsets.all(22),
                            decoration: BoxDecoration(
                              color: QalbePalette.darkCard,
                              borderRadius: BorderRadius.circular(24),
                              border: Border.all(
                                color: _victory ? QalbePalette.emerald : QalbePalette.cyan,
                                width: 1.5,
                              ),
                            ),
                            child: Column(
                              mainAxisSize: MainAxisSize.min,
                              children: [
                                Icon(
                                  _victory ? Icons.emoji_events_rounded : Icons.refresh_rounded,
                                  color: _victory ? QalbePalette.softGold : QalbePalette.brightCyan,
                                  size: 46,
                                ),
                                const SizedBox(height: 10),
                                Text(
                                  _victory
                                      ? (isBn ? 'অভিযান সম্পন্ন!' : 'Campaign Completed!')
                                      : (isBn ? 'ফাঁদে পড়ে গেছো' : 'Caught in a Trap'),
                                  style: qalbeBnStyle(color: Colors.white, fontSize: 19, fontWeight: FontWeight.w900),
                                ),
                                const SizedBox(height: 6),
                                Text(
                                  _victory
                                      ? (isBn
                                          ? 'শান্তির তোরণে পৌঁছে +${toBnDigits(math.max(15, _score ~/ 4))} নূর পয়েন্ট অর্জিত!'
                                          : 'Reached Sanctuary Gate and earned +${math.max(15, _score ~/ 4)} Noor Points!')
                                      : (isBn
                                          ? 'চিন্তা নেই, তাওবা করে আবার চেষ্টা করো! (+${toBnDigits(math.max(15, _score ~/ 4))} নূর সংরক্ষিত)'
                                          : 'Do not worry — renew intention and try again!'),
                                  textAlign: TextAlign.center,
                                  style: qalbeBnStyle(color: const Color(0xFFBAE6FD), fontSize: 12.8, height: 1.4),
                                ),
                                const SizedBox(height: 16),
                                ElevatedButton.icon(
                                  style: ElevatedButton.styleFrom(
                                    backgroundColor: _victory ? QalbePalette.emerald : QalbePalette.royalBlue,
                                    foregroundColor: Colors.white,
                                    padding: const EdgeInsets.symmetric(horizontal: 22, vertical: 12),
                                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                                  ),
                                  onPressed: () => setState(_resetRun),
                                  icon: const Icon(Icons.replay_rounded),
                                  label: Text(
                                    isBn ? 'আবার খেলুন' : 'Play Again',
                                    style: qalbeBnStyle(fontWeight: FontWeight.w800),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ),
                      ),
                  ],
                ),
              ),
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 14),
          child: Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: QalbePalette.deepSapphire,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  onPressed: () => _moveLane(-1),
                  icon: const Icon(Icons.arrow_back_rounded),
                  label: Text(isBn ? 'বাম লেন' : 'Left', style: qalbeBnStyle(fontWeight: FontWeight.w800)),
                ),
              ),
              const SizedBox(width: 8),
              ElevatedButton.icon(
                style: ElevatedButton.styleFrom(
                  backgroundColor: _boostRemaining > 0 ? QalbePalette.emerald : QalbePalette.cyan,
                  foregroundColor: Colors.white,
                  padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
                  shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                ),
                onPressed: _triggerBoost,
                icon: const Icon(Icons.flash_on_rounded),
                label: Text(isBn ? 'টার্বো শিল্ড' : 'Boost', style: qalbeBnStyle(fontWeight: FontWeight.w900)),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: QalbePalette.deepSapphire,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                  ),
                  onPressed: () => _moveLane(1),
                  icon: const Icon(Icons.arrow_forward_rounded),
                  label: Text(isBn ? 'ডান লেন' : 'Right', style: qalbeBnStyle(fontWeight: FontWeight.w800)),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _RunnerTrackPainter extends CustomPainter {
  final double roadOffset;
  final double playerLane;
  final bool boostActive;
  final bool invulnActive;
  final List<_RunnerEntity> entities;
  final List<_BurstParticle> particles;
  final Color accent;

  _RunnerTrackPainter({
    required this.roadOffset,
    required this.playerLane,
    required this.boostActive,
    required this.invulnActive,
    required this.entities,
    required this.particles,
    required this.accent,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final horizonY = size.height * 0.22;

    // 1. Starry Horizon Sky
    final skyPaint = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topCenter,
        end: Alignment.bottomCenter,
        colors: [Color(0xFF040D1B), Color(0xFF0B2545), Color(0xFF0E4A66)],
      ).createShader(Rect.fromLTWH(0, 0, size.width, horizonY + 12));
    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, horizonY + 12), skyPaint);

    // Horizon Sanctuary Sun/Noor Dome Glow
    canvas.drawCircle(
      Offset(size.width * 0.5, horizonY),
      size.width * 0.26,
      Paint()
        ..shader = RadialGradient(
          colors: [
            (boostActive ? const Color(0x8822D3EE) : const Color(0x6606B6D4)),
            Colors.transparent,
          ],
        ).createShader(Rect.fromCircle(center: Offset(size.width * 0.5, horizonY), radius: size.width * 0.26)),
    );

    // Distant stylized mountain silhouettes
    final mtnPath = Path()
      ..moveTo(0, horizonY)
      ..lineTo(size.width * 0.18, horizonY - 24)
      ..lineTo(size.width * 0.36, horizonY - 6)
      ..lineTo(size.width * 0.50, horizonY - 30)
      ..lineTo(size.width * 0.68, horizonY - 8)
      ..lineTo(size.width * 0.86, horizonY - 22)
      ..lineTo(size.width, horizonY)
      ..close();
    canvas.drawPath(mtnPath, Paint()..color = const Color(0xFF08223C));

    // 2. Ground Field
    canvas.drawRect(
      Rect.fromLTWH(0, horizonY, size.width, size.height - horizonY),
      Paint()..color = const Color(0xFF061B2E),
    );

    // 3. 3D-Perspective Trapezoid Road Surface
    final topHalf = size.width * 0.11;
    final botHalf = size.width * 0.48;
    final roadPath = Path()
      ..moveTo(size.width * 0.5 - topHalf, horizonY)
      ..lineTo(size.width * 0.5 + topHalf, horizonY)
      ..lineTo(size.width * 0.5 + botHalf, size.height)
      ..lineTo(size.width * 0.5 - botHalf, size.height)
      ..close();
    canvas.drawPath(
      roadPath,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF0D2D4E), Color(0xFF103E68), Color(0xFF0B2F52)],
        ).createShader(Rect.fromLTWH(0, horizonY, size.width, size.height - horizonY)),
    );

    // Neon road edge rails
    final railPaint = Paint()
      ..color = boostActive ? const Color(0xFF22D3EE) : const Color(0xFF0EA5E9)
      ..strokeWidth = 3.0;
    canvas.drawLine(Offset(size.width * 0.5 - topHalf, horizonY), Offset(size.width * 0.5 - botHalf, size.height), railPaint);
    canvas.drawLine(Offset(size.width * 0.5 + topHalf, horizonY), Offset(size.width * 0.5 + botHalf, size.height), railPaint);

    // Perspective dashed lane dividers
    final dashPaint = Paint()..color = Colors.white.withValues(alpha: 0.28);
    for (int laneDiv = 0; laneDiv < 2; laneDiv++) {
      final frac = laneDiv == 0 ? -0.34 : 0.34;
      for (int step = 0; step < 8; step++) {
        final z1 = ((step / 8.0) + roadOffset * 0.125) % 1.0;
        final z2 = (z1 + 0.055).clamp(0.0, 1.0);
        if (z2 <= z1) continue;
        final y1 = _perspectiveY(size.height, z1);
        final y2 = _perspectiveY(size.height, z2);
        final x1 = size.width * 0.5 + frac * size.width * (0.09 + 0.41 * z1);
        final x2 = size.width * 0.5 + frac * size.width * (0.09 + 0.41 * z2);
        dashPaint.strokeWidth = 1.2 + z1 * 2.2;
        canvas.drawLine(Offset(x1, y1), Offset(x2, y2), dashPaint);
      }
    }

    // 4. Perspective Entities sorted back-to-front
    final sorted = List<_RunnerEntity>.from(entities)..sort((a, b) => a.z.compareTo(b.z));
    for (final e in sorted) {
      final scale = (0.35 + e.z * 0.85).clamp(0.3, 1.3);
      final cx = _perspectiveX(size.width, e.lane, e.z);
      final cy = _perspectiveY(size.height, e.z);

      // Ground shadow
      canvas.drawOval(
        Rect.fromCenter(center: Offset(cx, cy + 12 * scale), width: 28 * scale, height: 8 * scale),
        Paint()..color = Colors.black.withValues(alpha: 0.35),
      );

      if (e.kind == 'trap') {
        final h = 22 * scale;
        final w = 18 * scale;
        final trapPath = Path()
          ..moveTo(cx, cy - h)
          ..lineTo(cx + w, cy + h * 0.6)
          ..lineTo(cx - w, cy + h * 0.6)
          ..close();
        canvas.drawPath(trapPath, Paint()..color = const Color(0xFFF43F5E));
        canvas.drawPath(
          trapPath,
          Paint()
            ..color = const Color(0xFFFDA4AF)
            ..style = PaintingStyle.stroke
            ..strokeWidth = 1.6,
        );
      } else if (e.kind == 'relic') {
        canvas.drawCircle(Offset(cx, cy), 20 * scale, Paint()..color = const Color(0x44F59E0B));
        canvas.drawCircle(Offset(cx, cy), 12 * scale, Paint()..color = const Color(0xFFF59E0B));
        canvas.drawCircle(Offset(cx - 3 * scale, cy - 3 * scale), 4 * scale, Paint()..color = Colors.white);
      } else if (e.kind == 'heart') {
        canvas.drawCircle(Offset(cx, cy), 14 * scale, Paint()..color = const Color(0xFF10B981));
        canvas.drawCircle(Offset(cx, cy), 6 * scale, Paint()..color = Colors.white);
      } else {
        canvas.drawCircle(Offset(cx, cy), 15 * scale, Paint()..color = const Color(0x4422D3EE));
        canvas.drawCircle(Offset(cx, cy), 9 * scale, Paint()..color = const Color(0xFF22D3EE));
        canvas.drawCircle(Offset(cx - 2 * scale, cy - 2 * scale), 3 * scale, Paint()..color = Colors.white);
      }
    }

    // 5. Burst particles
    for (final p in particles) {
      final px = _perspectiveX(size.width, p.x, p.y.clamp(0.1, 1.0));
      final py = _perspectiveY(size.height, p.y.clamp(0.1, 1.0));
      canvas.drawCircle(
        Offset(px, py),
        4.5 * (p.life / 0.45),
        Paint()..color = p.color.withValues(alpha: (p.life / 0.45).clamp(0.0, 1.0)),
      );
    }

    // Turbo Speed Lines
    if (boostActive) {
      final sp = Paint()
        ..color = const Color(0x55A5F3FC)
        ..strokeWidth = 2.0;
      for (int i = 0; i < 6; i++) {
        final sx = size.width * ((i + 0.5) / 6.0);
        final sy = ((roadOffset * size.height + i * 95) % size.height);
        canvas.drawLine(Offset(sx, sy), Offset(sx, sy + 42), sp);
      }
    }
  }

  @override
  bool shouldRepaint(covariant _RunnerTrackPainter oldDelegate) => true;
}

// ============================================================================
// 2. RACING WORLD (3D-Perspective Hover-Glider Grand Prix + AI Rivals)
// ============================================================================
class _RacingGrandPrixGame extends StatefulWidget {
  final QSCharacterDef character;
  const _RacingGrandPrixGame({required this.character});

  @override
  State<_RacingGrandPrixGame> createState() => _RacingGrandPrixGameState();
}

class _RacingGrandPrixGameState extends State<_RacingGrandPrixGame> with SingleTickerProviderStateMixin {
  late final AnimationController _ticker;
  double _lane = 1.0;
  int _lap = 1;
  double _lapProgress = 0.0;
  double _speed = 110.0;
  double _boostSec = 0.0;
  double _trackOffset = 0.0;
  final List<double> _rivalProg = [0.12, 0.08, 0.04];
  final List<double> _rivalLanes = [0.25, 1.75, 1.0];
  double _padZ = 0.15;
  int _padLane = 2;
  bool _finished = false;
  DateTime _last = DateTime.now();

  @override
  void initState() {
    super.initState();
    _ticker = AnimationController(vsync: this, duration: const Duration(days: 1))
      ..addListener(_tick)
      ..forward();
  }

  void _reset() {
    _lane = 1.0;
    _lap = 1;
    _lapProgress = 0.0;
    _speed = 110.0;
    _boostSec = 0.0;
    _rivalProg[0] = 0.12;
    _rivalProg[1] = 0.08;
    _rivalProg[2] = 0.04;
    _finished = false;
    _last = DateTime.now();
  }

  void _tick() {
    final now = DateTime.now();
    final dt = (now.difference(_last).inMicroseconds / 1000000.0).clamp(0.0, 0.05);
    _last = now;
    if (_finished || !mounted) return;

    final save = QSWorldGameService.saveNotifier.value;
    final topSpeed = (172.0 * widget.character.speedMult) + (save.bootsLevel * 8.0);
    if (_boostSec > 0) {
      _boostSec = (_boostSec - dt).clamp(0.0, 5.0);
      _speed = topSpeed * 1.38;
    } else {
      _speed = (_speed + dt * 30).clamp(108.0, topSpeed);
    }

    _trackOffset = (_trackOffset + dt * (_speed / 50.0)) % 1.0;
    _padZ += dt * (_speed / 185.0);
    if (_padZ > 0.76 && _padZ < 0.90 && (_lane - _padLane).abs() < 0.48) {
      _boostSec = 1.6 + widget.character.boostBonusSec;
      _padZ = 0.05;
      _padLane = (_padLane + 1) % 3;
      QalbeNativeBridge.playSound('success');
      QalbeNativeBridge.vibrate('click');
    } else if (_padZ > 1.08) {
      _padZ = 0.05;
      _padLane = (_padLane + 2) % 3;
    }

    _lapProgress += dt * (_speed / 1450.0);
    _rivalProg[0] += dt * 0.118;
    _rivalProg[1] += dt * 0.108;
    _rivalProg[2] += dt * 0.098;

    if (_lapProgress >= 1.0) {
      if (_lap < 3) {
        _lap += 1;
        _lapProgress = 0.0;
        QalbeNativeBridge.playSound('toggle');
      } else {
        _lapProgress = 1.0;
        _finished = true;
        QalbeNativeBridge.playSound('success');
        QalbeNativeBridge.vibrate('success');
        QSWorldGameService.updateSave((s) => s.copyWith(
              noorPoints: s.noorPoints + 95,
              racesCompleted: s.racesCompleted + 1,
            ));
      }
    }
    setState(() {});
  }

  int get _rank {
    final total = (_lap - 1) + _lapProgress;
    int pos = 1;
    for (final r in _rivalProg) {
      if (r > total) pos++;
    }
    return pos;
  }

  @override
  void dispose() {
    _ticker.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final isBn = QalbeLocaleService.isBengali;
    return Column(
      children: [
        Container(
          margin: const EdgeInsets.fromLTRB(14, 6, 14, 8),
          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
          decoration: BoxDecoration(
            gradient: QalbePalette.sapphireGradient,
            borderRadius: BorderRadius.circular(16),
          ),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                '${isBn ? 'ল্যাপ' : 'Lap'}: ${toBnDigits(_lap)}/৩',
                style: qalbeBnStyle(color: Colors.white, fontWeight: FontWeight.w900, fontSize: 14),
              ),
              Text(
                '${isBn ? 'অবস্থান' : 'Rank'}: #${toBnDigits(_rank)}',
                style: qalbeBnStyle(color: const Color(0xFFFDE68A), fontWeight: FontWeight.w900, fontSize: 14),
              ),
              Text(
                '${toBnDigits(_speed.round())} km/h',
                style: qalbeBnStyle(color: const Color(0xFFA5F3FC), fontWeight: FontWeight.w800, fontSize: 13),
              ),
            ],
          ),
        ),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(22),
              child: Stack(
                fit: StackFit.expand,
                children: [
                  CustomPaint(
                    painter: _RacingPainter(
                      offset: _trackOffset,
                      padZ: _padZ,
                      padLane: _padLane,
                      rivalLanes: _rivalLanes,
                      rivalProgress: _rivalProg,
                      playerTotal: (_lap - 1) + _lapProgress,
                      boostActive: _boostSec > 0,
                    ),
                  ),
                  Align(
                    alignment: Alignment(-0.56 + (_lane * 0.56), 0.74),
                    child: Container(
                      width: 68,
                      height: 78,
                      padding: const EdgeInsets.all(3),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(16),
                        border: Border.all(
                          color: _boostSec > 0 ? QalbePalette.brightCyan : QalbePalette.royalBlue,
                          width: 3,
                        ),
                        boxShadow: [
                          BoxShadow(
                            color: (_boostSec > 0 ? QalbePalette.brightCyan : QalbePalette.royalBlue)
                                .withValues(alpha: 0.5),
                            blurRadius: 16,
                          ),
                        ],
                      ),
                      child: Image.asset(widget.character.assetPath, fit: BoxFit.contain),
                    ),
                  ),
                  if (_finished)
                    Container(
                      color: const Color(0xCC06111B),
                      child: Center(
                        child: Container(
                          margin: const EdgeInsets.all(24),
                          padding: const EdgeInsets.all(22),
                          decoration: BoxDecoration(
                            color: QalbePalette.darkCard,
                            borderRadius: BorderRadius.circular(22),
                            border: Border.all(color: QalbePalette.emerald, width: 1.5),
                          ),
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              const Icon(Icons.flag_rounded, color: QalbePalette.softGold, size: 46),
                              const SizedBox(height: 10),
                              Text(
                                isBn ? 'বোরাক সার্কিট রেস সম্পন্ন!' : 'Grand Prix Complete!',
                                style: qalbeBnStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.w900),
                              ),
                              const SizedBox(height: 6),
                              Text(
                                isBn
                                    ? 'অবস্থান #${toBnDigits(_rank)} · +৯৫ নূর পয়েন্ট অর্জিত হয়েছে!'
                                    : 'Finished #$_rank · Earned +95 Noor Points!',
                                style: qalbeBnStyle(color: const Color(0xFFBAE6FD), fontSize: 13),
                              ),
                              const SizedBox(height: 14),
                              ElevatedButton.icon(
                                style: ElevatedButton.styleFrom(backgroundColor: QalbePalette.emerald, foregroundColor: Colors.white),
                                onPressed: () => setState(_reset),
                                icon: const Icon(Icons.replay_rounded),
                                label: Text(isBn ? 'আবার রেস করুন' : 'Race Again'),
                              ),
                            ],
                          ),
                        ),
                      ),
                    ),
                ],
              ),
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 10, 16, 14),
          child: Row(
            children: [
              Expanded(
                child: ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: QalbePalette.deepSapphire,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                  onPressed: () => setState(() => _lane = (_lane - 0.5).clamp(0.0, 2.0)),
                  icon: const Icon(Icons.turn_left_rounded),
                  label: Text(isBn ? 'বামে ঘোরান' : 'Steer Left'),
                ),
              ),
              const SizedBox(width: 10),
              Expanded(
                child: ElevatedButton.icon(
                  style: ElevatedButton.styleFrom(
                    backgroundColor: QalbePalette.deepSapphire,
                    foregroundColor: Colors.white,
                    padding: const EdgeInsets.symmetric(vertical: 14),
                  ),
                  onPressed: () => setState(() => _lane = (_lane + 0.5).clamp(0.0, 2.0)),
                  icon: const Icon(Icons.turn_right_rounded),
                  label: Text(isBn ? 'ডানে ঘোরান' : 'Steer Right'),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _RacingPainter extends CustomPainter {
  final double offset;
  final double padZ;
  final int padLane;
  final List<double> rivalLanes;
  final List<double> rivalProgress;
  final double playerTotal;
  final bool boostActive;

  _RacingPainter({
    required this.offset,
    required this.padZ,
    required this.padLane,
    required this.rivalLanes,
    required this.rivalProgress,
    required this.playerTotal,
    required this.boostActive,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final horizonY = size.height * 0.22;
    canvas.drawRect(
      Rect.fromLTWH(0, 0, size.width, horizonY),
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF060E24), Color(0xFF1E1B4B)],
        ).createShader(Rect.fromLTWH(0, 0, size.width, horizonY)),
    );

    canvas.drawRect(
      Rect.fromLTWH(0, horizonY, size.width, size.height - horizonY),
      Paint()..color = const Color(0xFF091534),
    );

    final topHalf = size.width * 0.12;
    final botHalf = size.width * 0.49;
    final circuit = Path()
      ..moveTo(size.width * 0.5 - topHalf, horizonY)
      ..lineTo(size.width * 0.5 + topHalf, horizonY)
      ..lineTo(size.width * 0.5 + botHalf, size.height)
      ..lineTo(size.width * 0.5 - botHalf, size.height)
      ..close();
    canvas.drawPath(
      circuit,
      Paint()
        ..shader = const LinearGradient(
          begin: Alignment.topCenter,
          end: Alignment.bottomCenter,
          colors: [Color(0xFF1E3A8A), Color(0xFF0F294E)],
        ).createShader(Rect.fromLTWH(0, horizonY, size.width, size.height - horizonY)),
    );

    final rail = Paint()
      ..color = boostActive ? const Color(0xFF22D3EE) : const Color(0xFF818CF8)
      ..strokeWidth = 3.2;
    canvas.drawLine(Offset(size.width * 0.5 - topHalf, horizonY), Offset(size.width * 0.5 - botHalf, size.height), rail);
    canvas.drawLine(Offset(size.width * 0.5 + topHalf, horizonY), Offset(size.width * 0.5 + botHalf, size.height), rail);

    // Perspective dashed stripes
    final dash = Paint()..color = Colors.white.withValues(alpha: 0.28);
    for (int d = 0; d < 2; d++) {
      final frac = d == 0 ? -0.34 : 0.34;
      for (int s = 0; s < 8; s++) {
        final z1 = ((s / 8.0) + offset * 0.125) % 1.0;
        final z2 = (z1 + 0.05).clamp(0.0, 1.0);
        if (z2 <= z1) continue;
        final x1 = size.width * 0.5 + frac * size.width * (0.09 + 0.41 * z1);
        final x2 = size.width * 0.5 + frac * size.width * (0.09 + 0.41 * z2);
        dash.strokeWidth = 1.4 + z1 * 2.4;
        canvas.drawLine(Offset(x1, _perspectiveY(size.height, z1)), Offset(x2, _perspectiveY(size.height, z2)), dash);
      }
    }

    // Glowing Nitro Pad with Perspective
    final pScale = (0.35 + padZ * 0.85).clamp(0.3, 1.25);
    final padX = _perspectiveX(size.width, padLane.toDouble(), padZ);
    final padY = _perspectiveY(size.height, padZ);
    canvas.drawRRect(
      RRect.fromRectAndRadius(
        Rect.fromCenter(center: Offset(padX, padY), width: 64 * pScale, height: 24 * pScale),
        Radius.circular(8 * pScale),
      ),
      Paint()..color = const Color(0xFF22D3EE),
    );

    // AI Rival Hover-Gliders
    for (int i = 0; i < rivalProgress.length; i++) {
      final diff = rivalProgress[i] - playerTotal;
      if (diff > -0.1 && diff < 0.72) {
        final z = (0.82 - diff * 1.1).clamp(0.04, 0.96);
        final rs = (0.35 + z * 0.85).clamp(0.3, 1.2);
        final rx = _perspectiveX(size.width, rivalLanes[i], z);
        final ry = _perspectiveY(size.height, z);
        final ship = Path()
          ..moveTo(rx, ry - 18 * rs)
          ..lineTo(rx + 18 * rs, ry + 14 * rs)
          ..lineTo(rx, ry + 8 * rs)
          ..lineTo(rx - 18 * rs, ry + 14 * rs)
          ..close();
        canvas.drawPath(ship, Paint()..color = const Color(0xFFA78BFA));
        canvas.drawCircle(Offset(rx, ry + 12 * rs), 5 * rs, Paint()..color = const Color(0xFF38BDF8));
      }
    }
  }

  @override
  bool shouldRepaint(covariant _RacingPainter oldDelegate) => true;
}

// ============================================================================
// 3. EXPLORATION WORLD (Noor Valley Scenic Map: 6 Relics + 4 Elders)
// ============================================================================
class _NoorValleyExplorerGame extends StatefulWidget {
  final QSCharacterDef character;
  const _NoorValleyExplorerGame({required this.character});

  @override
  State<_NoorValleyExplorerGame> createState() => _NoorValleyExplorerGameState();
}

class _NoorValleyExplorerGameState extends State<_NoorValleyExplorerGame> {
  double _px = 0.5;
  double _py = 0.52;
  final Set<int> _foundRelics = {};
  final Set<int> _metElders = {};
  String? _dialogue;

  static const List<Offset> _relicPos = [
    Offset(0.18, 0.22),
    Offset(0.82, 0.20),
    Offset(0.15, 0.78),
    Offset(0.85, 0.76),
    Offset(0.50, 0.14),
    Offset(0.50, 0.86),
  ];

  static const List<Map<String, dynamic>> _elders = [
    {
      'pos': Offset(0.32, 0.36),
      'bn': 'প্রাজ্ঞ তারিক: সততা ও ধৈর্য দিয়ে প্রতিটি মহৎ কাজ শুরু করো!',
      'en': 'Elder Tariq: Begin every noble journey with sincerity and patience.',
    },
    {
      'pos': Offset(0.70, 0.36),
      'bn': 'উস্তাদ বিলাল: গাছপালা ও প্রকৃতির যত্ন নেওয়া মানুষের বড় আমানত।',
      'en': 'Ustadh Bilal: Caring for trees and nature is a sacred trust.',
    },
    {
      'pos': Offset(0.30, 0.68),
      'bn': 'আলেমা লায়লা: উপকারী জ্ঞান মানুষের মন ও হৃদয় আলোকিত করে।',
      'en': 'Scholar Layla: Beneficial knowledge illuminates heart and mind.',
    },
    {
      'pos': Offset(0.70, 0.68),
      'bn': 'জ্যোতির্বিদ উমর: চাঁদ ও নক্ষত্রের কক্ষপথ আল্লাহর নিখুঁত সৃষ্টি।',
      'en': 'Astronomer Umar: Celestial orbits reveal Allah perfect precision.',
    },
  ];

  void _moveTo(double nx, double ny) {
    final x = nx.clamp(0.08, 0.92);
    final y = ny.clamp(0.08, 0.92);
    final magnet = widget.character.magnetMult;
    final pickupDist = 0.085 * magnet;

    for (int i = 0; i < _relicPos.length; i++) {
      if (!_foundRelics.contains(i) && (Offset(x, y) - _relicPos[i]).distance < pickupDist) {
        _foundRelics.add(i);
        QalbeNativeBridge.playSound('success');
        QalbeNativeBridge.vibrate('click');
        QSWorldGameService.updateSave((s) => s.copyWith(
              noorPoints: s.noorPoints + 25,
              relicsFound: s.relicsFound + 1,
            ));
      }
    }

    for (int i = 0; i < _elders.length; i++) {
      final pos = _elders[i]['pos'] as Offset;
      if ((Offset(x, y) - pos).distance < 0.095) {
        final isNew = _metElders.add(i);
        _dialogue = QalbeLocaleService.isBengali
            ? _elders[i]['bn'] as String
            : _elders[i]['en'] as String;
        if (isNew) {
          QalbeNativeBridge.playSound('click');
          QSWorldGameService.updateSave((s) => s.copyWith(
                noorPoints: s.noorPoints + 35,
                npcsMetCount: math.max(s.npcsMetCount, _metElders.length),
              ));
        }
      }
    }
    setState(() {
      _px = x;
      _py = y;
    });
  }

  @override
  Widget build(BuildContext context) {
    final isBn = QalbeLocaleService.isBengali;
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 8),
          child: Row(
            children: [
              Expanded(
                child: _statChip(
                  isBn ? 'রিলিক: ${toBnDigits(_foundRelics.length)}/৬' : 'Relics: ${_foundRelics.length}/6',
                  QalbePalette.softGold,
                ),
              ),
              const SizedBox(width: 8),
              Expanded(
                child: _statChip(
                  isBn ? 'প্রাজ্ঞ: ${toBnDigits(_metElders.length)}/৪' : 'Elders: ${_metElders.length}/4',
                  QalbePalette.emerald,
                ),
              ),
            ],
          ),
        ),
        if (_dialogue != null)
          Container(
            margin: const EdgeInsets.fromLTRB(16, 0, 16, 8),
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(
              color: QalbePalette.emerald.withValues(alpha: 0.14),
              borderRadius: BorderRadius.circular(14),
              border: Border.all(color: QalbePalette.emerald.withValues(alpha: 0.45)),
            ),
            child: Text(
              _dialogue!,
              style: qalbeBnStyle(fontSize: 12.2, fontWeight: FontWeight.w700),
            ),
          ),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: ClipRRect(
              borderRadius: BorderRadius.circular(22),
              child: LayoutBuilder(
                builder: (ctx, box) => GestureDetector(
                  onTapDown: (d) => _moveTo(
                    d.localPosition.dx / box.maxWidth,
                    d.localPosition.dy / box.maxHeight,
                  ),
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      CustomPaint(
                        painter: _ValleyMapPainter(
                          relics: _relicPos,
                          foundRelics: _foundRelics,
                          elders: _elders.map((e) => e['pos'] as Offset).toList(),
                          metElders: _metElders,
                        ),
                      ),
                      Positioned(
                        left: _px * box.maxWidth - 24,
                        top: _py * box.maxHeight - 28,
                        child: Container(
                          width: 48,
                          height: 56,
                          padding: const EdgeInsets.all(2),
                          decoration: BoxDecoration(
                            color: Colors.white,
                            borderRadius: BorderRadius.circular(12),
                            border: Border.all(color: widget.character.accent, width: 2),
                          ),
                          child: Image.asset(widget.character.assetPath, fit: BoxFit.contain),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 8, 16, 14),
          child: Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              IconButton.filled(onPressed: () => _moveTo(_px - 0.08, _py), icon: const Icon(Icons.arrow_back_rounded)),
              const SizedBox(width: 10),
              IconButton.filled(onPressed: () => _moveTo(_px, _py - 0.08), icon: const Icon(Icons.arrow_upward_rounded)),
              const SizedBox(width: 10),
              IconButton.filled(onPressed: () => _moveTo(_px, _py + 0.08), icon: const Icon(Icons.arrow_downward_rounded)),
              const SizedBox(width: 10),
              IconButton.filled(onPressed: () => _moveTo(_px + 0.08, _py), icon: const Icon(Icons.arrow_forward_rounded)),
            ],
          ),
        ),
      ],
    );
  }

  Widget _statChip(String label, Color color) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
      decoration: BoxDecoration(
        color: color.withValues(alpha: 0.14),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: color.withValues(alpha: 0.35)),
      ),
      child: Text(
        label,
        textAlign: TextAlign.center,
        style: qalbeBnStyle(fontWeight: FontWeight.w900, fontSize: 12.5, color: color),
      ),
    );
  }
}

class _ValleyMapPainter extends CustomPainter {
  final List<Offset> relics;
  final Set<int> foundRelics;
  final List<Offset> elders;
  final Set<int> metElders;

  _ValleyMapPainter({
    required this.relics,
    required this.foundRelics,
    required this.elders,
    required this.metElders,
  });

  @override
  void paint(Canvas canvas, Size size) {
    final bg = Paint()
      ..shader = const LinearGradient(
        begin: Alignment.topLeft,
        end: Alignment.bottomRight,
        colors: [Color(0xFF064E3B), Color(0xFF0F766E), Color(0xFF115E59)],
      ).createShader(Rect.fromLTWH(0, 0, size.width, size.height));
    canvas.drawRect(Rect.fromLTWH(0, 0, size.width, size.height), bg);

    // Courtyard Pathways
    final pathPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.14)
      ..strokeWidth = 24
      ..strokeCap = StrokeCap.round;
    canvas.drawLine(Offset(size.width * 0.5, 0), Offset(size.width * 0.5, size.height), pathPaint);
    canvas.drawLine(Offset(0, size.height * 0.5), Offset(size.width, size.height * 0.5), pathPaint);

    // Central Noor Fountain
    final center = Offset(size.width * 0.5, size.height * 0.5);
    canvas.drawCircle(center, 28, Paint()..color = const Color(0xFF0E7490));
    canvas.drawCircle(center, 18, Paint()..color = const Color(0xFF22D3EE));
    canvas.drawCircle(center, 7, Paint()..color = Colors.white);

    // Scenic Olive Trees in corners
    for (final t in const [Offset(0.10, 0.12), Offset(0.90, 0.12), Offset(0.10, 0.90), Offset(0.90, 0.90)]) {
      final p = Offset(t.dx * size.width, t.dy * size.height);
      canvas.drawCircle(p, 18, Paint()..color = const Color(0xFF047857));
      canvas.drawCircle(Offset(p.dx - 4, p.dy - 4), 10, Paint()..color = const Color(0xFF10B981));
    }

    for (int i = 0; i < relics.length; i++) {
      if (foundRelics.contains(i)) continue;
      final c = Offset(relics[i].dx * size.width, relics[i].dy * size.height);
      canvas.drawCircle(c, 18, Paint()..color = const Color(0x55F59E0B));
      canvas.drawCircle(c, 10, Paint()..color = const Color(0xFFF59E0B));
      canvas.drawCircle(c, 4, Paint()..color = Colors.white);
    }

    for (int i = 0; i < elders.length; i++) {
      final c = Offset(elders[i].dx * size.width, elders[i].dy * size.height);
      final met = metElders.contains(i);
      canvas.drawCircle(c, 19, Paint()..color = met ? const Color(0xFF10B981) : const Color(0xFF38BDF8));
      canvas.drawCircle(c, 9, Paint()..color = Colors.white);
    }
  }

  @override
  bool shouldRepaint(covariant _ValleyMapPainter oldDelegate) => true;
}

// ============================================================================
// 4. PUZZLE WORLD (4-Round Sacred Geometry Crystal Sequence Memory Trial)
// ============================================================================
class _CrystalSequencePuzzleGame extends StatefulWidget {
  const _CrystalSequencePuzzleGame();

  @override
  State<_CrystalSequencePuzzleGame> createState() => _CrystalSequencePuzzleGameState();
}

class _CrystalSequencePuzzleGameState extends State<_CrystalSequencePuzzleGame> {
  final math.Random _rng = math.Random();
  List<int> _sequence = [];
  int _userStep = 0;
  int _round = 1;
  int _litIdx = -1;
  bool _showing = false;
  bool _won = false;
  String _statusBn = 'শুরু করতে নিচের বাটনে ট্যাপ করুন';
  String _statusEn = 'Tap Start Trial to watch crystal pattern';

  static const List<Color> _crystalColors = [
    QalbePalette.cyan,
    QalbePalette.emerald,
    QalbePalette.violet,
    QalbePalette.softGold,
  ];

  Future<void> _startRound(int round) async {
    final len = round + 2;
    _sequence = List.generate(len, (_) => _rng.nextInt(4));
    _userStep = 0;
    _round = round;
    _won = false;
    setState(() {
      _showing = true;
      _statusBn = 'ধাপ ${toBnDigits(round)}/৪ · ক্রমটি মনোযোগ দিয়ে দেখুন...';
      _statusEn = 'Round $round/4 · Watch carefully...';
    });
    for (final idx in _sequence) {
      if (!mounted) return;
      await Future.delayed(const Duration(milliseconds: 240));
      setState(() => _litIdx = idx);
      QalbeNativeBridge.playSound('toggle');
      await Future.delayed(const Duration(milliseconds: 420));
      if (!mounted) return;
      setState(() => _litIdx = -1);
    }
    if (!mounted) return;
    setState(() {
      _showing = false;
      _statusBn = 'এবার একই ক্রমে স্তম্ভগুলোতে ট্যাপ করুন!';
      _statusEn = 'Now repeat the sequence!';
    });
  }

  void _tapPillar(int idx) {
    if (_showing || _sequence.isEmpty || _won) return;
    QalbeNativeBridge.playSound('click');
    setState(() => _litIdx = idx);
    Future.delayed(const Duration(milliseconds: 180), () {
      if (mounted) setState(() => _litIdx = -1);
    });

    if (_sequence[_userStep] == idx) {
      _userStep++;
      if (_userStep >= _sequence.length) {
        if (_round >= 4) {
          QalbeNativeBridge.playSound('success');
          QalbeNativeBridge.vibrate('success');
          setState(() {
            _won = true;
            _statusBn = 'মাশাআল্লাহ! ৪টি ধাপ সম্পন্ন হয়েছে (+৯০ নূর)!';
            _statusEn = 'All 4 rounds cleared (+90 Noor Points)!';
          });
          QSWorldGameService.updateSave((s) => s.copyWith(
                noorPoints: s.noorPoints + 90,
                puzzlesSolved: s.puzzlesSolved + 1,
              ));
        } else {
          QalbeNativeBridge.playSound('success');
          Future.delayed(const Duration(milliseconds: 450), () {
            if (mounted) _startRound(_round + 1);
          });
        }
      }
    } else {
      QalbeNativeBridge.vibrate('warning');
      setState(() {
        _statusBn = 'ক্রমটি মেলেনি! আবার চেষ্টা করুন।';
        _statusEn = 'Pattern mismatch! Try again.';
      });
      Future.delayed(const Duration(milliseconds: 600), () {
        if (mounted) _startRound(_round);
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = QalbeLocaleService.isBengali;

    return Padding(
      padding: const EdgeInsets.all(18),
      child: Column(
        children: [
          Container(
            width: double.infinity,
            padding: const EdgeInsets.all(16),
            decoration: qalbeCardDecoration(isDark, accentBorder: QalbePalette.violet.withValues(alpha: 0.4)),
            child: Column(
              children: [
                Text(
                  isBn ? 'হিকমাহ ক্রিস্টাল মেমোরি ট্রায়াল' : 'Hikmah Crystal Memory Trial',
                  style: qalbeBnStyle(fontSize: 16, fontWeight: FontWeight.w900),
                ),
                const SizedBox(height: 6),
                Text(
                  isBn ? _statusBn : _statusEn,
                  textAlign: TextAlign.center,
                  style: qalbeBnStyle(fontSize: 13, color: QalbePalette.violet, fontWeight: FontWeight.w700),
                ),
              ],
            ),
          ),
          const SizedBox(height: 20),
          Expanded(
            child: GridView.builder(
              itemCount: 4,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 2,
                mainAxisSpacing: 14,
                crossAxisSpacing: 14,
              ),
              itemBuilder: (_, idx) {
                final c = _crystalColors[idx];
                final lit = _litIdx == idx;
                return GestureDetector(
                  onTap: () => _tapPillar(idx),
                  child: AnimatedContainer(
                    duration: const Duration(milliseconds: 140),
                    decoration: BoxDecoration(
                      color: lit ? c : c.withValues(alpha: isDark ? 0.22 : 0.14),
                      borderRadius: BorderRadius.circular(24),
                      border: Border.all(color: c, width: lit ? 3 : 1.5),
                      boxShadow: lit
                          ? [BoxShadow(color: c.withValues(alpha: 0.6), blurRadius: 24)]
                          : null,
                    ),
                    child: Column(
                      mainAxisAlignment: MainAxisAlignment.center,
                      children: [
                        Icon(Icons.diamond_rounded, size: 46, color: lit ? Colors.white : c),
                        const SizedBox(height: 6),
                        Text(
                          '${isBn ? 'স্তম্ভ' : 'Pillar'} ${toBnDigits(idx + 1)}',
                          style: qalbeBnStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w900,
                            color: lit ? Colors.white : (isDark ? Colors.white : c),
                          ),
                        ),
                      ],
                    ),
                  ),
                );
              },
            ),
          ),
          SizedBox(
            width: double.infinity,
            child: ElevatedButton.icon(
              style: ElevatedButton.styleFrom(
                backgroundColor: QalbePalette.violet,
                foregroundColor: Colors.white,
                padding: const EdgeInsets.symmetric(vertical: 14),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
              ),
              onPressed: _showing ? null : () => _startRound(1),
              icon: const Icon(Icons.play_arrow_rounded),
              label: Text(
                isBn ? (_sequence.isEmpty ? 'ট্রায়াল শুরু করুন' : 'নতুন করে শুরু করুন') : 'Start / Restart Trial',
                style: qalbeBnStyle(fontWeight: FontWeight.w900),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ============================================================================
// 5. CREATIVE WORLD (Noor Courtyard Builder + Save)
// ============================================================================
class _SanctuaryCreativeBuilder extends StatefulWidget {
  const _SanctuaryCreativeBuilder();

  @override
  State<_SanctuaryCreativeBuilder> createState() => _SanctuaryCreativeBuilderState();
}

class _SanctuaryCreativeBuilderState extends State<_SanctuaryCreativeBuilder> {
  String _selectedKind = 'arch';
  int _selectedColor = 0xFF059669;

  static const List<Map<String, dynamic>> _tools = [
    {'id': 'arch', 'bn': 'খিলান', 'en': 'Arch', 'icon': Icons.account_balance_rounded},
    {'id': 'fountain', 'bn': 'ফোয়ারা', 'en': 'Fountain', 'icon': Icons.water_drop_rounded},
    {'id': 'tree', 'bn': 'জলপাই গাছ', 'en': 'Olive Tree', 'icon': Icons.park_rounded},
    {'id': 'lantern', 'bn': 'লণ্ঠন', 'en': 'Lantern', 'icon': Icons.lightbulb_rounded},
    {'id': 'pavilion', 'bn': 'মণ্ডপ', 'en': 'Pavilion', 'icon': Icons.mosque_rounded},
  ];

  static const List<int> _paletteColors = [
    0xFF059669,
    0xFF06B6D4,
    0xFF1D4ED8,
    0xFF7C3AED,
    0xFFD97706,
  ];

  void _addItem(double x, double y) {
    QalbeNativeBridge.playSound('click');
    QSWorldGameService.updateSave((s) {
      final list = List<QSCreativeItem>.from(s.creativeItems)
        ..add(QSCreativeItem(kind: _selectedKind, x: x, y: y, colorValue: _selectedColor));
      return s.copyWith(
        creativeItems: list,
        noorPoints: s.noorPoints + 5,
      );
    });
  }

  void _undo() {
    QSWorldGameService.updateSave((s) {
      if (s.creativeItems.isEmpty) return s;
      final list = List<QSCreativeItem>.from(s.creativeItems)..removeLast();
      return s.copyWith(creativeItems: list);
    });
  }

  @override
  Widget build(BuildContext context) {
    final isBn = QalbeLocaleService.isBengali;
    return ValueListenableBuilder<QSGameSave>(
      valueListenable: QSWorldGameService.saveNotifier,
      builder: (_, save, __) => Column(
        children: [
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 8, 16, 6),
            child: Row(
              children: [
                Expanded(
                  child: Text(
                    isBn
                        ? 'নূর উদ্যান সাজাতে নিচের টুল বেছে বাগানে ট্যাপ করুন (${toBnDigits(save.creativeItems.length)}টি স্থাপনা)'
                        : 'Pick a tool & tap courtyard to build (${save.creativeItems.length} placed)',
                    style: qalbeBnStyle(fontSize: 12.2, fontWeight: FontWeight.w700),
                  ),
                ),
                IconButton(
                  tooltip: 'Undo',
                  onPressed: _undo,
                  icon: const Icon(Icons.undo_rounded),
                ),
              ],
            ),
          ),
          SingleChildScrollView(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 14),
            child: Row(
              children: _tools.map((t) {
                final active = _selectedKind == t['id'];
                return Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    selected: active,
                    label: Text(isBn ? t['bn'] as String : t['en'] as String, style: qalbeBnStyle(fontSize: 12, fontWeight: FontWeight.w800)),
                    avatar: Icon(t['icon'] as IconData, size: 16),
                    onSelected: (_) => setState(() => _selectedKind = t['id'] as String),
                  ),
                );
              }).toList(),
            ),
          ),
          const SizedBox(height: 6),
          Row(
            mainAxisAlignment: MainAxisAlignment.center,
            children: _paletteColors.map((hex) {
              final active = _selectedColor == hex;
              return GestureDetector(
                onTap: () => setState(() => _selectedColor = hex),
                child: Container(
                  width: 28,
                  height: 28,
                  margin: const EdgeInsets.symmetric(horizontal: 5),
                  decoration: BoxDecoration(
                    color: Color(hex),
                    shape: BoxShape.circle,
                    border: Border.all(color: active ? Colors.white : Colors.transparent, width: 2.5),
                  ),
                ),
              );
            }).toList(),
          ),
          const SizedBox(height: 8),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(14, 0, 14, 14),
              child: ClipRRect(
                borderRadius: BorderRadius.circular(22),
                child: LayoutBuilder(
                  builder: (_, box) => GestureDetector(
                    onTapDown: (d) => _addItem(
                      d.localPosition.dx / box.maxWidth,
                      d.localPosition.dy / box.maxHeight,
                    ),
                    child: Container(
                      decoration: const BoxDecoration(
                        gradient: LinearGradient(
                          begin: Alignment.topCenter,
                          end: Alignment.bottomCenter,
                          colors: [Color(0xFF0B3A3D), Color(0xFF065F46)],
                        ),
                      ),
                      child: Stack(
                        fit: StackFit.expand,
                        children: save.creativeItems.map((item) {
                          final tool = _tools.firstWhere(
                            (e) => e['id'] == item.kind,
                            orElse: () => _tools.first,
                          );
                          return Positioned(
                            left: item.x * box.maxWidth - 20,
                            top: item.y * box.maxHeight - 20,
                            child: Container(
                              width: 40,
                              height: 40,
                              decoration: BoxDecoration(
                                color: Color(item.colorValue),
                                borderRadius: BorderRadius.circular(12),
                                border: Border.all(color: Colors.white70, width: 1.4),
                              ),
                              child: Icon(tool['icon'] as IconData, color: Colors.white, size: 22),
                            ),
                          );
                        }).toList(),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ============================================================================
// 6. EDUCATIONAL DISCOVERY (Live Animated Solar System + Quranic Reflections)
// ============================================================================
class _CosmosAstronomyLab extends StatefulWidget {
  const _CosmosAstronomyLab();

  @override
  State<_CosmosAstronomyLab> createState() => _CosmosAstronomyLabState();
}

class _CosmosAstronomyLabState extends State<_CosmosAstronomyLab> with SingleTickerProviderStateMixin {
  late final AnimationController _orbitCtrl;
  QSCosmosNode _selected = QSWorldGameService.cosmosNodes.first;

  @override
  void initState() {
    super.initState();
    _orbitCtrl = AnimationController(vsync: this, duration: const Duration(seconds: 18))..repeat();
  }

  @override
  void dispose() {
    _orbitCtrl.dispose();
    super.dispose();
  }

  void _selectPlanet(QSCosmosNode node) {
    QalbeNativeBridge.playSound('click');
    setState(() => _selected = node);
    QSWorldGameService.updateSave((s) {
      if (s.discoveredCosmos.contains(node.id)) return s;
      return s.copyWith(
        discoveredCosmos: [...s.discoveredCosmos, node.id],
        noorPoints: s.noorPoints + 20,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = QalbeLocaleService.isBengali;

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 8, 16, 24),
      children: [
        Container(
          height: 230,
          decoration: BoxDecoration(
            color: const Color(0xFF040D1B),
            borderRadius: BorderRadius.circular(22),
            border: Border.all(color: QalbePalette.cyan.withValues(alpha: 0.35)),
          ),
          child: AnimatedBuilder(
            animation: _orbitCtrl,
            builder: (_, __) => CustomPaint(
              painter: _SolarSystemPainter(
                t: _orbitCtrl.value * 2 * math.pi,
                selectedId: _selected.id,
              ),
            ),
          ),
        ),
        const SizedBox(height: 12),
        SingleChildScrollView(
          scrollDirection: Axis.horizontal,
          child: Row(
            children: QSWorldGameService.cosmosNodes.map((node) {
              final active = node.id == _selected.id;
              return Padding(
                padding: const EdgeInsets.only(right: 8),
                child: ChoiceChip(
                  selected: active,
                  label: Text(
                    isBn ? node.nameBn : node.nameEn,
                    style: qalbeBnStyle(fontSize: 12, fontWeight: FontWeight.w800),
                  ),
                  onSelected: (_) => _selectPlanet(node),
                ),
              );
            }).toList(),
          ),
        ),
        const SizedBox(height: 12),
        Container(
          padding: const EdgeInsets.all(16),
          decoration: qalbeCardDecoration(isDark, accentBorder: _selected.color.withValues(alpha: 0.45)),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                mainAxisAlignment: MainAxisAlignment.spaceBetween,
                children: [
                  Expanded(
                    child: Text(
                      isBn ? _selected.nameBn : _selected.nameEn,
                      style: qalbeBnStyle(fontSize: 16.5, fontWeight: FontWeight.w900),
                    ),
                  ),
                  Text(
                    _selected.arabic,
                    style: qalbeArabicStyle(fontSize: 20, color: _selected.color),
                  ),
                ],
              ),
              const SizedBox(height: 4),
              Text(
                isBn ? _selected.categoryBn : _selected.categoryEn,
                style: qalbeBnStyle(fontSize: 12, fontWeight: FontWeight.w700, color: _selected.color),
              ),
              const SizedBox(height: 10),
              Container(
                width: double.infinity,
                padding: const EdgeInsets.all(12),
                decoration: BoxDecoration(
                  color: QalbePalette.emerald.withValues(alpha: isDark ? 0.16 : 0.08),
                  borderRadius: BorderRadius.circular(14),
                ),
                child: Text(
                  isBn ? _selected.ayahRefBn : _selected.ayahRefEn,
                  style: qalbeBnStyle(fontSize: 12.6, height: 1.4, fontWeight: FontWeight.w700),
                ),
              ),
              const SizedBox(height: 10),
              Text(
                isBn ? _selected.metricsBn : _selected.metricsEn,
                style: qalbeBnStyle(fontSize: 11.8, fontWeight: FontWeight.w800, color: QalbePalette.cyan),
              ),
              const SizedBox(height: 6),
              Text(
                isBn ? _selected.factBn : _selected.factEn,
                style: qalbeBnStyle(fontSize: 12.8, height: 1.45),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _SolarSystemPainter extends CustomPainter {
  final double t;
  final String selectedId;
  _SolarSystemPainter({required this.t, required this.selectedId});

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final maxR = math.min(size.width, size.height) * 0.44;
    final orbitPaint = Paint()
      ..color = Colors.white.withValues(alpha: 0.14)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1;

    for (final node in QSWorldGameService.cosmosNodes) {
      if (node.orbitFraction > 0) {
        canvas.drawCircle(center, maxR * node.orbitFraction, orbitPaint);
      }
      final angle = t * node.speed + (node.orbitFraction * 6);
      final pos = node.orbitFraction == 0
          ? center
          : Offset(
              center.dx + math.cos(angle) * maxR * node.orbitFraction,
              center.dy + math.sin(angle) * maxR * node.orbitFraction,
            );
      if (node.id == selectedId) {
        canvas.drawCircle(pos, node.radius + 5, Paint()..color = Colors.white.withValues(alpha: 0.35));
      }
      canvas.drawCircle(pos, node.radius, Paint()..color = node.color);
    }
  }

  @override
  bool shouldRepaint(covariant _SolarSystemPainter oldDelegate) => true;
}

// ============================================================================
// 7. WORD GAME TOGETHER & LOCAL CO-OP STAGING
// ============================================================================
class _WordTogetherCoopGame extends StatefulWidget {
  const _WordTogetherCoopGame();

  @override
  State<_WordTogetherCoopGame> createState() => _WordTogetherCoopGameState();
}

class _WordTogetherCoopGameState extends State<_WordTogetherCoopGame> {
  int _index = 0;
  late List<String> _pool;
  final List<int> _pickedIndices = [];
  bool _solved = false;

  @override
  void initState() {
    super.initState();
    _loadWord(0);
  }

  void _loadWord(int idx) {
    _index = idx % QSWorldGameService.wordChallenges.length;
    final word = QSWorldGameService.wordChallenges[_index].answer;
    final chars = word.split('')..shuffle(math.Random(idx + 7));
    _pool = chars;
    _pickedIndices.clear();
    _solved = false;
  }

  String get _currentGuess => _pickedIndices.map((i) => _pool[i]).join();

  void _pickTile(int poolIdx) {
    if (_solved || _pickedIndices.contains(poolIdx)) return;
    QalbeNativeBridge.playSound('click');
    setState(() {
      _pickedIndices.add(poolIdx);
      final target = QSWorldGameService.wordChallenges[_index].answer;
      if (_currentGuess == target) {
        _solved = true;
        QalbeNativeBridge.playSound('success');
        QalbeNativeBridge.vibrate('success');
        QSWorldGameService.updateSave((s) => s.copyWith(
              noorPoints: s.noorPoints + 45,
              wordsSolved: s.wordsSolved + 1,
            ));
      }
    });
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final isBn = QalbeLocaleService.isBengali;
    final ch = QSWorldGameService.wordChallenges[_index];

    return ListView(
      padding: const EdgeInsets.all(18),
      children: [
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            gradient: QalbePalette.violetBtnGradient,
            borderRadius: BorderRadius.circular(20),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                isBn ? 'ওয়ার্ড গেম টুগেদার (বন্ধু ও পরিবারের সাথে খেলুন)' : 'Word Game Together (Family & Friends Co-Op)',
                style: qalbeBnStyle(color: Colors.white, fontSize: 15.5, fontWeight: FontWeight.w900),
              ),
              const SizedBox(height: 4),
              Text(
                isBn
                    ? 'রুম কোড: QS-৩১-NOOR · পালাক্রমে অক্ষর মিলিয়ে অর্থপূর্ণ শব্দ বানান'
                    : 'Local Room: QS-31-NOOR · Take turns assembling wisdom words',
                style: qalbeBnStyle(color: const Color(0xFFE0E7FF), fontSize: 12),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16),
        Container(
          padding: const EdgeInsets.all(18),
          decoration: qalbeCardDecoration(isDark, accentBorder: QalbePalette.cyan.withValues(alpha: 0.4)),
          child: Column(
            children: [
              Text(
                isBn ? 'ইঙ্গিত: ${ch.hintBn}' : 'Hint: ${ch.hintEn}',
                textAlign: TextAlign.center,
                style: qalbeBnStyle(fontSize: 13.5, fontWeight: FontWeight.w800),
              ),
              const SizedBox(height: 16),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: List.generate(ch.answer.length, (slotIdx) {
                  final filled = slotIdx < _pickedIndices.length ? _pool[_pickedIndices[slotIdx]] : '';
                  return Container(
                    width: 44,
                    height: 48,
                    alignment: Alignment.center,
                    decoration: BoxDecoration(
                      color: _solved
                          ? QalbePalette.emerald.withValues(alpha: 0.22)
                          : (isDark ? QalbePalette.darkBg : const Color(0xFFF1F5F9)),
                      borderRadius: BorderRadius.circular(12),
                      border: Border.all(
                        color: _solved ? QalbePalette.emerald : QalbePalette.royalBlue,
                        width: 1.6,
                      ),
                    ),
                    child: Text(
                      filled,
                      style: qalbeBnStyle(fontSize: 20, fontWeight: FontWeight.w900),
                    ),
                  );
                }),
              ),
              const SizedBox(height: 18),
              Wrap(
                spacing: 10,
                runSpacing: 10,
                children: List.generate(_pool.length, (idx) {
                  final used = _pickedIndices.contains(idx);
                  return GestureDetector(
                    onTap: () => _pickTile(idx),
                    child: Container(
                      width: 48,
                      height: 48,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        gradient: used ? null : QalbePalette.primaryBtnGradient,
                        color: used ? Colors.grey.withValues(alpha: 0.2) : null,
                        borderRadius: BorderRadius.circular(14),
                      ),
                      child: Text(
                        _pool[idx],
                        style: qalbeBnStyle(
                          fontSize: 19,
                          fontWeight: FontWeight.w900,
                          color: used ? Colors.grey : Colors.white,
                        ),
                      ),
                    ),
                  );
                }),
              ),
              const SizedBox(height: 16),
              Row(
                mainAxisAlignment: MainAxisAlignment.center,
                children: [
                  OutlinedButton.icon(
                    onPressed: () => setState(() {
                      _pickedIndices.clear();
                      _solved = false;
                    }),
                    icon: const Icon(Icons.backspace_outlined, size: 18),
                    label: Text(isBn ? 'মুছুন' : 'Clear', style: qalbeBnStyle(fontWeight: FontWeight.w800)),
                  ),
                  const SizedBox(width: 10),
                  ElevatedButton.icon(
                    style: ElevatedButton.styleFrom(backgroundColor: QalbePalette.emerald, foregroundColor: Colors.white),
                    onPressed: () => setState(() => _loadWord(_index + 1)),
                    icon: const Icon(Icons.arrow_forward_rounded, size: 18),
                    label: Text(isBn ? 'পরবর্তী শব্দ' : 'Next Word', style: qalbeBnStyle(fontWeight: FontWeight.w800)),
                  ),
                ],
              ),
              if (_solved) ...[
                const SizedBox(height: 14),
                Container(
                  padding: const EdgeInsets.all(12),
                  decoration: BoxDecoration(
                    color: QalbePalette.emerald.withValues(alpha: 0.14),
                    borderRadius: BorderRadius.circular(14),
                  ),
                  child: Text(
                    isBn
                        ? 'সঠিক! ${ch.meaningBn} (+৪৫ নূর পয়েন্ট)'
                        : 'Solved! ${ch.meaningEn} (+45 Noor Points)',
                    textAlign: TextAlign.center,
                    style: qalbeBnStyle(fontSize: 13, fontWeight: FontWeight.w800, color: QalbePalette.emerald),
                  ),
                ),
              ],
            ],
          ),
        ),
      ],
    );
  }
}
