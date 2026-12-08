import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loading } from '@/components/ui/Loading';
import { TextField } from '@/components/ui/TextField';
import { STRINGS, formatAuthError, roleLabel } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { fetchAllUsers, setUserRole } from '@/services/users';
import type { UserProfile, UserRole } from '@/types/models';
import { formatFirestoreDate } from '@/utils/date';
import { confirmAsync, notify } from '@/utils/dialog';

export default function AdminUsersScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const [users, setUsers] = useState<UserProfile[] | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [busyUid, setBusyUid] = useState<string | null>(null);

  const load = useCallback(() => {
    setError('');
    setUsers(null);
    fetchAllUsers()
      .then(setUsers)
      .catch((e: unknown) => setError(formatAuthError(e)));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!users || !term) return users ?? [];
    return users.filter((u) =>
      [u.email, u.displayName ?? ''].some((f) => f.toLowerCase().includes(term))
    );
  }, [users, search]);

  async function onChangeRole(target: UserProfile) {
    const nextRole: UserRole = target.role === 'admin' ? 'client' : 'admin';
    const message =
      nextRole === 'admin'
        ? STRINGS.admin.roleChangeToAdmin(target.email)
        : STRINGS.admin.roleChangeToClient(target.email);
    const ok = await confirmAsync(STRINGS.admin.roleChangeTitle, message, {
      confirmText: STRINGS.common.confirm,
      cancelText: STRINGS.common.cancel,
      destructive: nextRole === 'client',
    });
    if (!ok) return;
    setBusyUid(target.uid);
    try {
      await setUserRole(target.uid, nextRole);
      setUsers((prev) => prev?.map((u) => (u.uid === target.uid ? { ...u, role: nextRole } : u)) ?? prev);
      notify(STRINGS.common.saved, STRINGS.admin.roleChanged);
    } catch (e: unknown) {
      notify(STRINGS.common.error, formatAuthError(e));
    } finally {
      setBusyUid(null);
    }
  }

  if (error) {
    return (
      <Screen>
        <ErrorState message={error} onRetry={load} />
      </Screen>
    );
  }
  if (!users) {
    return (
      <Screen>
        <Loading message={STRINGS.admin.loadingUsers} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.admin.registeredUsers}</Text>
      <Text style={[styles.hint, { color: palette.icon }]}>{STRINGS.admin.promoteAdminHint}</Text>
      <TextField
        placeholder={STRINGS.admin.searchUsers}
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {filtered.length === 0 ? (
        <Text style={[styles.empty, { color: palette.icon }]}>{STRINGS.admin.usersEmpty}</Text>
      ) : null}
      {filtered.map((u) => {
        const isMe = u.uid === user?.uid;
        return (
          <View
            key={u.uid}
            style={[
              styles.card,
              {
                borderColor: colorScheme === 'dark' ? '#333' : '#e2e8ec',
                backgroundColor: colorScheme === 'dark' ? '#1c1f21' : '#f7f9fa',
              },
            ]}>
            <Text style={[styles.email, { color: palette.text }]}>
              {u.email} {isMe ? STRINGS.admin.you : ''}
            </Text>
            {u.displayName ? <Text style={[styles.meta, { color: palette.icon }]}>{u.displayName}</Text> : null}
            <Text style={[styles.role, { color: palette.tint }]}>{roleLabel(u.role)}</Text>
            <Text style={[styles.meta, { color: palette.icon }]}>{formatFirestoreDate(u.createdAt)}</Text>
            {isMe ? null : (
              <Button
                title={u.role === 'admin' ? STRINGS.admin.makeClient : STRINGS.admin.makeAdmin}
                variant="secondary"
                onPress={() => onChangeRole(u)}
                loading={busyUid === u.uid}
                disabled={busyUid !== null}
                style={styles.roleBtn}
              />
            )}
          </View>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  hint: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  empty: { fontSize: 15, textAlign: 'center', marginTop: 16 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10, gap: 4 },
  email: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 13 },
  role: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  roleBtn: { marginTop: 8, minHeight: 40 },
});
