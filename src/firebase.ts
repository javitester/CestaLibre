import { initializeApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';
import type { AppState } from './types';

import type { FirebaseApp } from 'firebase/app';
import type { Auth } from 'firebase/auth';
import type { Firestore } from 'firebase/firestore';

let app: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;

try {
  app = initializeApp(firebaseConfig);
  dbInstance = getFirestore(app, firebaseConfig.firestoreDatabaseId);
  authInstance = getAuth(app);
} catch (initErr) {
  console.warn('Firebase init skipped (local mode active):', initErr);
}

export const db = dbInstance;
export const auth = authInstance;

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
      userId: auth?.currentUser?.uid,
      email: auth?.currentUser?.email,
      emailVerified: auth?.currentUser?.emailVerified,
      isAnonymous: auth?.currentUser?.isAnonymous,
      tenantId: auth?.currentUser?.tenantId,
      providerInfo:
        auth?.currentUser?.providerData?.map((provider) => ({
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

async function testConnection() {
  if (!db) return;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}
void testConnection();

export type SyncedPlannerPayload = Pick<
  AppState,
  | 'config'
  | 'weeklyMenu'
  | 'monthlyMenu'
  | 'customRecipes'
  | 'customIngredients'
  | 'usedRecipeHistory'
  | 'pantry'
  | 'checkedItems'
  | 'superOverrides'
  | 'customPrices'
  | 'manualItems'
  | 'savedWeeks'
  | 'savedMonths'
  | 'favoriteRecipes'
>;

/** Recursively strips `undefined` values because Firestore rejects them. */
function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)).filter((item) => item !== undefined) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function sliceMap<V>(obj: Record<string, V> | undefined, maxEntries: number): Record<string, V> {
  const entries = Object.entries(obj || {}).slice(0, maxEntries);
  return Object.fromEntries(entries);
}

/** Ensures outgoing planner payloads strictly match firebase-blueprint.json & firestore.rules bounds. */
function buildBoundedPlannerPayload(state: AppState): SyncedPlannerPayload {
  return stripUndefined({
    config: state.config,
    weeklyMenu: sliceMap(state.weeklyMenu, 10) as AppState['weeklyMenu'],
    monthlyMenu: (state.monthlyMenu || []).slice(0, 4),
    customRecipes: sliceMap(state.customRecipes, 150),
    customIngredients: sliceMap(state.customIngredients, 300),
    usedRecipeHistory: (state.usedRecipeHistory || [])
      .filter((s): s is string => typeof s === 'string')
      .slice(0, 80),
    pantry: sliceMap(state.pantry, 300),
    checkedItems: sliceMap(state.checkedItems, 400),
    superOverrides: sliceMap(state.superOverrides, 200),
    customPrices: sliceMap(state.customPrices, 400),
    manualItems: (state.manualItems || []).slice(0, 100),
    savedWeeks: (state.savedWeeks || []).slice(0, 50),
    savedMonths: (state.savedMonths || []).slice(0, 24),
    favoriteRecipes: (state.favoriteRecipes || [])
      .filter((s): s is string => typeof s === 'string')
      .slice(0, 200),
  });
}

export async function signInWithGoogle(): Promise<User> {
  if (!auth) {
    throw new Error('La sincronización en la nube no está disponible en modo privado del navegador.');
  }
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    const code = (error as { code?: string })?.code || '';
    if (code === 'auth/popup-blocked') {
      throw new Error('Tu navegador bloqueó la ventana de Google. Permite ventanas emergentes o prueba en Chrome.');
    }
    throw error;
  }
}

export async function signOutUser(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}

export function subscribeAuthState(callback: (user: User | null) => void): Unsubscribe {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/** Creates or refreshes `/users/{uid}` first so Master Gate checks always succeed. */
export async function ensureUserProfile(user: User): Promise<void> {
  if (!db) return;
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const profileFields: Record<string, unknown> = {
    updatedAt: serverTimestamp(),
  };
  if (user.displayName) profileFields.displayName = user.displayName.slice(0, 120);
  if (user.email) profileFields.email = user.email.slice(0, 200);
  if (user.photoURL) profileFields.photoURL = user.photoURL.slice(0, 500);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        uid: user.uid,
        ...profileFields,
        createdAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, profileFields);
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchCloudPlannerState(
  uid: string
): Promise<{ exists: boolean; data?: Partial<SyncedPlannerPayload> }> {
  if (!db) return { exists: false };
  const path = `users/${uid}/sync/planner`;
  try {
    const snap = await getDoc(doc(db, 'users', uid, 'sync', 'planner'));
    if (!snap.exists()) return { exists: false };
    return { exists: true, data: snap.data() as Partial<SyncedPlannerPayload> };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function savePlannerStateToCloud(
  uid: string,
  state: AppState,
  existsInCloud: boolean
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}/sync/planner`;
  const ref = doc(db, 'users', uid, 'sync', 'planner');
  const payload = buildBoundedPlannerPayload(state);

  try {
    if (!existsInCloud) {
      await setDoc(ref, {
        ownerId: uid,
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...payload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, existsInCloud ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export function subscribePlannerSync(
  uid: string,
  onRemoteData: (data: Partial<SyncedPlannerPayload>) => void,
  onSyncError: (message: string) => void
): Unsubscribe {
  if (!db) return () => {};
  const path = `users/${uid}/sync/planner`;
  const ref = doc(db, 'users', uid, 'sync', 'planner');
  return onSnapshot(
    ref,
    (snapshot) => {
      if (snapshot.metadata.hasPendingWrites) return;
      if (!snapshot.exists()) return;
      onRemoteData(snapshot.data() as Partial<SyncedPlannerPayload>);
    },
    (error) => {
      try {
        handleFirestoreError(error, OperationType.GET, path);
      } catch (wrapped) {
        onSyncError(wrapped instanceof Error ? wrapped.message : 'Error de sincronización');
      }
    }
  );
}
