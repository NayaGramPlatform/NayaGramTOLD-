import { useEffect, useState } from 'react';
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useFirebase } from '../context/FirebaseContext';
import type {
  AdminUserDoc,
  AnnouncementDoc,
  FeatureFlagDoc,
  FeedbackItemDoc,
  PlatformMetricDoc,
  RemoteConfigDoc,
} from '../types/control';

export interface ControlDataState {
  remoteConfig: RemoteConfigDoc | null;
  flags: FeatureFlagDoc[];
  announcements: AnnouncementDoc[];
  feedbackItems: FeedbackItemDoc[];
  metrics: PlatformMetricDoc[];
  admins: AdminUserDoc[];
  loading: boolean;
  firestoreError: string | null;
}

export function useControlData(): ControlDataState {
  const { authReady, user, isBootstrappedOwner } = useFirebase();

  const [remoteConfig, setRemoteConfig] = useState<RemoteConfigDoc | null>(null);
  const [flags, setFlags] = useState<FeatureFlagDoc[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementDoc[]>([]);
  const [publicFeedback, setPublicFeedback] = useState<FeedbackItemDoc[]>([]);
  const [ownFeedback, setOwnFeedback] = useState<FeedbackItemDoc[]>([]);
  const [metrics, setMetrics] = useState<PlatformMetricDoc[]>([]);
  const [admins, setAdmins] = useState<AdminUserDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [firestoreError, setFirestoreError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) return;
    setFirestoreError(null);

    let active = true;
    const unsubs: Unsubscribe[] = [];
    let resolvedCount = 0;
    const expectedStreams = isBootstrappedOwner ? 6 : 4;
    const safetyTimer = window.setTimeout(() => {
      if (active) setLoading(false);
    }, 6000);
    const markResolved = () => {
      if (!active) return;
      setFirestoreError(null);
      resolvedCount += 1;
      if (resolvedCount >= expectedStreams) {
        window.clearTimeout(safetyTimer);
        setLoading(false);
      }
    };

    const onError = (path: string, op: OperationType) => (err: unknown) => {
      if (!active) return;
      const errName = err instanceof Error ? err.name : '';
      const errMsg = err instanceof Error ? err.message : String(err ?? '');
      if (errName === 'AbortError' || errMsg.includes('AbortError')) {
        return;
      }
      window.clearTimeout(safetyTimer);
      setLoading(false);
      try {
        handleFirestoreError(err, op, path);
      } catch (wrapped) {
        if (active) {
          setFirestoreError(wrapped instanceof Error ? wrapped.message : String(wrapped));
        }
      }
    };

    unsubs.push(
      onSnapshot(
        doc(db, 'remote_config', 'android_prod'),
        (snap) => {
          setRemoteConfig(snap.exists() ? (snap.data() as RemoteConfigDoc) : null);
          markResolved();
        },
        onError('remote_config/android_prod', OperationType.GET)
      )
    );

    const flagsQuery = isBootstrappedOwner
      ? collection(db, 'feature_flags')
      : query(collection(db, 'feature_flags'), where('enabled', 'in', [true, false]));

    unsubs.push(
      onSnapshot(
        flagsQuery,
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<FeatureFlagDoc, 'id'>) }))
            .sort((a, b) => a.flagKey.localeCompare(b.flagKey));
          setFlags(items);
          markResolved();
        },
        onError('feature_flags', OperationType.LIST)
      )
    );

    const announcementsQuery = isBootstrappedOwner
      ? collection(db, 'announcements')
      : query(collection(db, 'announcements'), where('active', '==', true));

    unsubs.push(
      onSnapshot(
        announcementsQuery,
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<AnnouncementDoc, 'id'>) }))
            .sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
          setAnnouncements(items);
          markResolved();
        },
        onError('announcements', OperationType.LIST)
      )
    );

    if (isBootstrappedOwner) {
      unsubs.push(
        onSnapshot(
          collection(db, 'feedback_items'),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<FeedbackItemDoc, 'id'>) }))
              .sort((a, b) => b.votesCount - a.votesCount || (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
            setPublicFeedback(items);
            setOwnFeedback([]);
            markResolved();
          },
          onError('feedback_items', OperationType.LIST)
        )
      );
    } else {
      unsubs.push(
        onSnapshot(
          query(collection(db, 'feedback_items'), where('visibility', '==', 'public')),
          (snap) => {
            const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FeedbackItemDoc, 'id'>) }));
            setPublicFeedback(items);
            markResolved();
          },
          onError('feedback_items', OperationType.LIST)
        )
      );

      if (user) {
        unsubs.push(
          onSnapshot(
            query(collection(db, 'feedback_items'), where('authorUid', '==', user.uid)),
            (snap) => {
              const items = snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FeedbackItemDoc, 'id'>) }));
              setOwnFeedback(items);
            },
            onError('feedback_items', OperationType.LIST)
          )
        );
      } else {
        setOwnFeedback([]);
      }
    }

    if (isBootstrappedOwner) {
      unsubs.push(
        onSnapshot(
          collection(db, 'app_metrics'),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<PlatformMetricDoc, 'id'>) }))
              .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
            setMetrics(items);
            markResolved();
          },
          onError('app_metrics', OperationType.LIST)
        )
      );

      unsubs.push(
        onSnapshot(
          collection(db, 'admins'),
          (snap) => {
            const items = snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUserDoc, 'id'>) }))
              .sort((a, b) => a.displayName.localeCompare(b.displayName));
            setAdmins(items);
            markResolved();
          },
          onError('admins', OperationType.LIST)
        )
      );
    } else {
      setMetrics([]);
      setAdmins([]);
    }

    return () => {
      active = false;
      window.clearTimeout(safetyTimer);
      unsubs.forEach((fn) => fn());
    };
  }, [authReady, user?.uid, isBootstrappedOwner]);

  const mergedMap = new Map<string, FeedbackItemDoc>();
  for (const item of publicFeedback) mergedMap.set(item.id, item);
  for (const item of ownFeedback) mergedMap.set(item.id, item);
  const feedbackItems = Array.from(mergedMap.values()).sort(
    (a, b) => b.votesCount - a.votesCount || (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0)
  );

  return {
    remoteConfig,
    flags,
    announcements,
    feedbackItems,
    metrics,
    admins,
    loading,
    firestoreError,
  };
}
