import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { STRINGS, formatAuthError } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { registerWithEmail } from '@/services/auth';

export default function RegisterScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError('');
    if (!email.trim() || !password) {
      setError(STRINGS.auth.enterEmailAndPassword);
      return;
    }
    if (password.length < 6) {
      setError(STRINGS.auth.passwordMinLength);
      return;
    }
    setLoading(true);
    try {
      await registerWithEmail(email, password, displayName);
      router.replace('/');
    } catch (e: unknown) {
      setError(formatAuthError(e));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <View style={styles.header}>
          <Text style={[styles.brand, { color: palette.tint }]}>{STRINGS.auth.createAccountTitle}</Text>
          <Text style={[styles.sub, { color: palette.text }]}>{STRINGS.auth.registerSubtitle}</Text>
        </View>
        <TextField label={STRINGS.auth.name} value={displayName} onChangeText={setDisplayName} />
        <TextField
          label={STRINGS.auth.email}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextField
          label={STRINGS.auth.password}
          secureTextEntry
          autoComplete="new-password"
          value={password}
          onChangeText={setPassword}
        />
        {error ? <Text style={styles.err}>{error}</Text> : null}
        <Button title={STRINGS.auth.register} onPress={onSubmit} loading={loading} />
        <View style={styles.row}>
          <Text style={{ color: palette.icon }}>{STRINGS.auth.hasAccount} </Text>
          <Link href="/(auth)/login" style={{ color: palette.tint, fontWeight: '600' }}>
            {STRINGS.auth.signIn}
          </Link>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 4, paddingTop: 8 },
  header: { marginBottom: 24, gap: 6 },
  brand: { fontSize: 26, fontWeight: '800' },
  sub: { fontSize: 15, opacity: 0.85 },
  row: { flexDirection: 'row', marginTop: 16, justifyContent: 'center', alignItems: 'center' },
  err: { color: '#c0392b', marginBottom: 8 },
});
