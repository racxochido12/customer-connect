import { collection, getDocs, orderBy, query } from 'firebase/firestore';
import { db } from '@/services/firebase';
import type { UserProfile } from '@/types/models';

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
