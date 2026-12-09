export type NamazKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface NamazLog {
  fajr: boolean;
  dhuhr: boolean;
  asr: boolean;
  maghrib: boolean;
  isha: boolean;
}

export interface NightlyCheckIn {
  date: string;
  status: 'won' | 'trying';
  timestamp: number;
}

export interface DiaryEntry {
  id: string;
  date: string;
  title: string;
  body: string;
  createdAt: number;
  updatedAt: number;
}

export interface NamazReminderConfig {
  enabled: boolean;
  times: Record<NamazKey, string>;
}

export interface QalbeVaultState {
  streakStartMs: number;
  bestStreakDays: number;
  taqwaVictories: number;
  namazByDate: Record<string, NamazLog>;
  zikrDoneByDate: Record<string, Record<string, number>>;
  tasbihCount: number;
  tasbihPresetIndex: number;
  nightlyCheckIns: Record<string, NightlyCheckIn>;
  reminders: NamazReminderConfig;
  pinHash: string | null;
  biometricEnabled: boolean;
  biometricCredentialId: string | null;
  lang: 'bn' | 'en';
}

const STORAGE_KEY = 'qalbe_salim_vault_v1';
const DIARY_BACKUP_KEY = 'qalbe_salim_diary_v1';
const DB_NAME = 'QalbeSalimOfflineDB';
const DB_VERSION = 1;
const DIARY_STORE = 'diary_entries';

export function getTodayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function emptyNamazLog(): NamazLog {
  return { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false };
}

export function createDefaultVaultState(): QalbeVaultState {
  return {
    streakStartMs: Date.now(),
    bestStreakDays: 0,
    taqwaVictories: 0,
    namazByDate: {},
    zikrDoneByDate: {},
    tasbihCount: 0,
    tasbihPresetIndex: 0,
    nightlyCheckIns: {},
    reminders: {
      enabled: false,
      times: {
        fajr: '04:45',
        dhuhr: '13:00',
        asr: '16:30',
        maghrib: '18:15',
        isha: '19:45',
      },
    },
    pinHash: null,
    biometricEnabled: false,
    biometricCredentialId: null,
    lang: 'bn',
  };
}

export function loadVaultState(): QalbeVaultState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const initial = createDefaultVaultState();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw) as Partial<QalbeVaultState>;
    const defaults = createDefaultVaultState();
    return {
      ...defaults,
      ...parsed,
      reminders: {
        ...defaults.reminders,
        ...(parsed.reminders || {}),
        times: {
          ...defaults.reminders.times,
          ...(parsed.reminders?.times || {}),
        },
      },
    };
  } catch {
    return createDefaultVaultState();
  }
}

export function saveVaultState(state: QalbeVaultState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage quota exceeded or private browsing restriction
  }
}

export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`qalbe_salim_pin::${pin}`);
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  let h = 2166136261;
  for (let i = 0; i < data.length; i++) {
    h ^= data[i];
    h = Math.imul(h, 16777619);
  }
  return `fnv_${(h >>> 0).toString(16)}`;
}

function openDiaryDB(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(DIARY_STORE)) {
          db.createObjectStore(DIARY_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadDiaryEntries(): Promise<DiaryEntry[]> {
  const db = await openDiaryDB();
  if (db) {
    try {
      const entries = await new Promise<DiaryEntry[]>((resolve, reject) => {
        const tx = db.transaction(DIARY_STORE, 'readonly');
        const store = tx.objectStore(DIARY_STORE);
        const req = store.getAll();
        req.onsuccess = () => resolve((req.result as DiaryEntry[]) || []);
        req.onerror = () => reject(req.error);
      });
      entries.sort((a, b) => b.createdAt - a.createdAt);
      return entries;
    } catch {
      // Fall through to localStorage backup
    }
  }
  try {
    const raw = localStorage.getItem(DIARY_BACKUP_KEY);
    if (!raw) return [];
    const entries = JSON.parse(raw) as DiaryEntry[];
    return entries.sort((a, b) => b.createdAt - a.createdAt);
  } catch {
    return [];
  }
}

export async function saveDiaryEntry(entry: DiaryEntry): Promise<DiaryEntry[]> {
  const db = await openDiaryDB();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(DIARY_STORE, 'readwrite');
        tx.objectStore(DIARY_STORE).put(entry);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Fallback below
    }
  }
  try {
    const existing = await loadDiaryEntriesFallback();
    const filtered = existing.filter((e) => e.id !== entry.id);
    const updated = [entry, ...filtered].sort((a, b) => b.createdAt - a.createdAt);
    localStorage.setItem(DIARY_BACKUP_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [entry];
  }
}

export async function deleteDiaryEntry(id: string): Promise<DiaryEntry[]> {
  const db = await openDiaryDB();
  if (db) {
    try {
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(DIARY_STORE, 'readwrite');
        tx.objectStore(DIARY_STORE).delete(id);
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    } catch {
      // Fallback below
    }
  }
  try {
    const existing = await loadDiaryEntriesFallback();
    const updated = existing.filter((e) => e.id !== id);
    localStorage.setItem(DIARY_BACKUP_KEY, JSON.stringify(updated));
    return updated;
  } catch {
    return [];
  }
}

async function loadDiaryEntriesFallback(): Promise<DiaryEntry[]> {
  try {
    const raw = localStorage.getItem(DIARY_BACKUP_KEY);
    return raw ? (JSON.parse(raw) as DiaryEntry[]) : [];
  } catch {
    return [];
  }
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function triggerHaptic(pattern: number | number[] = 45): void {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Vibration not supported on this device/browser
  }
}
