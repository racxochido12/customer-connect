import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Loading } from '@/components/ui/Loading';
import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { subscribeServices } from '@/services/services';
import type { Service } from '@/types/models';

export default function ClientServicesScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const [items, setItems] = useState<Service[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = subscribeServices(
      (list) => {
        setItems(list);
        setReady(true);
      },
      () => setReady(true)
    );
    return unsub;
  }, []);

  if (!ready) {
    return (
      <Screen>
        <Loading message={STRINGS.client.loadingServices} />
      </Screen>
    );
  }

  if (!items.length) {
    return (
      <Screen scroll>
        <Text style={[styles.empty, { color: palette.icon }]}>{STRINGS.client.servicesEmpty}</Text>
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.client.servicesTitle}</Text>
      {items.map((s) => {
        const iconName = (s.icon ?? '').trim();
        return (
          <Pressable
            key={s.id}
            style={[
              styles.card,
              {
                borderColor: colorScheme === 'dark' ? '#333' : '#e2e8ec',
                backgroundColor: colorScheme === 'dark' ? '#1c1f21' : '#f7f9fa',
              },
            ]}>
            <View style={styles.row}>
              <View
                style={[
                  styles.iconWrap,
                  { borderColor: palette.tint, backgroundColor: `${palette.tint}22` },
                ]}>
                {iconName ? <Ionicons name={iconName as any} size={20} color={palette.tint} /> : null}
              </View>
              <View style={styles.body}>
                <Text style={[styles.serviceTitle, { color: palette.text }]}>{s.title}</Text>
                <Text style={[styles.serviceDesc, { color: palette.text }]}>{s.description}</Text>
              </View>
            </View>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 12 },
  empty: { fontSize: 16, textAlign: 'center', marginTop: 24 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 12, gap: 8 },
  row: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  iconWrap: { width: 42, height: 42, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, gap: 6 },
  serviceTitle: { fontSize: 16, fontWeight: '800' },
  serviceDesc: { fontSize: 15, lineHeight: 22, opacity: 0.95 },
});

