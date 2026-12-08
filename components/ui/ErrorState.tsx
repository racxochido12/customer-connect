import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function ErrorState({ message, onRetry }: { message?: string | null; onRetry?: () => void }) {
  const palette = Colors[useColorScheme() ?? 'light'];

  return (
    <View style={styles.center}>
      <Ionicons name="cloud-offline-outline" size={40} color={palette.icon} />
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.common.loadError}</Text>
      {message ? <Text style={[styles.msg, { color: palette.icon }]}>{message}</Text> : null}
      {onRetry ? <Button title={STRINGS.common.retry} onPress={onRetry} style={styles.btn} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24 },
  title: { fontSize: 17, fontWeight: '700', textAlign: 'center' },
  msg: { fontSize: 14, textAlign: 'center', lineHeight: 20 },
  btn: { marginTop: 8, minWidth: 180 },
});
