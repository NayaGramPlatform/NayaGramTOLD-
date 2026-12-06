import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  enableNetwork,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);

let firestoreInstance: Firestore;
try {
  firestoreInstance = initializeFirestore(
    app,
    {
      experimentalAutoDetectLongPolling: true,
    },
    firebaseConfig.firestoreDatabaseId
  );
} catch {
  firestoreInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
}

export const db = firestoreInstance;
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => {
    void enableNetwork(db).catch(() => {});
  });
}

export const FIREBASE_META = {
  projectId: firebaseConfig.projectId,
  firestoreDatabaseId: firebaseConfig.firestoreDatabaseId,
  authDomain: firebaseConfig.authDomain,
} as const;

export function formatFriendlyError(input: unknown, lang: 'bn' | 'en' = 'bn'): string {
  const raw = input instanceof Error ? input.message : String(input ?? '');
  let extracted = raw;
  try {
    const parsed = JSON.parse(raw) as { error?: string };
    if (parsed && typeof parsed.error === 'string') {
      extracted = parsed.error;
    }
  } catch {
    // Not JSON; keep raw message
  }

  const lower = extracted.toLowerCase();
  if (lower.includes('client is offline') || lower.includes('network') || lower.includes('failed to fetch')) {
    return lang === 'bn'
      ? 'ইন্টারনেট সংযোগ বিচ্ছিন্ন অথবা ব্রাউজার (Brave Shields) Firestore সংযোগ ব্লক করেছে। ইন্টারনেট চালু করে পেজটি রিলোড করুন।'
      : 'Connection offline or blocked by browser shields. Check your internet connection and reload.';
  }
  if (lower.includes('missing or insufficient permissions') || lower.includes('permission-denied')) {
    return lang === 'bn'
      ? 'অ্যাডমিন অনুমোদন পাওয়া যায়নি। অনুগ্রহ করে ভেরিফাইড Google অ্যাকাউন্ট (nghuzayfa@gmail.com) দিয়ে সাইন ইন করুন।'
      : 'Admin permission required. Please sign in with your verified Google owner account (nghuzayfa@gmail.com).';
  }
  if (lower.includes('unauthorized-domain')) {
    return lang === 'bn'
      ? 'এই ডোমেইনটি Firebase Authorized Domains-এ যুক্ত করা নেই।'
      : 'This domain is not listed in Firebase Authorized Domains.';
  }
  return extracted.length > 180 ? `${extracted.slice(0, 177)}...` : extracted;
}

export const BOOTSTRAP_ADMIN_EMAIL = 'nghuzayfa@gmail.com';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionTested = false;

export async function testConnection(): Promise<boolean> {
  if (connectionTested) return true;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && (error.name === 'AbortError' || error.message.includes('AbortError'))) {
      return true;
    }
    if (error instanceof Error && error.message.includes('the client is offline')) {
      try {
        await enableNetwork(db);
        await new Promise((resolve) => setTimeout(resolve, 1500));
        await getDocFromServer(doc(db, 'test', 'connection'));
        return true;
      } catch (retryError) {
        if (retryError instanceof Error && retryError.name === 'AbortError') {
          return true;
        }
        if (retryError instanceof Error && retryError.message.includes('the client is offline')) {
          console.warn('Firestore backend temporarily unreachable (client offline).');
          return false;
        }
        return true;
      }
    }
    return true;
  }
}

void testConnection().catch(() => {});
