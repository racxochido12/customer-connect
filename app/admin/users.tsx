import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Loading } from '@/components/ui/Loading';
import { STRINGS, formatAuthError, roleLabel } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { fetchAllUsers } from '@/services/users';
import type { UserProfile } from '@/types/models';
import { formatFirestoreDate } from '@/utils/date';

export default function AdminUsersScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchAllUsers()
      .then((u) => {
        setUsers(u);
        setReady(true);
      })
      .catch((e: unknown) => {
        setError(formatAuthError(e));
        setReady(true);
      });
  }, []);

  if (!ready) {
    return (
      <Screen>
        <Loading message={STRINGS.admin.loadingUsers} />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen scroll>
        <Text style={{ color: '#c0392b' }}>{error}</Text>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.admin.registeredUsers}</Text>
      <Text style={[styles.hint, { color: palette.icon }]}>{STRINGS.admin.promoteAdminHint}</Text>
      {users.map((u) => (
        <View
          key={u.uid}
          style={[
            styles.card,
            { borderColor: colorScheme === 'dark' ? '#333' : '#e2e8ec', backgroundColor: colorScheme === 'dark' ? '#1c1f21' : '#f7f9fa' },
          ]}>
          <Text style={[styles.email, { color: palette.text }]}>{u.email}</Text>
          {u.displayName ? <Text style={[styles.meta, { color: palette.icon }]}>{u.displayName}</Text> : null}
          <Text style={[styles.role, { color: palette.tint }]}>{roleLabel(u.role)}</Text>
          <Text style={[styles.meta, { color: palette.icon }]}>{formatFirestoreDate(u.createdAt)}</Text>
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  hint: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 10, gap: 4 },
  email: { fontSize: 16, fontWeight: '700' },
  meta: { fontSize: 13 },
  role: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
});
