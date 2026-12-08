import type { FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

/**
 * Web: the default browser persistence (IndexedDB) already keeps the session.
 * Android/iOS use firebaseAuth.native.ts instead (picked automatically by Metro).
 */
export function createAuth(app: FirebaseApp): Auth {
  return getAuth(app);
}
