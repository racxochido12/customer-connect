// Firestore security rules tests. Run with: npm run test:rules
// (starts the Firestore emulator, needs Java 11+).
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  setLogLevel,
  updateDoc,
  where,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { after, before, beforeEach, describe, it } from 'node:test';

let env;

const ALICE = { uid: 'alice', email: 'alice@example.com' };
const BOB = { uid: 'bob', email: 'bob@example.com' };
const ADMIN = { uid: 'admin', email: 'admin@example.com' };

const as = (u) => env.authenticatedContext(u.uid, { email: u.email }).firestore();
const anon = () => env.unauthenticatedContext().firestore();

before(async () => {
  setLogLevel('silent'); // expected PERMISSION_DENIED errors are noise here
  env = await initializeTestEnvironment({
    projectId: 'demo-customer-connect',
    firestore: { rules: readFileSync('firestore.rules', 'utf8') },
  });
});

after(async () => {
  await env?.cleanup();
});

beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'users/alice'), { email: ALICE.email, displayName: 'Alice', role: 'client' });
    await setDoc(doc(db, 'users/bob'), { email: BOB.email, displayName: 'Bob', role: 'client' });
    await setDoc(doc(db, 'users/admin'), { email: ADMIN.email, displayName: 'Admin', role: 'admin' });
    await setDoc(doc(db, 'questions/q-alice'), {
      userId: 'alice',
      userEmail: ALICE.email,
      subject: 'Hola',
      body: 'Pregunta',
      status: 'pending',
    });
    await setDoc(doc(db, 'questions/q-answered'), {
      userId: 'alice',
      userEmail: ALICE.email,
      subject: 'Vieja',
      body: 'Pregunta',
      status: 'answered',
      answer: 'Ya respondida',
    });
    await setDoc(doc(db, 'services/s1'), { title: 'Soporte', description: 'Ayuda', icon: '' });
  });
});

const question = (u, overrides = {}) => ({
  userId: u.uid,
  userEmail: u.email,
  subject: 'Asunto',
  body: 'Mi pregunta',
  status: 'pending',
  createdAt: serverTimestamp(),
  ...overrides,
});

describe('users', () => {
  it('a new user can create their own client profile', async () => {
    const carol = { uid: 'carol', email: 'carol@example.com' };
    await assertSucceeds(
      setDoc(doc(as(carol), 'users/carol'), {
        email: carol.email,
        displayName: 'Carol',
        role: 'client',
        createdAt: serverTimestamp(),
      })
    );
  });

  it('a new user cannot sign up as admin', async () => {
    const carol = { uid: 'carol', email: 'carol@example.com' };
    await assertFails(
      setDoc(doc(as(carol), 'users/carol'), {
        email: carol.email,
        displayName: null,
        role: 'admin',
        createdAt: serverTimestamp(),
      })
    );
  });

  it('users can change their name but not their role or email', async () => {
    const db = as(ALICE);
    await assertSucceeds(updateDoc(doc(db, 'users/alice'), { displayName: 'Alicia' }));
    await assertFails(updateDoc(doc(db, 'users/alice'), { role: 'admin' }));
    await assertFails(updateDoc(doc(db, 'users/alice'), { email: 'otro@example.com' }));
  });

  it('users cannot read other profiles; admins can', async () => {
    await assertFails(getDoc(doc(as(ALICE), 'users/bob')));
    await assertSucceeds(getDoc(doc(as(ADMIN), 'users/bob')));
  });

  it('admins can change another user role but not their own', async () => {
    const db = as(ADMIN);
    await assertSucceeds(updateDoc(doc(db, 'users/bob'), { role: 'admin' }));
    await assertFails(updateDoc(doc(db, 'users/admin'), { role: 'client' }));
    await assertFails(updateDoc(doc(db, 'users/bob'), { role: 'superuser' }));
  });
});

