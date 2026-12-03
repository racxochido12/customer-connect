import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '@/services/firebase';
import type { UserProfile, UserRole } from '@/types/models';

const USERS = 'users';

export async function registerWithEmail(
  email: string,
  password: string,
  displayName: string,
  role: UserRole = 'client'
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  if (displayName.trim()) {
    await updateProfile(cred.user, { displayName: displayName.trim() });
  }
  await setDoc(doc(db, USERS, cred.user.uid), {
    email: cred.user.email,
    displayName: displayName.trim() || null,
    role,
    createdAt: serverTimestamp(),
  });
  return cred.user;
}

export async function signInWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  return cred.user;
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

export async function saveExpoPushToken(uid: string, token: string | null): Promise<void> {
  await setDoc(
    doc(db, USERS, uid),
    { expoPushToken: token, updatedAt: serverTimestamp() },
    { merge: true }
  );
}
