/**
 * Qalbe Salim v3.4.5 — Pure JavaScript / TypeScript Offline Core Engine
 * Package: org.nayagram.qalbesalim
 * 100% Offline: Zero servers, zero telemetry, zero external APIs.
 *
 * Includes:
 * 1. Offline Astronomical Prayer Time Calculator (Solar Declination + Equation of Time)
 * 2. Offline Great-Circle Spherical Qibla Bearing Math
 * 3. Web Audio Harmonic Chime Synthesizer (zero audio asset files)
 * 4. Haptic Waveform Engine (Taqwa Shield / Tasbih / Milestone)
 * 5. Local Vault JSON Backup & Restore
 */

import type { DiaryEntry, QalbeVaultState } from '../storage/localVault';

export const QALBE_META = {
  appName: 'Qalbe Salim',
  appNameBn: 'ক্বালবে সালীম',
  taglineBn: 'প্রশান্ত হৃদয়ের সঙ্গী',
  version: 'v3.4.30 QS',
  versionCode: 31,
  fullVersionLabel: 'Qalbe Salim v3.4.30 QS (Build 31)',
  packageId: 'org.nayagram.qalbesalim',
  repoUrl: 'https://github.com/NayaGramPlatform/QalbeSalim',
  license: 'GNU GPL-3.0',
} as const;

const HIJRI_MONTHS_BN = [
  'মুহাররম',
  'সফর',
  'রবিউল আউয়াল',
  'রবিউস সানি',
  'জুমাদাল উলা',
  'জুমাদাস সানি',
  'রজব',
  'শাবান',
  'রমজান',
  'শাওয়াল',
  'জিলকদ',
  'জিলহজ',
];

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

function toBnNum(val: number): string {
  return String(val).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/**
 * 100% Offline Islamic (Hijri) Calendar Date in Bengali.
 */
export function computeHijriDateBn(date = new Date()): string {
  let day = date.getDate();
  let month = date.getMonth() + 1;
  let year = date.getFullYear();
  if (month < 3) {
    year -= 1;
    month += 12;
  }
  const a = Math.floor(year / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jd =
    Math.floor(365.25 * (year + 4716)) +
    Math.floor(30.6001 * (month + 1)) +
    day +
    b -
    1524;
  let l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  l = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719) +
    Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
  l =
    l -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const hMonth = Math.floor((24 * l) / 709);
  const hDay = l - Math.floor((709 * hMonth) / 24);
  const hYear = 30 * n + j - 30;
  const mName = HIJRI_MONTHS_BN[Math.max(0, Math.min(11, hMonth - 1))];
  return `${toBnNum(hDay)} ${mName} ${toBnNum(hYear)} হিজরি`;
}

export interface ComputedPrayerSchedule {
  fajr: string;
  dhuhr: string;
  asr: string;
  maghrib: string;
  isha: string;
  cityNameBn: string;
}

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function fixAngle(a: number): number {
  let v = a - 360 * Math.floor(a / 360);
  if (v < 0) v += 360;
  return v;
}

function fixHour(h: number): number {
  let v = h - 24 * Math.floor(h / 24);
  if (v < 0) v += 24;
  return v;
}

function formatHour24(decimalHour: number): string {
  const hNormalized = fixHour(decimalHour + 0.5 / 60);
  const hh = Math.floor(hNormalized);
  const mm = Math.floor((hNormalized - hh) * 60);
  return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
}

/**
 * Pure JavaScript Astronomical Prayer Time Engine (Karachi / Bangladesh standard:
 * Fajr 18°, Isha 18°, Hanafi Asr shadow factor = 2).
 */
export function computeAstronomicalPrayers(
  lat: number,
  lon: number,
  tzOffsetHours = 6,
  cityNameBn = 'ঢাকা',
  date = new Date()
): ComputedPrayerSchedule {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();

  // Julian Date at 12:00 UTC
  const a = Math.floor((14 - m) / 12);
  const y2 = y + 4800 - a;
  const m2 = m + 12 * a - 3;
  const jd =
    d +
    Math.floor((153 * m2 + 2) / 5) +
    365 * y2 +
    Math.floor(y2 / 4) -
    Math.floor(y2 / 100) +
    Math.floor(y2 / 400) -
    32045 -
    lon / 360;

  const D = jd - 2451545.0;
  const g = fixAngle(357.529 + 0.98560028 * D);
  const q = fixAngle(280.459 + 0.98564736 * D);
  const L = fixAngle(q + 1.915 * Math.sin(g * DEG2RAD) + 0.02 * Math.sin(2 * g * DEG2RAD));
  const e = 23.439 - 0.00000036 * D;

  const ra =
    (Math.atan2(Math.cos(e * DEG2RAD) * Math.sin(L * DEG2RAD), Math.cos(L * DEG2RAD)) * RAD2DEG) /
    15;
  const decl = Math.asin(Math.sin(e * DEG2RAD) * Math.sin(L * DEG2RAD)) * RAD2DEG;
  const eqTime = q / 15 - fixHour(ra);

  const dhuhr = 12 + tzOffsetHours - lon / 15 - eqTime;

  const hourAngleForAlt = (altitudeDeg: number): number => {
    const cosH =
      (Math.sin(altitudeDeg * DEG2RAD) - Math.sin(lat * DEG2RAD) * Math.sin(decl * DEG2RAD)) /
      (Math.cos(lat * DEG2RAD) * Math.cos(decl * DEG2RAD));
    const clamped = Math.max(-1, Math.min(1, cosH));
    return (Math.acos(clamped) * RAD2DEG) / 15;
  };

  const fajrOffset = hourAngleForAlt(-18);
  const sunsetOffset = hourAngleForAlt(-0.833);
  const ishaOffset = hourAngleForAlt(-18);

  // Hanafi Asr: shadow factor t = 2
  const asrAlt =
    Math.atan(1 / (2 + Math.tan(Math.abs(lat - decl) * DEG2RAD))) * RAD2DEG;
  const asrOffset = hourAngleForAlt(asrAlt);

  return {
    fajr: formatHour24(dhuhr - fajrOffset),
    dhuhr: formatHour24(dhuhr + 2 / 60),
    asr: formatHour24(dhuhr + asrOffset),
    maghrib: formatHour24(dhuhr + sunsetOffset + 2 / 60),
    isha: formatHour24(dhuhr + ishaOffset),
    cityNameBn,
  };
}

/**
 * Pure JavaScript Web Audio Harmonic Chime (soft, zero-dependency, 100% offline).
 */
let sharedAudioCtx: AudioContext | null = null;

export function playSoftZikrChime(milestone = false): void {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new Ctx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }

    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(milestone ? 660 : 528, now);
    if (milestone) {
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(milestone ? 0.09 : 0.045, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (milestone ? 0.34 : 0.14));

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + (milestone ? 0.36 : 0.16));
  } catch {
    // Audio blocked or unsupported
  }
}

