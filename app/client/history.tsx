import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loading } from '@/components/ui/Loading';
import { STRINGS, questionStatusLabel } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSubscription } from '@/hooks/useSubscription';
import { subscribeQuestionsForUser } from '@/services/questions';
import type { Question } from '@/types/models';
import { formatFirestoreDate } from '@/utils/date';

export default function HistoryScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const uid = user?.uid ?? null;
  const { data: items, error, retry } = useSubscription<Question[]>(uid, (onData, onError) =>
    subscribeQuestionsForUser(uid ?? '', onData, onError)
  );

  if (!user) {
    return (
      <Screen>
        <Loading />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <ErrorState message={error} onRetry={retry} />
      </Screen>
    );
  }

  if (!items) {
    return (
      <Screen>
        <Loading message={STRINGS.client.loadingQuestions} />
      </Screen>
    );
  }

  if (!items.length) {
    return (
      <Screen scroll>
        <Text style={[styles.empty, { color: palette.icon }]}>{STRINGS.client.historyEmpty}</Text>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.client.yourQuestions}</Text>
      {items.map((q) => (
        <View
          key={q.id}
          style={[styles.card, { borderColor: colorScheme === 'dark' ? '#333' : '#e2e8ec', backgroundColor: colorScheme === 'dark' ? '#1c1f21' : '#f7f9fa' }]}>
          <View style={styles.row}>
            <Text style={[styles.subject, { color: palette.text }]}>{q.subject}</Text>
            <Text
              style={[
                styles.badge,
                { color: q.status === 'answered' ? '#0a7ea4' : '#b7791f', borderColor: q.status === 'answered' ? '#0a7ea4' : '#b7791f' },
              ]}>
              {questionStatusLabel(q.status)}
            </Text>
          </View>
          <Text style={[styles.meta, { color: palette.icon }]}>{formatFirestoreDate(q.createdAt)}</Text>
          <Text style={[styles.body, { color: palette.text }]}>{q.body}</Text>
          {q.status === 'answered' && q.answer ? (
            <View style={styles.answerBox}>
              <Text style={[styles.answerLabel, { color: palette.tint }]}>{STRINGS.client.response}</Text>
              <Text style={[styles.answer, { color: palette.text }]}>{q.answer}</Text>
              <Text style={[styles.meta, { color: palette.icon }]}>
                {formatFirestoreDate(q.answeredAt)}
              </Text>
            </View>
          ) : null}
        </View>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 12 },
  empty: { fontSize: 16, textAlign: 'center', marginTop: 24 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12, gap: 8 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 },
  subject: { flex: 1, fontSize: 17, fontWeight: '700' },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    overflow: 'hidden',
  },
  meta: { fontSize: 13 },
  body: { fontSize: 15, lineHeight: 22 },
  answerBox: { marginTop: 8, paddingTop: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#ccc' },
  answerLabel: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  answer: { fontSize: 15, lineHeight: 22 },
});
