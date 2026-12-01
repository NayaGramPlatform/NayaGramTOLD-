import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  clampInt,
  clampText,
  DEFAULT_FEATURE_FLAGS,
  DEFAULT_REMOTE_CONFIG,
  generateSafeDocId,
  SCHEMA_LIMITS,
  type AdminRole,
  type AnnouncementPriority,
  type FeedbackStatus,
  type FeedbackType,
  type FeedbackVisibility,
  type FlagCategory,
  type RemoteConfigDoc,
  type UpdateMode,
} from '../types/control';

function requireUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('User must be signed in to perform this action.');
  return uid;
}

export async function saveRemoteConfig(
  input: Omit<RemoteConfigDoc, 'updatedBy' | 'updatedAt'>
): Promise<void> {
  const path = 'remote_config/android_prod';
  const uid = requireUid();
  const latestVersionCode = clampInt(input.latestVersionCode, 1, 9999999);
  const minSupportedVersionCode = clampInt(input.minSupportedVersionCode, 1, latestVersionCode);

  const payload = {
    latestVersionName: clampText(input.latestVersionName || '4.26.90 NG', SCHEMA_LIMITS.versionNameMax),
    latestVersionCode,
    minSupportedVersionCode,
    updateMode: (['none', 'soft', 'force'].includes(input.updateMode) ? input.updateMode : 'soft') as UpdateMode,
    playStoreUrl: clampText(input.playStoreUrl, SCHEMA_LIMITS.urlMax),
    directApkUrl: clampText(input.directApkUrl, SCHEMA_LIMITS.urlMax),
    releaseNotesEn: clampText(input.releaseNotesEn, SCHEMA_LIMITS.releaseNotesMax),
    releaseNotesBn: clampText(input.releaseNotesBn, SCHEMA_LIMITS.releaseNotesMax),
    maintenanceMode: Boolean(input.maintenanceMode),
    maintenanceMessageEn: clampText(input.maintenanceMessageEn, SCHEMA_LIMITS.maintenanceMsgMax),
    maintenanceMessageBn: clampText(input.maintenanceMessageBn, SCHEMA_LIMITS.maintenanceMsgMax),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'remote_config', 'android_prod'), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function toggleMaintenanceModeQuick(
  current: RemoteConfigDoc,
  nextEnabled: boolean
): Promise<void> {
  await saveRemoteConfig({
    latestVersionName: current.latestVersionName,
    latestVersionCode: current.latestVersionCode,
    minSupportedVersionCode: current.minSupportedVersionCode,
    updateMode: current.updateMode,
    playStoreUrl: current.playStoreUrl,
    directApkUrl: current.directApkUrl,
    releaseNotesEn: current.releaseNotesEn,
    releaseNotesBn: current.releaseNotesBn,
    maintenanceMode: nextEnabled,
    maintenanceMessageEn: current.maintenanceMessageEn,
    maintenanceMessageBn: current.maintenanceMessageBn,
  });
}

export async function saveAdminUser(input: {
  uid: string;
  displayName: string;
  role: AdminRole;
  isUpdate?: boolean;
}): Promise<void> {
  const actorUid = requireUid();
  const cleanTargetUid = input.uid.trim();
  if (!SCHEMA_LIMITS.idPattern.test(cleanTargetUid) || cleanTargetUid.length < 1 || cleanTargetUid.length > SCHEMA_LIMITS.idMax) {
    throw new Error('Firebase UID must contain only letters, digits, underscores, or hyphens.');
  }

  const displayName = clampText(input.displayName, SCHEMA_LIMITS.adminDisplayNameMax);
  if (!displayName) {
    throw new Error('Display name is required.');
  }

  const role: AdminRole = ['owner', 'admin', 'moderator'].includes(input.role)
    ? input.role
    : 'admin';

  const path = `admins/${cleanTargetUid}`;
  const ref = doc(db, 'admins', cleanTargetUid);

  try {
    if (input.isUpdate) {
      await updateDoc(ref, {
        displayName,
        role,
      });
    } else {
      await setDoc(ref, {
        uid: cleanTargetUid,
        displayName,
        role,
        addedBy: actorUid,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, input.isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteAdminUser(targetUid: string): Promise<void> {
  const path = `admins/${targetUid}`;
  try {
    await deleteDoc(doc(db, 'admins', targetUid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function upsertFeatureFlag(input: {
  flagKey: string;
  nameEn: string;
  nameBn: string;
  descriptionEn: string;
  descriptionBn: string;
  category: FlagCategory;
  enabled: boolean;
  rolloutPercent: number;
  minVersionCode: number;
  isUpdate?: boolean;
}): Promise<void> {
  const cleanKey = input.flagKey
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, '_')
    .slice(0, SCHEMA_LIMITS.flagKeyMax);

  if (!SCHEMA_LIMITS.flagKeyPattern.test(cleanKey) || cleanKey.length < SCHEMA_LIMITS.flagKeyMin) {
    throw new Error('Flag key must be 2–64 lowercase letters, digits, or underscores.');
  }

  const uid = requireUid();
  const path = `feature_flags/${cleanKey}`;
  const ref = doc(db, 'feature_flags', cleanKey);

  const fields = {
    nameEn: clampText(input.nameEn || cleanKey, SCHEMA_LIMITS.flagNameMax),
    nameBn: clampText(input.nameBn || input.nameEn || cleanKey, SCHEMA_LIMITS.flagNameMax),
    descriptionEn: clampText(input.descriptionEn, SCHEMA_LIMITS.flagDescMax),
    descriptionBn: clampText(input.descriptionBn, SCHEMA_LIMITS.flagDescMax),
    category: input.category,
    enabled: Boolean(input.enabled),
    rolloutPercent: clampInt(input.rolloutPercent, 0, 100),
    minVersionCode: clampInt(input.minVersionCode, 1, 9999999),
    updatedBy: uid,
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.isUpdate) {
      await updateDoc(ref, fields);
    } else {
      await setDoc(ref, { flagKey: cleanKey, ...fields });
    }
  } catch (error) {
    handleFirestoreError(error, input.isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleFeatureFlag(flagId: string, enabled: boolean): Promise<void> {
  const uid = requireUid();
  const path = `feature_flags/${flagId}`;
  try {
    await updateDoc(doc(db, 'feature_flags', flagId), {
      enabled: Boolean(enabled),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFeatureFlag(flagId: string): Promise<void> {
  const path = `feature_flags/${flagId}`;
  try {
    await deleteDoc(doc(db, 'feature_flags', flagId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveAnnouncement(input: {
  id?: string;
  titleEn: string;
  titleBn: string;
  bodyEn: string;
  bodyBn: string;
  ctaLabelEn: string;
  ctaLabelBn: string;
  ctaUrl: string;
  priority: AnnouncementPriority;
  active: boolean;
}): Promise<void> {
  const uid = requireUid();
  const docId = input.id || generateSafeDocId('notice');
  const path = `announcements/${docId}`;
  const ref = doc(db, 'announcements', docId);

  const mutableFields = {
    titleEn: clampText(input.titleEn, SCHEMA_LIMITS.announcementTitleMax),
    titleBn: clampText(input.titleBn, SCHEMA_LIMITS.announcementTitleMax),
    bodyEn: clampText(input.bodyEn, SCHEMA_LIMITS.announcementBodyMax),
    bodyBn: clampText(input.bodyBn, SCHEMA_LIMITS.announcementBodyMax),
    ctaLabelEn: clampText(input.ctaLabelEn, SCHEMA_LIMITS.ctaLabelMax),
    ctaLabelBn: clampText(input.ctaLabelBn, SCHEMA_LIMITS.ctaLabelMax),
    ctaUrl: clampText(input.ctaUrl, SCHEMA_LIMITS.urlMax),
    priority: input.priority,
    active: Boolean(input.active),
    updatedAt: serverTimestamp(),
  };

  try {
    if (input.id) {
      await updateDoc(ref, mutableFields);
    } else {
      await setDoc(ref, {
        ...mutableFields,
        createdBy: uid,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function toggleAnnouncementActive(id: string, active: boolean): Promise<void> {
  const path = `announcements/${id}`;
  try {
    await updateDoc(doc(db, 'announcements', id), {
      active: Boolean(active),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAnnouncement(id: string): Promise<void> {
  const path = `announcements/${id}`;
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createFeedbackItem(input: {
  type: FeedbackType;
  visibility: FeedbackVisibility;
  title: string;
  details: string;
  appVersion: string;
}): Promise<void> {
  const uid = requireUid();
  const displayName = clampText(auth.currentUser?.displayName || 'NayaGram Member', SCHEMA_LIMITS.authorNameMax);
  const docId = generateSafeDocId('fb');
  const path = `feedback_items/${docId}`;

  const title = clampText(input.title, SCHEMA_LIMITS.feedbackTitleMax);
  const details = clampText(input.details, SCHEMA_LIMITS.feedbackDetailsMax);

  if (title.length < SCHEMA_LIMITS.feedbackTitleMin) {
    throw new Error('Title must be at least 3 characters.');
  }
  if (details.length < SCHEMA_LIMITS.feedbackDetailsMin) {
    throw new Error('Details must be at least 5 characters.');
  }

  try {
    await setDoc(doc(db, 'feedback_items', docId), {
      authorUid: uid,
      authorName: displayName,
      type: input.type,
      visibility: input.visibility,
      title,
      details,
      appVersion: clampText(input.appVersion || '4.26.90 NG', SCHEMA_LIMITS.appVersionMax),
      status: 'open',
      votesCount: 0,
      adminReply: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function triageFeedbackItem(input: {
  id: string;
  status: FeedbackStatus;
  adminReply: string;
  visibility: FeedbackVisibility;
}): Promise<void> {
  const path = `feedback_items/${input.id}`;
  try {
    await updateDoc(doc(db, 'feedback_items', input.id), {
      status: input.status,
      adminReply: clampText(input.adminReply, SCHEMA_LIMITS.adminReplyMax),
      visibility: input.visibility,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteFeedbackItem(id: string): Promise<void> {
  const path = `feedback_items/${id}`;
  try {
    await deleteDoc(doc(db, 'feedback_items', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function toggleFeedbackVote(itemId: string, currentVotesCount: number): Promise<boolean> {
  const uid = requireUid();
  const itemRef = doc(db, 'feedback_items', itemId);
  const voteRef = doc(db, 'feedback_items', itemId, 'votes', uid);
  const path = `feedback_items/${itemId}/votes/${uid}`;

  try {
    const existingVote = await getDoc(voteRef);
    const batch = writeBatch(db);

    if (existingVote.exists()) {
      batch.delete(voteRef);
      batch.update(itemRef, {
        votesCount: Math.max(0, currentVotesCount - 1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return false;
    } else {
      batch.set(voteRef, {
        voterUid: uid,
        createdAt: serverTimestamp(),
      });
      batch.update(itemRef, {
        votesCount: currentVotesCount + 1,
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return true;
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function savePlatformMetric(input: {
  dateKey: string;
  activeDevices: number;
  newInstalls: number;
  topVersion: string;
  topCountry: string;
  notes: string;
}): Promise<void> {
  const uid = requireUid();
  const cleanDate = input.dateKey.trim();
  if (!SCHEMA_LIMITS.dateKeyPattern.test(cleanDate)) {
    throw new Error('Date must match YYYY-MM-DD format.');
  }

  const path = `app_metrics/${cleanDate}`;
  try {
    await setDoc(doc(db, 'app_metrics', cleanDate), {
      dateKey: cleanDate,
      activeDevices: clampInt(input.activeDevices, 0, 100000000),
      newInstalls: clampInt(input.newInstalls, 0, 100000000),
      topVersion: clampText(input.topVersion || '4.26.90 NG', SCHEMA_LIMITS.versionNameMax),
      topCountry: clampText(input.topCountry || 'Bangladesh', SCHEMA_LIMITS.countryMax),
      notes: clampText(input.notes, SCHEMA_LIMITS.metricNotesMax),
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deletePlatformMetric(dateKey: string): Promise<void> {
  const path = `app_metrics/${dateKey}`;
  try {
    await deleteDoc(doc(db, 'app_metrics', dateKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedInitialNayaGramSetup(): Promise<void> {
  const uid = requireUid();
  try {
    const batch = writeBatch(db);

    batch.set(doc(db, 'remote_config', 'android_prod'), {
      ...DEFAULT_REMOTE_CONFIG,
      updatedBy: uid,
      updatedAt: serverTimestamp(),
    });

    for (const flag of DEFAULT_FEATURE_FLAGS) {
      batch.set(doc(db, 'feature_flags', flag.flagKey), {
        ...flag,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    }

    const welcomeRef = doc(db, 'announcements', 'welcome_v42690');
    const existingWelcome = await getDoc(welcomeRef);
    if (!existingWelcome.exists()) {
      batch.set(welcomeRef, {
        titleEn: 'NayaGram v4.26.90 NG is now live',
        titleBn: 'NayaGram v4.26.90 NG এখন লাইভ',
        bodyEn:
          'Voice Studio upgrades, refined NayaGram Hub controls, and faster message handling are ready for all users.',
        bodyBn:
          'ভয়েস স্টুডিওর নতুন উন্নয়ন, উন্নত NayaGram Hub কন্ট্রোল এবং দ্রুততর চ্যাট অভিজ্ঞতা এখন সবার জন্য প্রস্তুত।',
        ctaLabelEn: 'View Release Notes',
        ctaLabelBn: 'রিলিজ নোট দেখুন',
        ctaUrl: 'https://github.com/NayaGramPlatform/NayaGramAndroid/releases',
        priority: 'important',
        active: true,
        createdBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch:seed_nayagram_defaults');
  }
}