/**
 * Tactile Haptic Engine (mirrors Native Java QalbeNativeEngine waveforms).
 */
export function pulseHaptic(pattern: 'tap' | 'milestone' | 'taqwa'): void {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  try {
    if (pattern === 'tap') {
      navigator.vibrate(14);
    } else if (pattern === 'milestone') {
      navigator.vibrate([28, 45, 38]);
    } else {
      navigator.vibrate([40, 60, 55, 50, 75]);
    }
  } catch {
    // Ignore on unsupported devices
  }
}

export interface OfflineBackupPayload {
  app: string;
  version: string;
  packageId: string;
  exportedAt: string;
  vault: QalbeVaultState;
  diaryEntries: DiaryEntry[];
}

/**
 * Exports all local Qalbe Salim records to an offline JSON file (no server involved).
 */
export function exportOfflineBackup(vault: QalbeVaultState, diaryEntries: DiaryEntry[]): void {
  const payload: OfflineBackupPayload = {
    app: QALBE_META.appName,
    version: QALBE_META.version,
    packageId: QALBE_META.packageId,
    exportedAt: new Date().toISOString(),
    vault,
    diaryEntries,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateTag = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `QalbeSalim-${QALBE_META.version}-Backup-${dateTag}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Validates and parses an offline JSON backup file before restoring into local storage.
 */
export function parseOfflineBackup(rawJson: string): OfflineBackupPayload | null {
  try {
    const parsed = JSON.parse(rawJson) as Partial<OfflineBackupPayload>;
    if (
      parsed.packageId !== QALBE_META.packageId ||
      !parsed.vault ||
      typeof parsed.vault !== 'object' ||
      !Array.isArray(parsed.diaryEntries)
    ) {
      return null;
    }
    return parsed as OfflineBackupPayload;
  } catch {
    return null;
  }
}
