import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loading } from '@/components/ui/Loading';
import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSubscription } from '@/hooks/useSubscription';
import { subscribeAllQuestions } from '@/services/questions';
import { countUsers } from '@/services/users';
import type { Question } from '@/types/models';

export default function AdminDashboardScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const { signOut } = useAuth();
  const { data: questions, error, retry } = useSubscription<Question[]>('all-questions', subscribeAllQuestions);
  const [userCount, setUserCount] = useState<number | null>(null);

  useEffect(() => {
    countUsers()
      .then(setUserCount)
      .catch(() => setUserCount(null));
  }, []);

  async function onLogout() {
    await signOut();
    router.replace('/(auth)/login');
  }

  if (error) {
    return (
      <Screen>
        <ErrorState message={error} onRetry={retry} />
      </Screen>
    );
  }
  if (!questions) {
    return (
      <Screen>
        <Loading message={STRINGS.admin.loadingDashboard} />
      </Screen>
    );
  }

  const pending = questions.filter((q) => q.status === 'pending').length;
  const answered = questions.filter((q) => q.status === 'answered').length;

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.admin.dashboardTitle}</Text>
      <Text style={[styles.sub, { color: palette.icon }]}>{STRINGS.admin.dashboardSubtitle}</Text>
      <View style={styles.grid}>
        <Stat label={STRINGS.admin.statPending} value={String(pending)} palette={palette} />
        <Stat label={STRINGS.admin.statAnswered} value={String(answered)} palette={palette} />
        <Stat
          label={STRINGS.admin.statUsers}
          value={userCount === null ? STRINGS.admin.statEllipsis : String(userCount)}
          palette={palette}
        />
      </View>
      <Button title={STRINGS.auth.signOut} variant="secondary" onPress={onLogout} />
    </Screen>
  );
}

function Stat({
  label,
  value,
  palette,
}: {
  label: string;
  value: string;
  palette: (typeof Colors)['light'];
}) {
  return (
    <View style={[styles.stat, { borderColor: palette.tabIconDefault }]}>
      <Text style={[styles.statValue, { color: palette.text }]}>{value}</Text>
      <Text style={[styles.statLabel, { color: palette.icon }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800', marginBottom: 8 },
  sub: { fontSize: 15, lineHeight: 22, marginBottom: 20 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  stat: {
    flexGrow: 1,
    minWidth: '28%',
    borderWidth: 1,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    gap: 4,
  },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 13, fontWeight: '600' },
});
