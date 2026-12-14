import { FirebaseApp, initializeApp } from 'firebase/app';
import { Auth, getAuth } from 'firebase/auth';
import { doc, Firestore, getDocFromServer, initializeFirestore } from 'firebase/firestore';
import rawAppletConfig from '../firebase-applet-config.json';

export const LEGACY_DISCONNECTED_PROJECT_ID = 'netguard-ai-e6dab';

interface PublicFirebaseConfig {
  projectId: string;
  appId: string;
  apiKey: string;
  authDomain: string;
  firestoreDatabaseId: string;
  storageBucket: string;
  messagingSenderId: string;
  measurementId?: string;
}

const envMeta = (import.meta as unknown as { env?: Record<string, string | undefined> }).env || {};

const resolvedConfig: PublicFirebaseConfig = {
  projectId: (envMeta.VITE_FIREBASE_PROJECT_ID || rawAppletConfig.projectId || '').trim(),
  appId: (envMeta.VITE_FIREBASE_APP_ID || rawAppletConfig.appId || '').trim(),
  apiKey: (envMeta.VITE_FIREBASE_API_KEY || rawAppletConfig.apiKey || '').trim(),
  authDomain: (envMeta.VITE_FIREBASE_AUTH_DOMAIN || rawAppletConfig.authDomain || '').trim(),
  firestoreDatabaseId: (
    envMeta.VITE_FIREBASE_DATABASE_ID ||
    rawAppletConfig.firestoreDatabaseId ||
    '(default)'
  ).trim(),
  storageBucket: (envMeta.VITE_FIREBASE_STORAGE_BUCKET || rawAppletConfig.storageBucket || '').trim(),
  messagingSenderId: (
    envMeta.VITE_FIREBASE_MESSAGING_SENDER_ID ||
    rawAppletConfig.messagingSenderId ||
    ''
  ).trim(),
  measurementId: (envMeta.VITE_FIREBASE_MEASUREMENT_ID || rawAppletConfig.measurementId || '').trim(),
};

export const isLegacyProjectBlocked =
  resolvedConfig.projectId === LEGACY_DISCONNECTED_PROJECT_ID;

export const isFirebaseConfigured = Boolean(
  resolvedConfig.projectId &&
    resolvedConfig.apiKey &&
    resolvedConfig.appId &&
    !isLegacyProjectBlocked
);

export const firebaseConfigStatusMessage = isLegacyProjectBlocked
  ? 'تم حظر الاتصال بالمشروع القديم. يجب ربط مشروع Firebase المستقل الجديد (Eqraa Wartel Academy).'
  : !isFirebaseConfigured
  ? 'تم فصل قاعدة البيانات القديمة بنجاح، والمنصة بانتظار ربط مشروع Firebase المستقل الجديد (Eqraa Wartel Academy).'
  : '';

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;

if (isFirebaseConfigured) {
  appInstance = initializeApp({
    apiKey: resolvedConfig.apiKey,
    authDomain: resolvedConfig.authDomain || `${resolvedConfig.projectId}.firebaseapp.com`,
    projectId: resolvedConfig.projectId,
    storageBucket: resolvedConfig.storageBucket || `${resolvedConfig.projectId}.firebasestorage.app`,
    messagingSenderId: resolvedConfig.messagingSenderId,
    appId: resolvedConfig.appId,
    measurementId: resolvedConfig.measurementId || undefined,
  });

  dbInstance = initializeFirestore(
    appInstance,
    { experimentalForceLongPolling: true },
    resolvedConfig.firestoreDatabaseId || '(default)'
  );
  authInstance = getAuth(appInstance);
}

export const app = appInstance;
export const db = dbInstance;
export const auth = authInstance;
export const firebaseProjectId = isFirebaseConfigured ? resolvedConfig.projectId : '';
export const firestoreDatabaseId = isFirebaseConfigured
  ? resolvedConfig.firestoreDatabaseId || '(default)'
  : '';

export function requireDb(): Firestore {
  if (!dbInstance) {
    throw new Error(
      firebaseConfigStatusMessage ||
        'قاعدة بيانات الأكاديمية غير مربوطة بعد بمشروع Firebase الجديد.'
    );
  }
  return dbInstance;
}

export function requireAuth(): Auth {
  if (!authInstance) {
    throw new Error(
      firebaseConfigStatusMessage ||
        'خدمة المصادقة غير مربوطة بعد بمشروع Firebase الجديد.'
    );
  }
  return authInstance;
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
  const currentUser = authInstance?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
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

export async function testConnection(): Promise<void> {
  if (!dbInstance || !isFirebaseConfigured) return;
  try {
    await getDocFromServer(doc(dbInstance, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration: the client is offline.');
    }
  }
}

if (isFirebaseConfigured) {
  void testConnection();
}
