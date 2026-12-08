import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FirebaseApp } from 'firebase/app';
import * as FirebaseAuth from 'firebase/auth';
import { getAuth, initializeAuth, type Auth, type Persistence } from 'firebase/auth';

// On React Native, Metro resolves 'firebase/auth' to the RN build, which exports
// getReactNativePersistence. The public typings do not declare it, hence the cast.
const { getReactNativePersistence } = FirebaseAuth as unknown as {
  getReactNativePersistence: (storage: typeof AsyncStorage) => Persistence;
};

/**
 * Android/iOS: keep the session in AsyncStorage so users stay signed in
 * after closing the app (getAuth alone keeps it only in memory).
 */
export function createAuth(app: FirebaseApp): Auth {
  try {
    return initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) });
  } catch {
    // Already initialized (e.g. Fast Refresh): reuse the existing instance.
    return getAuth(app);
  }
}
