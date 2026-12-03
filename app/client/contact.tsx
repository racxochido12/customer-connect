import * as Linking from 'expo-linking';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { notify } from '@/utils/dialog';
import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { subscribeCompanyInfo } from '@/services/company';
import type { CompanyInfo } from '@/types/models';

async function openUrlSafely(url: string) {
  try {
    await Linking.openURL(url);
  } catch {
    notify(STRINGS.common.error, STRINGS.errors.generic);
  }
}

export default function ClientContactScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const [info, setInfo] = useState<CompanyInfo | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unsub = subscribeCompanyInfo(
      (data) => {
        setInfo(data);
        setReady(true);
      },
      () => setReady(true)
    );
    return unsub;
  }, []);

  if (!ready || !info) {
    return (
      <Screen>
        <Loading message={STRINGS.client.loadingCompany} />
      </Screen>
    );
  }

  const email = info.contactEmail?.trim() ?? '';
  const phone = info.contactPhone?.trim() ?? '';
  const address = info.address?.trim() ?? '';

  const mailtoUrl = email ? `mailto:${encodeURIComponent(email)}` : null;
  const telUrl = phone ? `tel:${encodeURIComponent(phone)}` : null;
  const mapsUrl = address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
    : null;

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.client.contact}</Text>
      <Text style={[styles.lead, { color: palette.icon }]}>{STRINGS.client.contactHint}</Text>

      <View style={[styles.card, { borderColor: palette.tabIconDefault, backgroundColor: 'transparent' }]}>
        <RowItem
          icon="mail-outline"
          label={STRINGS.client.contactEmailLabel}
          value={email || '-'}
          palette={palette}
        />
        <RowItem
          icon="call-outline"
          label={STRINGS.client.contactPhoneLabel}
          value={phone || '-'}
          palette={palette}
        />
        <RowItem
          icon="pin-outline"
          label={STRINGS.client.contactAddressLabel}
          value={address || '-'}
          palette={palette}
          wrap
        />
      </View>

      <View style={[styles.mapCard, { borderColor: palette.tabIconDefault }]}>
        <Text style={[styles.mapTitle, { color: palette.icon }]}>{STRINGS.client.mapPlaceholder}</Text>
        <Text style={[styles.mapHint, { color: palette.icon }]}>{address ? address : 'Agrega una dirección en el panel admin.'}</Text>
      </View>

      <View style={styles.actions}>
        {mailtoUrl ? (
          <Button title={STRINGS.client.sendEmail} onPress={() => openUrlSafely(mailtoUrl)} />
        ) : null}
        {telUrl ? (
          <Button title={STRINGS.client.callPhone} variant="secondary" onPress={() => openUrlSafely(telUrl)} />
        ) : null}
        {mapsUrl ? (
          <Pressable style={[styles.smallAction, { borderColor: palette.tabIconDefault }]} onPress={() => openUrlSafely(mapsUrl)}>
            <Ionicons name="navigate-outline" size={18} color={palette.tint} />
            <Text style={[styles.smallActionText, { color: palette.tint }]}>{STRINGS.client.openMap}</Text>
          </Pressable>
        ) : null}
      </View>
    </Screen>
  );
}

function RowItem({
  icon,
  label,
  value,
  palette,
  wrap,
}: {
  icon: string;
  label: string;
  value: string;
  palette: (typeof Colors)[keyof typeof Colors];
  wrap?: boolean;
}) {
  return (
    <View style={styles.rowItem}>
      <Ionicons name={icon as any} size={18} color={palette.tint} />
      <View style={styles.rowText}>
        <Text style={[styles.rowLabel, { color: palette.icon }]}>{label}</Text>
        <Text style={[styles.rowValue, { color: palette.text }, wrap ? { flexWrap: 'wrap' } : null]}>
          {value}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  lead: { fontSize: 14, lineHeight: 20, marginBottom: 18 },
  card: { borderWidth: 1, borderRadius: 14, padding: 14, gap: 12 },
  rowItem: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  rowText: { flex: 1, gap: 2 },
  rowLabel: { fontSize: 13, fontWeight: '700' },
  rowValue: { fontSize: 15, lineHeight: 20 },
  mapCard: { borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 14, gap: 6 },
  mapTitle: { fontSize: 15, fontWeight: '800' },
  mapHint: { fontSize: 13, lineHeight: 18 },
  actions: { marginTop: 18, gap: 12 },
  smallAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  smallActionText: { fontSize: 16, fontWeight: '700' },
});

