import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
} from '../firebase';

interface FirebaseContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  isBootstrappedOwner: boolean;
  authBusy: boolean;
  authError: string | null;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue | null>(null);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBootstrappedOwner, setIsBootstrappedOwner] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);

      if (!nextUser) {
        setIsAdmin(false);
        setIsBootstrappedOwner(false);
        setAuthReady(true);
        return;
      }

      const ownerMatch =
        nextUser.emailVerified === true &&
        nextUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

      setIsBootstrappedOwner(ownerMatch);

      if (ownerMatch) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }

      if (nextUser.emailVerified) {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          if (active) setIsAdmin(adminSnap.exists());
        } catch {
          if (active) setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }

      if (active) setAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signInWithGoogle = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user') || msg.includes('cancelled-popup-request')) {
        return;
      }
      if (msg.includes('auth/unauthorized-domain')) {
        const host = window.location.hostname;
        setAuthError(
          `এই ডোমেইনটি (${host}) এখনো Firebase Authorized Domains-এ যুক্ত করা হয়নি। Firebase Console → Authentication → Settings → Authorized domains-এ "${host}" যোগ করুন, অথবা AI Studio প্রিভিউ লিংক থেকে সাইন ইন করুন।`
        );
      } else if (msg.includes('auth/popup-blocked')) {
        setAuthError(
          'ব্রাউজার পপ-আপ ব্লক করেছে। অনুগ্রহ করে Brave/Chrome-এ এই সাইটের জন্য Pop-ups অনুমোদন করে আবার চেষ্টা করুন।'
        );
      } else {
        setAuthError(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const signOutUser = async () => {
    setAuthBusy(true);
    setAuthError(null);
    try {
      await signOut(auth);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : String(err));
    } finally {
      setAuthBusy(false);
    }
  };

  return (
    <FirebaseContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        isBootstrappedOwner,
        authBusy,
        authError,
        signInWithGoogle,
        signOutUser,
        clearAuthError: () => setAuthError(null),
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
}

export function useFirebase(): FirebaseContextValue {
  const ctx = useContext(FirebaseContext);
  if (!ctx) throw new Error('useFirebase must be used inside FirebaseProvider');
  return ctx;
}
