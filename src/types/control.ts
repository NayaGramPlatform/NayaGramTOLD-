import type { Timestamp } from 'firebase/firestore';

export type UpdateMode = 'none' | 'soft' | 'force';
export type FlagCategory = 'core' | 'privacy' | 'audio' | 'ui' | 'experimental';
export type AnnouncementPriority = 'normal' | 'important' | 'critical';
export type FeedbackType = 'feature' | 'bug' | 'improvement';
export type FeedbackVisibility = 'public' | 'private';
export type FeedbackStatus = 'open' | 'planned' | 'in_progress' | 'shipped' | 'closed';
export type AdminRole = 'owner' | 'admin' | 'moderator';

export const SCHEMA_LIMITS = {
  idMax: 128,
  idPattern: /^[a-zA-Z0-9_-]+$/,
  flagKeyMin: 2,
  flagKeyMax: 64,
  flagKeyPattern: /^[a-z0-9_]+$/,
  dateKeyPattern: /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/,
  adminDisplayNameMax: 80,
  versionNameMax: 32,
  urlMax: 256,
  releaseNotesMax: 1000,
  maintenanceMsgMax: 300,
  flagNameMax: 80,
  flagDescMax: 240,
  announcementTitleMax: 120,
  announcementBodyMax: 600,
  ctaLabelMax: 48,
  authorNameMax: 80,
  feedbackTitleMin: 3,
  feedbackTitleMax: 120,
  feedbackDetailsMin: 5,
  feedbackDetailsMax: 1000,
  appVersionMax: 40,
  adminReplyMax: 500,
  countryMax: 64,
  metricNotesMax: 240,
} as const;

export interface AdminUserDoc {
  id: string;
  uid: string;
  displayName: string;
  role: AdminRole;
  addedBy: string;
  createdAt: Timestamp | null;
}

export interface RemoteConfigDoc {
  latestVersionName: string;
  latestVersionCode: number;
  minSupportedVersionCode: number;
  updateMode: UpdateMode;
  playStoreUrl: string;
  directApkUrl: string;
  releaseNotesEn: string;
  releaseNotesBn: string;
  maintenanceMode: boolean;
  maintenanceMessageEn: string;
  maintenanceMessageBn: string;
  updatedBy: string;
  updatedAt: Timestamp | null;
}

export interface FeatureFlagDoc {
  id: string;
  flagKey: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  category: FlagCategory;
  enabled: boolean;
  rolloutPercent: number;
  minVersionCode: number;
  updatedBy: string;
  updatedAt: Timestamp | null;
}

