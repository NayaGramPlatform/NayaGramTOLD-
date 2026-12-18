import React from 'react';
import {
  Activity,
  Award,
  Backpack,
  Check,
  Compass,
  Cpu,
  Flame,
  Gamepad2,
  Globe2,
  Info,
  Mic,
  RotateCcw,
  Shield,
  Sparkles,
  Trophy,
  UserCheck,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import {
  AccessoryId,
  CameraMode,
  CharacterId,
  GameModeId,
  GraphicsQuality,
  OutfitThemeId,
  PlayerSaveState,
} from '../types';
import {
  getLevelFromPoints,
  QS_ACHIEVEMENTS,
  QS_CHARACTERS,
  QS_INVENTORY_ITEMS,
  QS_OUTFITS,
  QS_QUESTS,
  QS_UPGRADES,
  QS_WORLDS,
  toBnNumber,
} from '../storage/gameSave';

export type HubOverlayTab = 'none' | 'worlds' | 'characters' | 'quests' | 'settings';

export const QS_ACCESSORIES: { id: AccessoryId; bn: string; en: string }[] = [
  { id: 'climbing_hook', bn: 'ক্লাইম্বিং রোপ ও হুক', en: 'Climbing Hook' },
  { id: 'compass', bn: 'রিস্ট কম্পাস', en: 'Wrist Compass' },
  { id: 'holo_visor', bn: 'হোলো-স্ক্যান ভাইজর', en: 'Holo-Visor' },
  { id: 'satchel', bn: 'অভিযাত্রীর ঝোলা', en: 'Explorer Satchel' },
  { id: 'cape_clasp', bn: 'ধাতব ক্লোক ব্রোচ', en: 'Silver Clasp' },
  { id: 'none', bn: 'সাধারণ (কোনোটি নয়)', en: 'Minimalist' },
];

interface QSHubMenusProps {
  activeOverlay: HubOverlayTab;
  save: PlayerSaveState;
  activeMode: GameModeId;
  onClose: () => void;
  onSelectMode: (mode: GameModeId) => void;
  onSelectCharacter: (charId: CharacterId) => void;
  onSelectOutfit: (outfitId: OutfitThemeId) => void;
  onSelectAccessory: (acc: AccessoryId) => void;
  onPurchaseUpgrade: (upgradeId: 'lantern' | 'boots' | 'shield') => void;
  onClaimQuest: (questId: string, reward: number) => void;
  onUpdateSettings: (patch: Partial<PlayerSaveState>) => void;
  onResetSave: () => void;
}

export const QSHubMenus: React.FC<QSHubMenusProps> = ({
  activeOverlay,
  save,
  activeMode,
  onClose,
  onSelectMode,
  onSelectCharacter,
  onSelectOutfit,
  onSelectAccessory,
  onPurchaseUpgrade,
  onClaimQuest,
  onUpdateSettings,
  onResetSave,
}) => {
  if (activeOverlay === 'none') return null;

  const isBn = save.language === 'bn';
  const fmt = (n: number | string) => (isBn ? toBnNumber(n) : String(n));
  const levelInfo = getLevelFromPoints(save.noorPoints);

  const getQuestCurrent = (questId: string): number => {
    switch (questId) {
      case 'q_noor_150':
        return Math.min(150, save.noorPoints);
      case 'q_adventure_clear':
        return save.adventureCompletions;
      case 'q_openworld_elders':
        return save.npcMet.length;
      case 'q_cast_reunion':
        return save.alliesMet.length;
      case 'q_racing_lap':
        return save.racesCompleted;
      case 'q_puzzle_master':
        return save.puzzlesSolved;
      case 'q_creative_builder':
        return save.creativeStructures.length;
      default:
        return save.questProgress[questId] ?? 0;
    }
  };

  return (
    <div
      className="fixed inset-x-0 bottom-0 top-14 z-30 flex items-center justify-center bg-[#040E1F]/90 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative flex max-h-[86dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-cyan-400/35 bg-[#07162E] text-slate-100 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-700/80 bg-[#0A1F40] px-5 py-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-cyan-500 to-violet-600 text-white">
              {activeOverlay === 'worlds' && <Globe2 className="h-5 w-5" />}
              {activeOverlay === 'characters' && <UserCheck className="h-5 w-5" />}
              {activeOverlay === 'quests' && <Trophy className="h-5 w-5" />}
              {activeOverlay === 'settings' && <Cpu className="h-5 w-5" />}
            </div>
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
                {activeOverlay === 'worlds' &&
                  (isBn ? 'QS ASTRAVA · ৭টি ৩ডি ওয়ার্ল্ড' : 'QS ASTRAVA · 7 Playable Realms')}
                {activeOverlay === 'characters' &&
                  (isBn
                    ? '৫টি মূল ৩ডি চরিত্র, ইনভেন্টরি ও গিয়ার'
                    : '5 Original 3D Heroes, Inventory & Gear')}
                {activeOverlay === 'quests' &&
                  (isBn ? 'মিশন, প্রোফাইল ও অর্জন' : 'Missions, Player Profile & Achievements')}
                {activeOverlay === 'settings' &&
                  (isBn ? 'সেটিংস, অডিও ও QS ASTRAVA সম্পর্কে' : 'Settings, Audio & About QS ASTRAVA')}
              </h2>
              <p className="text-xs text-cyan-300/90 tabular-nums">
                {isBn
                  ? `QS ASTRAVA · লেভেল ${fmt(levelInfo.level)} · এনার্জি পয়েন্ট: ${fmt(save.noorPoints)}`
                  : `QS ASTRAVA · Level ${levelInfo.level} · Energy Points: ${save.noorPoints}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border border-slate-600/80 bg-[#0E2954] text-slate-200 transition-colors hover:border-cyan-400 hover:text-white"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeOverlay === 'worlds' && (
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {QS_WORLDS.map((w) => {
                const isActive = activeMode === w.id;
                return (
                  <div
                    key={w.id}
                    className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                      w.featured ? 'sm:col-span-2 lg:col-span-3' : ''
                    } ${
                      isActive
                        ? 'border-cyan-400 bg-[#0C2752]'
                        : 'border-slate-700/90 bg-[#0A1D3D] hover:border-cyan-500/60'
                    }`}
                  >
                    <div>
                      <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-cyan-300">
                        <span>{isBn ? w.badgeBn : w.badgeEn}</span>
                        <span className="text-emerald-300">{isBn ? w.statusBn : w.statusEn}</span>
                      </div>
                      <h3 className="text-base font-extrabold text-white">
                        {isBn ? w.titleBn : w.titleEn}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {isBn ? w.subtitleBn : w.subtitleEn}
                      </p>
                      <p className="mt-2.5 rounded-lg bg-[#061329] px-2.5 py-2 text-[11px] text-cyan-100/85">
                        {isBn ? w.controlsHintBn : w.controlsHintEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectMode(w.id);
                        onClose();
                      }}
                      className={`mt-4 flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-extrabold transition-colors ${
                        isActive
                          ? 'bg-emerald-600 text-white hover:bg-emerald-500'
                          : 'bg-gradient-to-r from-blue-600 via-cyan-600 to-violet-600 text-white hover:opacity-95'
                      }`}
                    >
                      <Gamepad2 className="h-4 w-4" />
                      {isActive
                        ? isBn
                          ? 'বর্তমান ওয়ার্ল্ডে ফিরুন'
                          : 'Resume Active Realm'
                        : isBn
                          ? 'প্রবেশ করুন'
                          : 'Enter Realm'}
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          {activeOverlay === 'characters' && (
            <div className="space-y-6">
              <div>
                <h3 className="mb-3 text-sm font-bold text-cyan-300">
                  {isBn
                    ? 'QS ASTRAVA-এর ৫টি মূল ৩ডি চরিত্র (Rayan, Aira, Zayn, Mira, Nabil)'
                    : 'Select 3D Hero Character (Rayan, Aira, Zayn, Mira, Nabil)'}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {QS_CHARACTERS.map((char) => {
                    const selected = save.selectedCharacter === char.id;
                    return (
                      <button
                        key={char.id}
                        type="button"
                        onClick={() => onSelectCharacter(char.id)}
                        className={`flex cursor-pointer flex-col justify-between rounded-xl border p-4 text-left transition-colors ${
                          selected
                            ? 'border-cyan-400 bg-[#0E2C59]'
                            : 'border-slate-700/80 bg-[#091B38] hover:border-slate-500'
                        }`}
                      >
                        <div className="flex gap-3">
                          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-[#0B2552] to-[#083B4A] font-display text-xl font-extrabold text-cyan-200">
                            {char.codeName.slice(0, 2)}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-base font-extrabold text-white">
                                {isBn ? char.nameBn : char.nameEn}
                              </span>
                              {selected && (
                                <span className="flex items-center gap-1 rounded-md bg-emerald-600/90 px-2 py-0.5 text-[11px] font-bold text-white">
                                  <Check className="h-3 w-3" />
                                  {isBn ? 'নির্বাচিত' : 'Active'}
                                </span>
                              )}
                            </div>
                            <div className="mt-0.5 text-xs font-semibold text-cyan-300">
                              {isBn ? char.roleBn : char.roleEn} ·{' '}
                              <span className="text-emerald-300">
                                {isBn ? char.originBn : char.originEn}
                              </span>
                            </div>
                            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                              {isBn ? char.backstoryBn : char.backstoryEn}
                            </p>
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-2 rounded-lg bg-[#061329] px-3 py-1.5 text-xs font-semibold text-emerald-300">
                          <Sparkles className="h-3.5 w-3.5 shrink-0" />
                          {isBn ? char.abilityBn : char.abilityEn}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-cyan-300">
                  {isBn ? 'পোশাকের রঙ থিম' : 'Outfit Palette'}
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
                  {QS_OUTFITS.map((out) => {
                    const active = save.selectedOutfit === out.id;
                    return (
                      <button
                        key={out.id}
                        type="button"
                        onClick={() => onSelectOutfit(out.id)}
                        className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border p-3 transition-colors ${
                          active
                            ? 'border-cyan-400 bg-[#0E2C59]'
                            : 'border-slate-700 bg-[#091B38] hover:border-slate-500'
                        }`}
                      >
                        <div
                          className="h-9 w-9 rounded-full ring-2 ring-white/30"
                          style={{ background: out.cssSwatch }}
                        />
                        <span className="text-center text-[11px] font-bold text-slate-100">
                          {isBn ? out.labelBn : out.labelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-cyan-300">
                  {isBn ? 'অতিরিক্ত অ্যাক্সেসরি' : 'Explorer Accessories'}
                </h3>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                  {QS_ACCESSORIES.map((acc) => {
                    const active = save.selectedAccessory === acc.id;
                    return (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => onSelectAccessory(acc.id)}
                        className={`min-h-[44px] cursor-pointer rounded-xl border px-3 py-2.5 text-xs font-bold transition-colors ${
                          active
                            ? 'border-cyan-400 bg-blue-700 text-white'
                            : 'border-slate-700 bg-[#091B38] text-slate-200 hover:border-slate-500'
                        }`}
                      >
                        {isBn ? acc.bn : acc.en}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-cyan-300">
                  <Backpack className="h-4 w-4" />
                  {isBn ? 'ইনভেন্টরি ও সরঞ্জাম' : 'Astrava Explorer Inventory'}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {QS_INVENTORY_ITEMS.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-slate-700 bg-[#091B38] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-white">
                          {isBn ? item.nameBn : item.nameEn}
                        </span>
                        <span className="text-[11px] font-bold text-emerald-300">
                          {isBn ? item.categoryBn : item.categoryEn}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-300">
                        {isBn ? item.descBn : item.descEn}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-cyan-300">
                  {isBn ? 'গিয়ার আপগ্রেড' : 'Equipment & Ability Upgrades'}
                </h3>
                <div className="grid gap-3 sm:grid-cols-3">
                  {QS_UPGRADES.map((up) => {
                    const curLvl = save.upgrades[up.id];
                    const maxed = curLvl >= up.maxLevel;
                    const cost = up.baseCost * curLvl;
                    const canAfford = save.noorPoints >= cost;
                    return (
                      <div
                        key={up.id}
                        className="flex flex-col justify-between rounded-xl border border-slate-700 bg-[#091B38] p-4"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span className="flex items-center gap-1.5 text-sm font-bold text-white">
                              {up.id === 'lantern' && <Flame className="h-4 w-4 text-cyan-400" />}
                              {up.id === 'boots' && <Wind className="h-4 w-4 text-emerald-400" />}
                              {up.id === 'shield' && <Shield className="h-4 w-4 text-violet-400" />}
                              {isBn ? up.nameBn : up.nameEn}
                            </span>
                            <span className="text-xs font-bold text-cyan-300 tabular-nums">
                              Lv {fmt(curLvl)}/{fmt(up.maxLevel)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs text-slate-300">
                            {isBn ? up.descBn : up.descEn}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={maxed || !canAfford}
                          onClick={() => onPurchaseUpgrade(up.id)}
                          className={`mt-3 min-h-[44px] w-full rounded-xl py-2 text-xs font-bold tabular-nums transition-colors ${
                            maxed
                              ? 'cursor-default bg-emerald-900/60 text-emerald-300'
                              : canAfford
                                ? 'cursor-pointer bg-blue-600 text-white hover:bg-blue-500'
                                : 'cursor-not-allowed bg-slate-800 text-slate-500'
                          }`}
                        >
                          {maxed
                            ? isBn
                              ? 'সর্বোচ্চ লেভেল'
                              : 'Maxed Out'
                            : isBn
                              ? `আপগ্রেড (${fmt(cost)} পয়েন্ট)`
                              : `Upgrade (${cost} pts)`}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeOverlay === 'quests' && (
            <div className="space-y-6">
              <div className="grid gap-3 rounded-xl border border-cyan-500/25 bg-[#081A38] p-4 sm:grid-cols-4">
                <div>
                  <div className="text-[11px] font-bold text-cyan-300">
                    {isBn ? 'খেলোয়াড় প্রোফাইল' : 'Explorer Profile'}
                  </div>
                  <div className="mt-0.5 text-base font-extrabold text-white">{save.playerName}</div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-cyan-300">
                    {isBn ? 'জাগ্রত শ্রাইন' : 'Shrines Awakened'}
                  </div>
                  <div className="mt-0.5 text-base font-extrabold text-emerald-300 tabular-nums">
                    {fmt(save.shrinesActivated.length)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-cyan-300">
                    {isBn ? 'রিলিক উদ্ধার' : 'Relics Recovered'}
                  </div>
                  <div className="mt-0.5 text-base font-extrabold text-white tabular-nums">
                    {fmt(save.collectedRelicIds.length)}
                  </div>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-cyan-300">
                    {isBn ? 'রাজ্য বিজয়' : 'Kingdom Clears'}
                  </div>
                  <div className="mt-0.5 text-base font-extrabold text-violet-300 tabular-nums">
                    {fmt(save.adventureCompletions)}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-cyan-300">
                  {isBn ? 'সক্রিয় কোয়েস্ট ও মিশন' : 'Active Missions & Quests'}
                </h3>
                <div className="space-y-2.5">
                  {QS_QUESTS.map((q) => {
                    const current = Math.min(q.target, getQuestCurrent(q.id));
                    const pct = Math.round((current / q.target) * 100);
                    const claimed = save.claimedQuests.includes(q.id);
                    const ready = current >= q.target && !claimed;
                    return (
                      <div
                        key={q.id}
                        className="flex flex-col justify-between gap-3 rounded-xl border border-slate-700/90 bg-[#091B38] p-4 sm:flex-row sm:items-center"
                      >
                        <div className="flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className="text-sm font-bold text-white">
                              {isBn ? q.titleBn : q.titleEn}
                            </h4>
                            <span className="text-xs font-bold text-emerald-300 tabular-nums">
                              +{fmt(q.rewardPoints)} {isBn ? 'পয়েন্ট' : 'Pts'}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-300">
                            {isBn ? q.descBn : q.descEn}
                          </p>
                          <div className="mt-2.5 flex items-center gap-3">
                            <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-cyan-200 tabular-nums">
                              {fmt(current)}/{fmt(q.target)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={!ready}
                          onClick={() => onClaimQuest(q.id, q.rewardPoints)}
                          className={`min-h-[44px] shrink-0 rounded-xl px-4 py-2 text-xs font-bold transition-colors ${
                            claimed
                              ? 'cursor-default bg-emerald-900/50 text-emerald-300'
                              : ready
                                ? 'cursor-pointer bg-emerald-600 text-white hover:bg-emerald-500'
                                : 'cursor-default bg-[#0E2954] text-cyan-300'
                          }`}
                        >
                          {claimed
                            ? isBn
                              ? 'সংগৃহীত'
                              : 'Claimed'
                            : ready
                              ? isBn
                                ? 'পুরস্কার নিন'
                                : 'Claim Reward'
                              : isBn
                                ? 'চলমান'
                                : 'In Progress'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="mb-3 text-sm font-bold text-cyan-300">
                  {isBn ? 'অর্জন ও মেডেল' : 'Achievements & Career Records'}
                </h3>
                <div className="grid gap-3 sm:grid-cols-2">
                  {QS_ACHIEVEMENTS.map((ach) => {
                    const unlocked = save.unlockedAchievements.includes(ach.id);
                    return (
                      <div
                        key={ach.id}
                        className={`flex items-start gap-3 rounded-xl border p-3.5 ${
                          unlocked
                            ? 'border-emerald-500/50 bg-emerald-950/35'
                            : 'border-slate-700/70 bg-[#081730]'
                        }`}
                      >
                        <div
                          className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            unlocked ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          <Award className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-bold text-white">
                            {isBn ? ach.titleBn : ach.titleEn}
                          </div>
                          <p className="mt-0.5 text-xs text-slate-300">
                            {isBn ? ach.descBn : ach.descEn}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {activeOverlay === 'settings' && (
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-700 bg-[#091B38] p-4">
                  <label className="block text-xs font-bold text-cyan-300">
                    {isBn ? 'অভিযাত্রীর নাম' : 'Explorer Display Name'}
                  </label>
                  <input
                    type="text"
                    value={save.playerName}
                    maxLength={24}
                    onChange={(e) => onUpdateSettings({ playerName: e.target.value })}
                    className="mt-2 w-full rounded-xl border border-slate-600 bg-[#061329] px-3 py-2 text-sm text-white outline-none focus:border-cyan-400"
                  />

                  <div className="mt-4">
                    <span className="block text-xs font-bold text-cyan-300">
                      {isBn ? 'ভাষা (Language)' : 'Interface Language'}
                    </span>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {(['bn', 'en'] as const).map((lng) => (
                        <button
                          key={lng}
                          type="button"
                          onClick={() => onUpdateSettings({ language: lng })}
                          className={`min-h-[42px] cursor-pointer rounded-xl py-2 text-xs font-bold ${
                            save.language === lng
                              ? 'bg-blue-600 text-white'
                              : 'bg-[#061329] text-slate-300 hover:bg-[#0D2347]'
                          }`}
                        >
                          {lng === 'bn' ? 'বাংলা (BN)' : 'English (EN)'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4 rounded-xl border border-slate-700 bg-[#091B38] p-4">
                  <div>
                    <span className="block text-xs font-bold text-cyan-300">
                      {isBn ? 'গ্রাফিক্স কোয়ালিটি (ব্যাটারি সেভার সহ)' : 'WebGL Graphics Quality'}
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => onUpdateSettings({ graphics: q })}
                          className={`min-h-[42px] cursor-pointer rounded-xl py-2 text-xs font-bold capitalize ${
                            save.graphics === q
                              ? 'bg-cyan-600 text-white'
                              : 'bg-[#061329] text-slate-300 hover:bg-[#0D2347]'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <span className="block text-xs font-bold text-cyan-300">
                      {isBn ? 'ক্যামেরা ভিউ' : 'Camera Mode'}
                    </span>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['follow', 'wide', 'cinematic'] as CameraMode[]).map((cm) => (
                        <button
                          key={cm}
                          type="button"
                          onClick={() => onUpdateSettings({ cameraMode: cm })}
                          className={`min-h-[42px] cursor-pointer rounded-xl py-2 text-xs font-bold capitalize ${
                            save.cameraMode === cm
                              ? 'bg-violet-600 text-white'
                              : 'bg-[#061329] text-slate-300 hover:bg-[#0D2347]'
                          }`}
                        >
                          {cm}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Independent Audio Controls */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-700 bg-[#091B38] p-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-bold text-white">
                      {save.sfxEnabled ? (
                        <Volume2 className="h-4 w-4 text-cyan-400" />
                      ) : (
                        <VolumeX className="h-4 w-4 text-slate-500" />
                      )}
                      {isBn ? 'সাউন্ড এফেক্ট (SFX)' : 'Sound Effects (SFX)'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ sfxEnabled: !save.sfxEnabled })}
                      className="cursor-pointer rounded-lg bg-[#061329] px-3 py-1 text-xs font-extrabold text-cyan-300"
                    >
                      {save.sfxEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={save.sfxVolume}
                    onChange={(e) => onUpdateSettings({ sfxVolume: Number(e.target.value) })}
                    className="mt-2.5 h-1.5 w-full accent-cyan-500"
                    aria-label="SFX Volume"
                  />
                </div>

                <div className="rounded-xl border border-slate-700 bg-[#091B38] p-4">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2 text-xs font-bold text-white">
                      <Compass className="h-4 w-4 text-emerald-400" />
                      {isBn ? 'মিউজিক ও পরিবেশগত সুর' : 'Music & Nature Ambient'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ musicEnabled: !save.musicEnabled })}
                        className="cursor-pointer rounded-lg bg-[#061329] px-2.5 py-1 text-[11px] font-extrabold text-cyan-300"
                      >
                        {isBn ? 'সুর:' : 'Music:'} {save.musicEnabled ? 'ON' : 'OFF'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateSettings({ ambientEnabled: !save.ambientEnabled })}
                        className="cursor-pointer rounded-lg bg-[#061329] px-2.5 py-1 text-[11px] font-extrabold text-emerald-300"
                      >
                        {isBn ? 'বাতাস:' : 'Wind:'} {save.ambientEnabled ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={save.musicVolume}
                    onChange={(e) => onUpdateSettings({ musicVolume: Number(e.target.value) })}
                    className="mt-2.5 h-1.5 w-full accent-emerald-500"
                    aria-label="Music Volume"
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-xl border border-slate-700 bg-[#091B38] px-4 py-3">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="flex items-center gap-2">
                      <Mic className="h-4 w-4 text-cyan-400" />
                      {isBn ? 'চরিত্রের ভয়েস' : 'Character Voice'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ voiceEnabled: !save.voiceEnabled })}
                      className={`cursor-pointer font-extrabold ${
                        save.voiceEnabled ? 'text-emerald-400' : 'text-slate-400'
                      }`}
                    >
                      {save.voiceEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={1}
                    step={0.05}
                    value={save.voiceVolume}
                    onChange={(e) => onUpdateSettings({ voiceVolume: Number(e.target.value) })}
                    className="mt-2 h-1.5 w-full accent-cyan-400"
                    aria-label="Voice Volume"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ reducedMotion: !save.reducedMotion })}
                  className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-slate-700 bg-[#091B38] px-4 py-3 text-xs font-bold"
                >
                  <span>{isBn ? 'রিডিউসড মোশন' : 'Reduced Motion'}</span>
                  <span className={save.reducedMotion ? 'text-emerald-400' : 'text-slate-400'}>
                    {save.reducedMotion ? 'ON' : 'OFF'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onUpdateSettings({ showFps: !save.showFps })}
                  className="flex min-h-[44px] cursor-pointer items-center justify-between rounded-xl border border-slate-700 bg-[#091B38] px-4 py-3 text-xs font-bold"
                >
                  <span className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-emerald-400" />
                    {isBn ? 'FPS মিটার' : 'FPS Monitor'}
                  </span>
                  <span className={save.showFps ? 'text-emerald-400' : 'text-slate-400'}>
                    {save.showFps ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>

              <div className="rounded-xl border border-cyan-500/25 bg-[#061329] p-4">
                <div className="flex items-center gap-2 text-xs font-extrabold text-cyan-300">
                  <Info className="h-4 w-4" />
                  QS ASTRAVA — BEYOND THE LIMITS
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  {isBn
                    ? 'QS ASTRAVA হলো ক্বালবে সালীম অ্যাপের ভেতর সংযুক্ত একটি নেক্সট-জেন ৩ডি অ্যাডভেঞ্চার গেমিং প্ল্যাটফর্ম—যেখানে স্কেলেটাল রিগড ৫টি মূল চরিত্র (রায়ান, আইরা, জায়েন, মীরা এবং বাংলাদেশের নাবিল) ও ইন্টারঅ্যাক্টিভ ৩ডি ওয়ার্ল্ড রয়েছে।'
                    : 'QS ASTRAVA — BEYOND THE LIMITS is the next-gen 3D adventure gaming universe integrated inside Qalbe Salim, starring 5 original skeletal-rigged heroes (Rayan, Aira, Zayn, Mira & Nabil).'}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onResetSave}
                  className="flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-950/50 px-4 py-2 text-xs font-bold text-rose-200 hover:bg-rose-900/60"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isBn ? 'সেভ ডেটা রিসেট করুন' : 'Reset Local Progress'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
