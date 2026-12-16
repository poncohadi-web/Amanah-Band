import { initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  User,
  UserCredential,
} from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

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
  path: string | null,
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

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export function isGmailAccount(email: string | null | undefined): boolean {
  return typeof email === 'string' && /^[^@\s]+@gmail\.com$/i.test(email.trim());
}

export const REGISTERED_PERSONNEL_EMAILS = ['ponco.hadi@gmail.com'] as const;

export function isRegisteredPersonnelEmail(email: string | null | undefined): boolean {
  if (typeof email !== 'string') return false;
  const normalized = email.trim().toLowerCase();
  return (REGISTERED_PERSONNEL_EMAILS as readonly string[]).includes(normalized);
}

export function isAuthorizedPersonnel(user: User | null | undefined): boolean {
  return Boolean(user && user.emailVerified && isRegisteredPersonnelEmail(user.email));
}

export async function signInWithGoogle(): Promise<UserCredential> {
  const credential = await signInWithPopup(auth, googleProvider);
  if (!isGmailAccount(credential.user.email)) {
    await signOut(auth);
    throw new Error('NON_GMAIL_ACCOUNT');
  }
  return credential;
}

export async function signInWithEmailPassword(
  email: string,
  password: string,
): Promise<UserCredential> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isGmailAccount(normalizedEmail)) {
    throw new Error('NON_GMAIL_ACCOUNT');
  }
  const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
  if (!isGmailAccount(credential.user.email)) {
    await signOut(auth);
    throw new Error('NON_GMAIL_ACCOUNT');
  }
  return credential;
}

export async function registerWithEmailPassword(
  email: string,
  password: string,
  displayName?: string,
): Promise<UserCredential> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isGmailAccount(normalizedEmail)) {
    throw new Error('NON_GMAIL_ACCOUNT');
  }
  const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
  const cleanName = displayName?.trim().slice(0, 100);
  if (cleanName) {
    await updateProfile(credential.user, { displayName: cleanName });
  }
  await sendEmailVerification(credential.user);
  return credential;
}

export async function resendVerificationEmail(user: User): Promise<void> {
  await sendEmailVerification(user);
}

export async function refreshEmailVerification(user: User): Promise<User | null> {
  await reload(user);
  const current = auth.currentUser;
  if (!current) return null;
  await current.getIdToken(true);
  return current;
}

export async function resetPasswordWithEmail(email: string): Promise<void> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!isGmailAccount(normalizedEmail)) {
    throw new Error('NON_GMAIL_ACCOUNT');
  }
  await sendPasswordResetEmail(auth, normalizedEmail);
}

export function signOutBand(): Promise<void> {
  return signOut(auth);
}
