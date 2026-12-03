import {
  addDoc,
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db } from '@/services/firebase';
import type { Question, QuestionStatus } from '@/types/models';

const COL = 'questions';

export function subscribeQuestionsForUser(
  userId: string,
  onData: (items: Question[]) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  const q = query(collection(db, COL), where('userId', '==', userId), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: Question[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Question, 'id'>),
      }));
      onData(items);
    },
    (err) => onError?.(err as Error)
  );
}

export async function fetchAllQuestions(): Promise<Question[]> {
  const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Question, 'id'>),
  }));
}

export function subscribeAllQuestions(
  onData: (items: Question[]) => void,
  onError?: (e: Error) => void
): Unsubscribe {
  const q = query(collection(db, COL), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      const items: Question[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Question, 'id'>),
      }));
      onData(items);
    },
    (err) => onError?.(err as Error)
  );
}

export async function createQuestion(input: {
  userId: string;
  userEmail: string;
  subject: string;
  body: string;
}): Promise<void> {
  await addDoc(collection(db, COL), {
    userId: input.userId,
    userEmail: input.userEmail,
    subject: input.subject.trim(),
    body: input.body.trim(),
    status: 'pending' as QuestionStatus,
    createdAt: serverTimestamp(),
  });
}

export async function answerQuestion(
  questionId: string,
  answer: string,
  answeredByUid: string
): Promise<void> {
  await updateDoc(doc(db, COL, questionId), {
    answer: answer.trim(),
    status: 'answered' as QuestionStatus,
    answeredAt: serverTimestamp(),
    answeredBy: answeredByUid,
  });
}
