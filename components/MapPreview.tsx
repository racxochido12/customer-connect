import { StyleSheet, Text, View } from 'react-native';

import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/**
 * Android/iOS: an embedded map would need react-native-maps plus API keys,
 * so we show the address; the "Abrir mapa" button opens the native maps app.
 * The web version (MapPreview.web.tsx) embeds Google Maps.
 */
export function MapPreview({ address }: { address: string }) {
  const palette = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={[styles.card, { borderColor: palette.tabIconDefault }]}>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.client.mapTitle}</Text>
      <Text style={[styles.hint, { color: palette.icon }]}>{address || STRINGS.client.mapNoAddress}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 14, gap: 6 },
  title: { fontSize: 15, fontWeight: '800' },
  hint: { fontSize: 13, lineHeight: 18 },
});
