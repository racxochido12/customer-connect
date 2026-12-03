import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';

import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export function Loading({ message }: { message?: string }) {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const text = message ?? STRINGS.common.loading;

  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={palette.tint} />
      <Text style={[styles.msg, { color: palette.text }]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 24 },
  msg: { fontSize: 15 },
});