describe('questions', () => {
  it('a client can ask a question with their own email', async () => {
    await assertSucceeds(addDoc(collection(as(ALICE), 'questions'), question(ALICE)));
  });

  it('a client cannot use someone else\'s email (mail relay)', async () => {
    await assertFails(
      addDoc(collection(as(ALICE), 'questions'), question(ALICE, { userEmail: 'victim@example.com' }))
    );
  });

  it('a client cannot ask on behalf of another user', async () => {
    await assertFails(addDoc(collection(as(ALICE), 'questions'), question(ALICE, { userId: 'bob' })));
  });

  it('rejects pre-answered or oversized questions', async () => {
    const db = as(ALICE);
    await assertFails(addDoc(collection(db, 'questions'), question(ALICE, { answer: 'falsa' })));
    await assertFails(addDoc(collection(db, 'questions'), question(ALICE, { body: 'x'.repeat(2001) })));
    await assertFails(addDoc(collection(db, 'questions'), question(ALICE, { subject: '' })));
  });

  it('clients only read their own questions', async () => {
    await assertSucceeds(getDoc(doc(as(ALICE), 'questions/q-alice')));
    await assertFails(getDoc(doc(as(BOB), 'questions/q-alice')));
    await assertSucceeds(getDocs(query(collection(as(BOB), 'questions'), where('userId', '==', 'bob'))));
    await assertFails(getDocs(collection(as(BOB), 'questions')));
  });

  it('admins answer pending questions once', async () => {
    const answer = {
      answer: 'Respuesta',
      status: 'answered',
      answeredAt: serverTimestamp(),
      answeredBy: 'admin',
    };
    await assertSucceeds(updateDoc(doc(as(ADMIN), 'questions/q-alice'), answer));
    await assertFails(updateDoc(doc(as(ADMIN), 'questions/q-answered'), answer));
  });

  it('admins cannot sign an answer as someone else or edit the question', async () => {
    await assertFails(
      updateDoc(doc(as(ADMIN), 'questions/q-alice'), {
        answer: 'Respuesta',
        status: 'answered',
        answeredAt: serverTimestamp(),
        answeredBy: 'bob',
      })
    );
    await assertFails(updateDoc(doc(as(ADMIN), 'questions/q-alice'), { body: 'editada' }));
  });

  it('clients cannot answer', async () => {
    await assertFails(
      updateDoc(doc(as(ALICE), 'questions/q-alice'), {
        answer: 'yo mismo',
        status: 'answered',
        answeredAt: serverTimestamp(),
        answeredBy: 'alice',
      })
    );
  });
});

describe('services and company', () => {
  it('anyone can read services and company info', async () => {
    await assertSucceeds(getDoc(doc(anon(), 'services/s1')));
    await assertSucceeds(getDoc(doc(anon(), 'company_info/settings')));
  });

  it('only admins manage services, with valid fields', async () => {
    const service = { title: 'Nuevo', description: 'Desc', icon: 'build-outline', createdAt: serverTimestamp() };
    await assertFails(addDoc(collection(as(ALICE), 'services'), service));
    await assertSucceeds(addDoc(collection(as(ADMIN), 'services'), service));
    await assertFails(addDoc(collection(as(ADMIN), 'services'), { ...service, title: 'x'.repeat(81) }));
    await assertFails(deleteDoc(doc(as(ALICE), 'services/s1')));
    await assertSucceeds(deleteDoc(doc(as(ADMIN), 'services/s1')));
  });

  it('only admins edit company info, with known fields', async () => {
    const info = {
      about: 'A',
      mission: 'M',
      vision: 'V',
      contactEmail: 'hola@example.com',
      contactPhone: '',
      address: '',
      updatedAt: serverTimestamp(),
    };
    await assertFails(setDoc(doc(as(ALICE), 'company_info/settings'), info));
    await assertSucceeds(setDoc(doc(as(ADMIN), 'company_info/settings'), info, { merge: true }));
    await assertFails(setDoc(doc(as(ADMIN), 'company_info/settings'), { ...info, hacked: true }));
    await assertFails(setDoc(doc(as(ADMIN), 'company_info/other'), info));
  });
});
