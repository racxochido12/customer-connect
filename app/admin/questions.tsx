import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loading } from '@/components/ui/Loading';
import { TextField } from '@/components/ui/TextField';
import { LIMITS } from '@/constants/limits';
import { STRINGS, formatAuthError, questionStatusLabel } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSubscription } from '@/hooks/useSubscription';
import { answerQuestion, subscribeAllQuestions } from '@/services/questions';
import type { Question } from '@/types/models';
import { formatFirestoreDate } from '@/utils/date';
import { confirmAsync, notify } from '@/utils/dialog';

type Filter = 'all' | 'pending' | 'answered';

const FILTER_LABELS: Record<Filter, string> = {
  all: STRINGS.admin.filterAll,
  pending: STRINGS.admin.filterPending,
  answered: STRINGS.admin.filterAnswered,
};

export default function AdminQuestionsScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const { data, error, retry } = useSubscription<Question[]>('all-questions', subscribeAllQuestions);
  const [filter, setFilter] = useState<Filter>('pending');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [saving, setSaving] = useState(false);

  const items = useMemo(() => data ?? [], [data]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    return items.filter((q) => {
      if (filter !== 'all' && q.status !== filter) return false;
      if (!term) return true;
      return [q.subject, q.body, q.userEmail].some((f) => (f ?? '').toLowerCase().includes(term));
    });
  }, [items, filter, search]);

  const selected = items.find((q) => q.id === selectedId) ?? null;

  async function onSendAnswer() {
    if (!user || !selected || selected.status !== 'pending') return;
    if (!answerText.trim()) {
      notify(STRINGS.common.validation, STRINGS.admin.answerEmpty);
      return;
    }
    const ok = await confirmAsync(STRINGS.admin.sendAnswer, STRINGS.admin.answerIrreversible, {
      confirmText: STRINGS.admin.sendAnswer,
      cancelText: STRINGS.common.cancel,
    });
    if (!ok) return;
    setSaving(true);
    try {
      await answerQuestion(selected.id, answerText, user.uid);
      setAnswerText('');
      setSelectedId(null);
      notify(STRINGS.common.sent, STRINGS.admin.answerSent);
    } catch (e: unknown) {
      notify(STRINGS.common.error, formatAuthError(e));
    } finally {
      setSaving(false);
    }
  }

  if (error) {
    return (
      <Screen>
        <ErrorState message={error} onRetry={retry} />
      </Screen>
    );
  }
  if (!data) {
    return (
      <Screen>
        <Loading message={STRINGS.admin.loadingQuestions} />
      </Screen>
    );
  }

  const answerPanel =
    selected && selected.status === 'pending' ? (
      <View style={[styles.panel, { borderColor: palette.tint }]}>
        <Text style={[styles.panelTitle, { color: palette.text }]}>
          {STRINGS.admin.respond}: {selected.subject}
        </Text>
        <TextField
          label={STRINGS.admin.yourReply}
          value={answerText}
          onChangeText={setAnswerText}
          multiline
          maxLength={LIMITS.answer}
          style={styles.area}
        />
        <Text style={[styles.hint, { color: palette.icon }]}>{STRINGS.admin.answerIrreversible}</Text>
        <Button title={STRINGS.admin.sendAnswer} onPress={onSendAnswer} loading={saving} />
        <Button
          title={STRINGS.common.cancel}
          variant="ghost"
          onPress={() => {
            setSelectedId(null);
            setAnswerText('');
          }}
          disabled={saving}
        />
      </View>
    ) : null;

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.admin.allQuestions}</Text>
      <TextField
        placeholder={STRINGS.admin.searchQuestions}
        value={search}
        onChangeText={setSearch}
        autoCapitalize="none"
        autoCorrect={false}
      />
      <View style={styles.filters}>
        {(['pending', 'answered', 'all'] as const).map((f) => (
          <Pressable
            key={f}
            onPress={() => setFilter(f)}
            style={[
              styles.chip,
              {
                borderColor: filter === f ? palette.tint : palette.tabIconDefault,
                backgroundColor: filter === f ? `${palette.tint}22` : 'transparent',
              },
            ]}>
            <Text style={[styles.chipText, { color: palette.text }]}>{FILTER_LABELS[f]}</Text>
          </Pressable>
        ))}
      </View>
      {answerPanel}
      {filtered.length === 0 ? (
        <Text style={[styles.empty, { color: palette.icon }]}>{STRINGS.admin.questionsEmpty}</Text>
      ) : null}
      {filtered.map((q) => (
        <Pressable
          key={q.id}
          onPress={() => {
            setSelectedId(q.id);
            setAnswerText('');
          }}
          style={[
            styles.card,
            {
              borderColor: selectedId === q.id ? palette.tint : colorScheme === 'dark' ? '#333' : '#e2e8ec',
              backgroundColor: colorScheme === 'dark' ? '#1c1f21' : '#f7f9fa',
            },
          ]}>
          <View style={styles.row}>
            <Text style={[styles.subject, { color: palette.text }]}>{q.subject}</Text>
            <Text
              style={[
                styles.badge,
                {
                  color: q.status === 'answered' ? '#0a7ea4' : '#b7791f',
                  borderColor: q.status === 'answered' ? '#0a7ea4' : '#b7791f',
                },
              ]}>
              {questionStatusLabel(q.status)}
            </Text>
          </View>
          <Text style={[styles.meta, { color: palette.icon }]}>{q.userEmail}</Text>
          <Text style={[styles.meta, { color: palette.icon }]}>{formatFirestoreDate(q.createdAt)}</Text>
          <Text style={[styles.body, { color: palette.text }]}>{q.body}</Text>
          {q.answer ? (
            <View style={styles.answerBox}>
              <Text style={[styles.answerLabel, { color: palette.tint }]}>{STRINGS.admin.answer}</Text>
              <Text style={[styles.answer, { color: palette.text }]}>{q.answer}</Text>
            </View>
          ) : null}
        </Pressable>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 12 },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  chipText: { fontSize: 13, fontWeight: '700' },
  empty: { fontSize: 15, textAlign: 'center', marginTop: 16 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12, gap: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' },
  subject: { flex: 1, fontSize: 16, fontWeight: '700' },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  meta: { fontSize: 13 },
  body: { fontSize: 15, lineHeight: 22 },
  answerBox: { marginTop: 6, paddingTop: 8, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: '#ccc' },
  answerLabel: { fontSize: 13, fontWeight: '700', marginBottom: 4 },
  answer: { fontSize: 15, lineHeight: 22 },
  panel: { borderWidth: 2, borderRadius: 14, padding: 14, marginBottom: 12, gap: 8 },
  panelTitle: { fontSize: 16, fontWeight: '700' },
  hint: { fontSize: 13 },
  area: { minHeight: 120, textAlignVertical: 'top', paddingTop: 12 },
});
