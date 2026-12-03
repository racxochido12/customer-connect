import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { TextField } from '@/components/ui/TextField';
import { STRINGS, questionStatusLabel } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { answerQuestion, subscribeAllQuestions } from '@/services/questions';
import type { Question } from '@/types/models';
import { formatFirestoreDate } from '@/utils/date';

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
  const [items, setItems] = useState<Question[]>([]);
  const [ready, setReady] = useState(false);
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const unsub = subscribeAllQuestions(
      (list) => {
        setItems(list);
        setReady(true);
      },
      () => setReady(true)
    );
    return unsub;
  }, []);

  const filtered = useMemo(() => {
    if (filter === 'all') return items;
    return items.filter((q) => q.status === filter);
  }, [items, filter]);

  const selected = items.find((q) => q.id === selectedId) ?? null;

  async function onSendAnswer() {
    if (!user || !selected || selected.status !== 'pending') return;
    if (!answerText.trim()) return;
    setSaving(true);
    try {
      await answerQuestion(selected.id, answerText, user.uid);
      setAnswerText('');
      setSelectedId(null);
    } finally {
      setSaving(false);
    }
  }

  if (!ready) {
    return (
      <Screen>
        <Loading message={STRINGS.admin.loadingQuestions} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.admin.allQuestions}</Text>
      <View style={styles.filters}>
        {(['all', 'pending', 'answered'] as const).map((f) => (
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
      {selected && selected.status === 'pending' ? (
        <View style={[styles.panel, { borderColor: palette.tabIconDefault }]}>
          <Text style={[styles.panelTitle, { color: palette.text }]}>{STRINGS.admin.respond}</Text>
          <TextField
            label={STRINGS.admin.yourReply}
            value={answerText}
            onChangeText={setAnswerText}
            multiline
            style={styles.area}
          />
          <Button title={STRINGS.admin.sendAnswer} onPress={onSendAnswer} loading={saving} />
        </View>
      ) : null}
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
  panel: { borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 8, gap: 8 },
  panelTitle: { fontSize: 16, fontWeight: '700' },
  area: { minHeight: 120, textAlignVertical: 'top', paddingTop: 12 },
});
