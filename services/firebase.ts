import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

import { createAuth } from '@/services/firebaseAuth';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY ?? '',
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ?? '',
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID ?? '',
};

export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey &&
      firebaseConfig.projectId &&
      firebaseConfig.appId &&
      firebaseConfig.authDomain
  );
}

// Firebase Auth throws `auth/invalid-api-key` at import time when the key is empty,
// which would crash the app before it can show the "configure your .env" hint.
// Placeholders let the module load; AuthContext never talks to Firebase in that case.
const PLACEHOLDER_CONFIG = {
  apiKey: 'not-configured',
  authDomain: 'not-configured.firebaseapp.com',
  projectId: 'not-configured',
  appId: 'not-configured',
};

function getFirebaseApp(): FirebaseApp {
  if (getApps().length) {
    return getApps()[0]!;
  }
  return initializeApp(isFirebaseConfigured() ? firebaseConfig : PLACEHOLDER_CONFIG);
}

export const app = getFirebaseApp();
export const auth = createAuth(app);
export const db = getFirestore(app);
