import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';

import { db } from '@/services/firebase';
import type { Service } from '@/types/models';

const COL = 'services';

export function subscribeServices(
  onData: (items: Service[]) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: Service[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Service, 'id'>),
      }));
      onData(items);
    },
    (err) => onError?.(err as Error)
  );
}

export async function fetchAllServices(): Promise<Service[]> {
  const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Service, 'id'>),
  }));
}

export async function createService(input: {
  title: string;
  description: string;
  icon?: string;
}): Promise<void> {
  await addDoc(collection(db, COL), {
    title: input.title.trim(),
    description: input.description.trim(),
    icon: input.icon?.trim() ?? '',
    createdAt: serverTimestamp(),
  });
}

export async function updateService(
  serviceId: string,
  input: { title: string; description: string; icon?: string }
): Promise<void> {
  await updateDoc(doc(db, COL, serviceId), {
    title: input.title.trim(),
    description: input.description.trim(),
    icon: input.icon?.trim() ?? '',
  });
}

export async function deleteService(serviceId: string): Promise<void> {
  await deleteDoc(doc(db, COL, serviceId));
}

