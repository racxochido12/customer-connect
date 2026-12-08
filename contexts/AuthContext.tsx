import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { STRINGS, formatAuthError } from '@/constants/strings';
import {
  createMissingProfile,
  fetchUserProfile,
  getPendingRegistration,
  saveExpoPushToken,
  signOut as authSignOut,
} from '@/services/auth';
import { auth, isFirebaseConfigured } from '@/services/firebase';
import { registerForPushNotificationsAsync } from '@/services/notifications';
import type { UserProfile } from '@/types/models';

type AuthContextValue = {
  firebaseReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  /** Set when the user is signed in but the profile could not be loaded (e.g. offline). */
  profileError: string | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

async function registerPushToken(uid: string): Promise<string | null> {
  try {
    const token = await registerForPushNotificationsAsync();
    if (token) await saveExpoPushToken(uid, token);
    return token;
  } catch {
    // Push is optional: never block sign-in because of it.
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const firebaseReady = isFirebaseConfigured();

  const loadProfile = useCallback(async (u: User) => {
    setProfileError(null);
    try {
      const pending = getPendingRegistration();
      if (pending) await pending.catch(() => undefined);

      let p = await fetchUserProfile(u.uid);
      if (!p) {
        await createMissingProfile(u);
        p = await fetchUserProfile(u.uid);
      }
      setProfile(p);

      if (p?.role === 'client') {
        void registerPushToken(u.uid).then((token) => {
          if (token) setProfile((prev) => (prev ? { ...prev, expoPushToken: token } : prev));
        });
      }
    } catch (e: unknown) {
      setProfile(null);
      setProfileError(formatAuthError(e));
    }
  }, []);

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      setLoading(true);
      setUser(u);
      if (u) {
        await loadProfile(u);
      } else {
        setProfile(null);
        setProfileError(null);
      }
      setLoading(false);
    });
    return unsub;
  }, [firebaseReady, loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    await loadProfile(user);
    setLoading(false);
  }, [user, loadProfile]);

  const signOut = useCallback(async () => {
    await authSignOut();
    setUser(null);
    setProfile(null);
    setProfileError(null);
  }, []);

  const value = useMemo(
    () => ({
      firebaseReady,
      user,
      profile,
      profileError,
      loading,
      signOut,
      refreshProfile,
    }),
    [firebaseReady, user, profile, profileError, loading, signOut, refreshProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error(STRINGS.common.authContextError);
  }
  return ctx;
}