export interface AnnouncementDoc {
  id: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  ctaLabelEn: string;
  ctaLabelBn: string;
  ctaUrl: string;
  priority: AnnouncementPriority;
  active: boolean;
  createdBy: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface FeedbackItemDoc {
  id: string;
  authorUid: string;
  authorName: string;
  type: FeedbackType;
  visibility: FeedbackVisibility;
  title: string;
  details: string;
  appVersion: string;
  status: FeedbackStatus;
  votesCount: number;
  adminReply: string;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface PlatformMetricDoc {
  id: string;
  dateKey: string;
  activeDevices: number;
  newInstalls: number;
  topVersion: string;
  topCountry: string;
  notes: string;
  updatedBy: string;
  updatedAt: Timestamp | null;
}

export function clampText(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampInt(value: number, min: number, max: number): number {
  const n = Math.round(Number.isFinite(value) ? value : min);
  return Math.max(min, Math.min(max, n));
}

export function generateSafeDocId(prefix: string): string {
  const cleanPrefix = prefix.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 20) || 'doc';
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${cleanPrefix}_${ts}_${rand}`;
}

export function formatTimestampBST(ts: Timestamp | null | undefined): string {
  if (!ts || typeof ts.toDate !== 'function') return '—';
  const d = ts.toDate();
  try {
    const formatted = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Dhaka',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(d);
    return formatted.replace(/\bam\b/gi, 'AM').replace(/\bpm\b/gi, 'PM') + ' BST';
  } catch {
    return d.toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
  }
}

export const DEFAULT_REMOTE_CONFIG: Omit<RemoteConfigDoc, 'updatedBy' | 'updatedAt'> = {
  latestVersionName: '4.26.90 NG',
  latestVersionCode: 4112,
  minSupportedVersionCode: 4050,
  updateMode: 'soft',
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.nayagram.messenger',
  directApkUrl: 'https://github.com/NayaGramPlatform/NayaGramAndroid/releases',
  releaseNotesEn:
    'Voice Studio compilation fixes, refined NayaGram Hub controls, enhanced privacy shield, and smoother Bangla typography.',
  releaseNotesBn:
    'ভয়েস স্টুডিও আপডেট, উন্নত NayaGram Hub কন্ট্রোল, শক্তিশালী প্রাইভেসি শিল্ড এবং আরও মসৃণ বাংলা অভিজ্ঞতা।',
  maintenanceMode: false,
  maintenanceMessageEn: 'NayaGram cloud services are undergoing brief scheduled maintenance.',
  maintenanceMessageBn: 'NayaGram ক্লাউড সার্ভিসে সংক্ষিপ্ত রক্ষণাবেক্ষণ চলছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
};

export const DEFAULT_FEATURE_FLAGS: Array<Omit<FeatureFlagDoc, 'id' | 'updatedBy' | 'updatedAt'>> = [
  {
    flagKey: 'voice_studio',
    nameEn: 'Voice Studio Effects',
    nameBn: 'ভয়েস স্টুডিও ইফেক্ট',
    descriptionEn: 'Real-time voice modulation and studio audio presets inside chats.',
    descriptionBn: 'চ্যাটের ভেতরে রিয়েল-টাইম ভয়েস ইফেক্ট ও অডিও প্রিসেট নিয়ন্ত্রণ।',
    category: 'audio',
    enabled: true,
    rolloutPercent: 100,
    minVersionCode: 4112,
  },
  {
    flagKey: 'smart_auto_reply',
    nameEn: 'Smart Auto-Reply Engine',
    nameBn: 'স্মার্ট অটো-রিপ্লাই ইঞ্জিন',
    descriptionEn: 'Per-chat schedules, keyword rules, and away reply presets.',
    descriptionBn: 'প্রতিটি চ্যাটের জন্য আলাদা সময়সূচি, কীওয়ার্ড ও অটো-রিপ্লাই নিয়ন্ত্রণ।',
    category: 'core',
    enabled: true,
    rolloutPercent: 100,
    minVersionCode: 4050,
  },
  {
    flagKey: 'winter_frost_shield',
    nameEn: 'Frost Security Shield',
    nameBn: 'ফ্রস্ট সিকিউরিটি শিল্ড',
    descriptionEn: 'Passcode screen protection and enhanced chat privacy guard.',
    descriptionBn: 'পাসকোড স্ক্রিন সুরক্ষা ও উন্নত চ্যাট প্রাইভেসি গার্ড।',
    category: 'privacy',
    enabled: true,
    rolloutPercent: 100,
    minVersionCode: 4050,
  },
  {
    flagKey: 'anonymous_channel_post',
    nameEn: 'Send As Channel',
    nameBn: 'চ্যানেল হিসেবে পোস্ট',
    descriptionEn: 'Allow channel admins to post cleanly under channel identity.',
    descriptionBn: 'চ্যানেল অ্যাডমিনদের জন্য চ্যানেল পরিচয়ে পোস্ট করার সুবিধা।',
    category: 'core',
    enabled: true,
    rolloutPercent: 100,
    minVersionCode: 4050,
  },
  {
    flagKey: 'radiant_presence',
    nameEn: 'Radiant Presence & Stealth',
    nameBn: 'রেডিয়েন্ট প্রেজেন্স ও স্টিলথ',
    descriptionEn: 'Fine-grained typing and online presence privacy controls.',
    descriptionBn: 'অনলাইন ও টাইপিং স্ট্যাটাসের উন্নত প্রাইভেসি নিয়ন্ত্রণ।',
    category: 'privacy',
    enabled: true,
    rolloutPercent: 100,
    minVersionCode: 4050,
  },
  {
    flagKey: 'ng_hub_panel',
    nameEn: 'In-App NayaGram Hub',
    nameBn: 'ইন-অ্যাপ NayaGram Hub',
    descriptionEn: 'Live announcements, feature voting, and feedback inbox inside NayaGram.',
    descriptionBn: 'অ্যাপের ভেতরে অফিশিয়াল নোটিশ, ফিচার ভোটিং ও ফিডব্যাক হাব।',
    category: 'ui',
    enabled: true,
    rolloutPercent: 100,
    minVersionCode: 4112,
  },
];
