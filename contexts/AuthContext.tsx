import type { User } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import { STRINGS } from '@/constants/strings';
import { fetchUserProfile, saveExpoPushToken, signOut as authSignOut } from '@/services/auth';
import { auth, db, isFirebaseConfigured } from '@/services/firebase';
import { registerForPushNotificationsAsync } from '@/services/notifications';
import type { UserProfile } from '@/types/models';

type AuthContextValue = {
  firebaseReady: boolean;
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const firebaseReady = isFirebaseConfigured();

  const loadProfile = useCallback(async (u: User | null) => {
    if (!u) {
      setProfile(null);
      return;
    }
    let p = await fetchUserProfile(u.uid);
    if (!p) {
      await setDoc(doc(db, 'users', u.uid), {
        email: u.email ?? '',
        displayName: u.displayName ?? null,
        role: 'client',
        createdAt: serverTimestamp(),
      });
      p = await fetchUserProfile(u.uid);
    }
    setProfile(p);
    if (p?.role === 'client') {
      const token = await registerForPushNotificationsAsync();
      if (token) {
        await saveExpoPushToken(u.uid, token);
        setProfile((prev) => (prev ? { ...prev, expoPushToken: token } : prev));
      }
    }
  }, []);

  useEffect(() => {
    if (!firebaseReady) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await loadProfile(u);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, [firebaseReady, loadProfile]);

  const refreshProfile = useCallback(async () => {
    if (user) await loadProfile(user);
  }, [user, loadProfile]);

  const signOut = useCallback(async () => {
    await authSignOut();
    setUser(null);
    setProfile(null);
  }, []);

  const value = useMemo(
    () => ({
      firebaseReady,
      user,
      profile,
      loading,
      signOut,
      refreshProfile,
    }),
    [firebaseReady, user, profile, loading, signOut, refreshProfile]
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
