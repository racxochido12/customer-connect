import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';

import { auth, db } from '@/services/firebase';
import type { UserProfile, UserRole } from '@/types/models';

const USERS = 'users';

/**
 * Set while registerWithEmail is creating the profile document.
 * onAuthStateChanged fires as soon as the Auth account exists, before the profile is written;
 * AuthContext awaits this instead of creating a second (nameless) profile.
 */
let pendingRegistration: Promise<unknown> | null = null;

export function getPendingRegistration(): Promise<unknown> | null {
  return pendingRegistration;
}

export async function registerWithEmail(email: string, password: string, displayName: string): Promise<User> {
  const name = displayName.trim();
  const run = (async () => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await setDoc(doc(db, USERS, cred.user.uid), {
      email: cred.user.email,
      displayName: name || null,
      role: 'client' satisfies UserRole,
      createdAt: serverTimestamp(),
    });
    if (name) {
      await updateProfile(cred.user, { displayName: name });
    }
    return cred.user;
  })();
  pendingRegistration = run;
  try {
    return await run;
  } finally {
    pendingRegistration = null;
  }
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const snap = await getDoc(doc(db, USERS, uid));
  if (!snap.exists()) return null;
  const data = snap.data();
  return {
    uid,
    email: data.email ?? '',
    displayName: data.displayName ?? undefined,
    role: (data.role as UserRole) ?? 'client',
    expoPushToken: data.expoPushToken ?? null,
    createdAt: data.createdAt,
  };
}

/** Creates the profile for accounts that have none (e.g. created in the Firebase console). */
export async function createMissingProfile(user: User): Promise<void> {
  await setDoc(doc(db, USERS, user.uid), {
    email: user.email ?? '',
    displayName: user.displayName ?? null,
    role: 'client' satisfies UserRole,
    createdAt: serverTimestamp(),
  });
}

export async function saveExpoPushToken(uid: string, token: string | null): Promise<void> {
  await setDoc(doc(db, USERS, uid), { expoPushToken: token, updatedAt: serverTimestamp() }, { merge: true });
}
