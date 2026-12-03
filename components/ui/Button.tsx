import { ActivityIndicator, Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'ghost';
  style?: StyleProp<ViewStyle>;
};

export function Button({ title, onPress, disabled, loading, variant = 'primary', style }: Props) {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const isPrimary = variant === 'primary';

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.base,
        isPrimary && { backgroundColor: palette.tint },
        variant === 'secondary' && {
          backgroundColor: colorScheme === 'dark' ? '#2a2f33' : '#e8eef1',
        },
        variant === 'ghost' && { backgroundColor: 'transparent' },
        (pressed || disabled) && styles.dim,
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#fff' : palette.text} />
      ) : (
        <Text
          style={[
            styles.label,
            { color: isPrimary ? '#fff' : palette.text },
            variant === 'ghost' && { color: palette.tint },
          ]}>
          {title}
        </Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  label: { fontSize: 16, fontWeight: '600' },
  dim: { opacity: 0.65 },
});
