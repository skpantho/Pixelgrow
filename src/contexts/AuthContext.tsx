import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  auth,
  db,
  googleProvider,
  testConnection,
} from '../lib/firebase';
import { UserProfile, UserRole } from '../types';
import { clampText, LIMITS } from '../lib/validation';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  firestoreWarning: string | null;
  setFirestoreWarning: (msg: string | null) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (params: {
    email: string;
    password: string;
    displayName: string;
    company?: string;
  }) => Promise<void>;
  updateAccountProfile: (params: {
    displayName: string;
    company: string;
    phone: string;
    billingAddress: string;
  }) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [firestoreWarning, setFirestoreWarning] = useState<string | null>(null);

  const resolveRole = (fbUser: User, storedRole?: UserRole): UserRole => {
    if (fbUser.emailVerified && fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      return 'admin';
    }
    return storedRole === 'admin' ? 'admin' : 'client';
  };

  const syncUserProfile = async (
    fbUser: User,
    extra?: { displayName?: string; company?: string }
  ): Promise<UserProfile> => {
    const baseRole = resolveRole(fbUser);
    const fallbackProfile: UserProfile = {
      uid: fbUser.uid,
      displayName: clampText(extra?.displayName || fbUser.displayName || fbUser.email?.split('@')[0] || 'Client', LIMITS.displayName),
      company: clampText(extra?.company || '', LIMITS.company),
      role: baseRole,
      photoURL: fbUser.photoURL || '',
      email: fbUser.email || '',
      phone: '',
      billingAddress: '',
    };

    try {
      const userRef = doc(db, 'users', fbUser.uid);
      const snap = await getDoc(userRef);

      let mergedRole: UserRole = baseRole;
      let storedData: Partial<UserProfile> = {};

      if (snap.exists()) {
        storedData = snap.data() as Partial<UserProfile>;
        mergedRole = resolveRole(fbUser, storedData.role);
        if (extra?.displayName || extra?.company) {
          await updateDoc(userRef, {
            displayName: clampText(extra.displayName || storedData.displayName || fallbackProfile.displayName, LIMITS.displayName),
            company: clampText(extra.company ?? storedData.company ?? '', LIMITS.company),
            updatedAt: serverTimestamp(),
          });
        }
      } else {
        await setDoc(userRef, {
          uid: fbUser.uid,
          displayName: fallbackProfile.displayName,
          company: fallbackProfile.company,
          role: mergedRole,
          photoURL: fbUser.photoURL || '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      // Check isolated private PII doc
      let privateData: { email?: string; phone?: string; billingAddress?: string } = {};
      try {
        const privRef = doc(db, 'users', fbUser.uid, 'private', 'info');
        const privSnap = await getDoc(privRef);
        if (privSnap.exists()) {
          privateData = privSnap.data() as { email?: string; phone?: string; billingAddress?: string };
        } else if (fbUser.email) {
          await setDoc(privRef, {
            email: clampText(fbUser.email, LIMITS.email),
            phone: '',
            billingAddress: '',
            updatedAt: serverTimestamp(),
          });
          privateData = { email: fbUser.email };
        }
      } catch {
        // Keep moving with auth email if private doc rules aren't yet deployed
      }

      setFirestoreWarning(null);

      return {
        uid: fbUser.uid,
        displayName: (extra?.displayName || storedData.displayName || fallbackProfile.displayName),
        company: extra?.company ?? storedData.company ?? '',
        role: mergedRole,
        photoURL: storedData.photoURL || fbUser.photoURL || '',
        email: privateData.email || fbUser.email || '',
        phone: privateData.phone || '',
        billingAddress: privateData.billingAddress || '',
      };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (msg.includes('permission-denied') || msg.includes('Missing or insufficient permissions')) {
        setFirestoreWarning(
          'Your Firebase project rules need to be published before data can sync. Copy the included firestore.rules and storage.rules into your Firebase Console.'
        );
      } else if (msg.includes('client is offline') || msg.includes('database')) {
        setFirestoreWarning(
          'Firestore database is not reachable yet. Verify Cloud Firestore is created in your pixelgrow-digital-agency Firebase Console.'
        );
      }
      return fallbackProfile;
    }
  };

  useEffect(() => {
    let active = true;
    testConnection().then((res) => {
      if (!active || res.ok) return;
      if (res.message) setFirestoreWarning(res.message);
    });

    if (!auth) {
      setAuthReady(true);
      return () => {
        active = false;
      };
    }

    let unsubscribe: (() => void) | undefined;
    try {
      unsubscribe = onAuthStateChanged(
        auth,
        async (fbUser) => {
          if (!active) return;
          setUser(fbUser);
          if (fbUser) {
            const synced = await syncUserProfile(fbUser);
            if (active) setProfile(synced);
          } else {
            setProfile(null);
          }
          if (active) setAuthReady(true);
        },
        (err) => {
          console.error('Auth listener error:', err);
          if (active) setAuthReady(true);
        }
      );
    } catch (err) {
      console.error('Auth init listener failed:', err);
      if (active) setAuthReady(true);
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, []);

  const signInWithGoogle = async () => {
    const cred = await signInWithPopup(auth, googleProvider);
    const synced = await syncUserProfile(cred.user);
    setProfile(synced);
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    const synced = await syncUserProfile(cred.user);
    setProfile(synced);
  };

  const signUpWithEmail = async ({
    email,
    password,
    displayName,
    company,
  }: {
    email: string;
    password: string;
    displayName: string;
    company?: string;
  }) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, { displayName: clampText(displayName, LIMITS.displayName) });
    try {
      await sendEmailVerification(cred.user);
    } catch {
      // Verification email dispatch is best-effort
    }
    const synced = await syncUserProfile(cred.user, { displayName, company });
    setProfile(synced);
  };

  const updateAccountProfile = async ({
    displayName,
    company,
    phone,
    billingAddress,
  }: {
    displayName: string;
    company: string;
    phone: string;
    billingAddress: string;
  }) => {
    if (!user) return;
    const safeName = clampText(displayName, LIMITS.displayName);
    const safeCompany = clampText(company, LIMITS.company);
    const safePhone = clampText(phone, LIMITS.phone);
    const safeAddress = clampText(billingAddress, LIMITS.billingAddress);

    await updateProfile(user, { displayName: safeName });
    await updateDoc(doc(db, 'users', user.uid), {
      displayName: safeName,
      company: safeCompany,
      updatedAt: serverTimestamp(),
    });
    await setDoc(
      doc(db, 'users', user.uid, 'private', 'info'),
      {
        email: clampText(user.email || '', LIMITS.email),
        phone: safePhone,
        billingAddress: safeAddress,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );

    setProfile((prev) =>
      prev
        ? {
            ...prev,
            displayName: safeName,
            company: safeCompany,
            phone: safePhone,
            billingAddress: safeAddress,
          }
        : prev
    );
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
    setProfile(null);
  };

  const isAdmin = profile?.role === 'admin';

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        firestoreWarning,
        setFirestoreWarning,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        updateAccountProfile,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
