import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import {
  getAuth,
  GoogleAuthProvider,
  setPersistence,
  browserLocalPersistence,
  inMemoryPersistence,
  Auth,
} from 'firebase/auth';
import { getFirestore, doc, getDocFromServer, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

// Client configuration provided directly by project owner for pixelgrow-digital-agency.
export const firebaseConfig = {
  apiKey: 'AIzaSyBQBM53z0a5jm24ECyVavrvrSlctqI9Emc',
  authDomain: 'pixelgrow-digital-agency.firebaseapp.com',
  projectId: 'pixelgrow-digital-agency',
  storageBucket: 'pixelgrow-digital-agency.firebasestorage.app',
  messagingSenderId: '748851392826',
  appId: '1:748851392826:web:356b40e1cd3a6c5eeb2003',
  measurementId: 'G-HP0G1MJL0R',
};

export const ADMIN_EMAIL = 'skpantho.bd@gmail.com';

let initError: string | null = null;
let appInstance: FirebaseApp | null = null;
let authInstance: Auth | null = null;
let dbInstance: Firestore | null = null;
let storageInstance: FirebaseStorage | null = null;

try {
  appInstance = getApps().length ? getApp() : initializeApp(firebaseConfig);
  authInstance = getAuth(appInstance);
  dbInstance = getFirestore(appInstance);
  storageInstance = getStorage(appInstance);

  // Gracefully fall back to in-memory auth persistence inside restricted sandboxed iframes
  if (typeof window !== 'undefined' && authInstance) {
    setPersistence(authInstance, browserLocalPersistence).catch(() => {
      if (authInstance) {
        setPersistence(authInstance, inMemoryPersistence).catch(() => {
          // Ignore persistence fallback errors
        });
      }
    });
  }
} catch (err) {
  initError = err instanceof Error ? err.message : 'Unable to initialize Firebase SDK.';
  console.error('Firebase initialization error:', initError);
}

export const firebaseInitError = initError;
export const auth = authInstance as Auth;
export const db = dbInstance as Firestore;
export const storage = storageInstance as FirebaseStorage;
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (typeof window !== 'undefined' && appInstance) {
  isSupported()
    .then((supported) => {
      if (supported && appInstance) {
        try {
          getAnalytics(appInstance);
        } catch {
          // Analytics unavailable in current browser context
        }
      }
    })
    .catch(() => {
      // Analytics unsupported in current environment
    });
}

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
      userId: authInstance?.currentUser?.uid,
      email: authInstance?.currentUser?.email,
      emailVerified: authInstance?.currentUser?.emailVerified,
      isAnonymous: authInstance?.currentUser?.isAnonymous,
      tenantId: authInstance?.currentUser?.tenantId,
      providerInfo:
        authInstance?.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function isPermissionError(error: unknown): boolean {
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.includes('Missing or insufficient permissions') ||
    msg.includes('permission-denied') ||
    msg.includes('PERMISSION_DENIED')
  );
}

let connectionTested = false;
export async function testConnection(): Promise<{ ok: boolean; message?: string }> {
  if (initError || !dbInstance) {
    return {
      ok: false,
      message: initError || 'Firebase services are temporarily unavailable.',
    };
  }
  if (connectionTested) return { ok: true };
  connectionTested = true;
  try {
    await getDocFromServer(doc(dbInstance, 'test', 'connection'));
    return { ok: true };
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error);
    if (msg.includes('the client is offline')) {
      return {
        ok: false,
        message: 'Unable to reach Firebase right now. Check your internet connection and project settings.',
      };
    }
    return { ok: true };
  }
}
