import { collection, doc, getCountFromServer, getDocs, orderBy, query, updateDoc } from 'firebase/firestore';

import { db } from '@/services/firebase';
import type { UserProfile, UserRole } from '@/types/models';

const USERS = 'users';

export async function fetchAllUsers(): Promise<UserProfile[]> {
  const q = query(collection(db, USERS), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const data = d.data();
    return {
      uid: d.id,
      email: data.email ?? '',
      displayName: data.displayName ?? undefined,
      role: data.role ?? 'client',
      expoPushToken: data.expoPushToken ?? null,
      createdAt: data.createdAt,
    } as UserProfile;
  });
}

/** Counts users on the server without downloading every document. */
export async function countUsers(): Promise<number> {
  const snap = await getCountFromServer(collection(db, USERS));
  return snap.data().count;
}

/** Admin only (enforced by firestore.rules). */
export async function setUserRole(uid: string, role: UserRole): Promise<void> {
  await updateDoc(doc(db, USERS, uid), { role });
}
