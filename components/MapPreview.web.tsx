import { StyleSheet, Text, View } from 'react-native';

import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/** Web: embeds Google Maps for the company address (no API key needed for this embed). */
export function MapPreview({ address }: { address: string }) {
  const palette = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={[styles.card, { borderColor: palette.tabIconDefault }]}>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.client.mapTitle}</Text>
      {address ? (
        <View style={styles.frameWrap}>
          <iframe
            title={STRINGS.client.mapTitle}
            src={`https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`}
            style={{ border: 0, width: '100%', height: '100%' }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </View>
      ) : (
        <Text style={[styles.hint, { color: palette.icon }]}>{STRINGS.client.mapNoAddress}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 14, gap: 8 },
  title: { fontSize: 15, fontWeight: '800' },
  hint: { fontSize: 13, lineHeight: 18 },
  frameWrap: { height: 260, borderRadius: 10, overflow: 'hidden' },
});
