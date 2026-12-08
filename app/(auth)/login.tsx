import { Link, router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { STRINGS, formatAuthError } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { resetPassword, signInWithEmail } from '@/services/auth';
import { notify } from '@/utils/dialog';

export default function LoginScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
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
    setLoading(true);
    try {
      await signInWithEmail(email, password);
      router.replace('/');
    } catch (e: unknown) {
      setError(formatAuthError(e));
    } finally {
      setLoading(false);
    }
  }

  async function onForgotPassword() {
    setError('');
    if (!email.trim()) {
      setError(STRINGS.auth.resetEnterEmail);
      return;
    }
    try {
      await resetPassword(email);
    } catch (e: unknown) {
      // Don't reveal whether the account exists; only surface input/network problems.
      const code = (e as { code?: string })?.code;
      if (code !== 'auth/user-not-found') {
        setError(formatAuthError(e));
        return;
      }
    }
    notify(STRINGS.auth.resetSentTitle, STRINGS.auth.resetSent);
  }

  return (
    <Screen scroll>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}>
        <View style={styles.header}>
          <Text style={[styles.brand, { color: palette.tint }]}>{STRINGS.common.brandName}</Text>
          <Text style={[styles.sub, { color: palette.text }]}>{STRINGS.auth.signInSubtitle}</Text>
        </View>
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
          autoComplete="current-password"
          onSubmitEditing={onSubmit}
          value={password}
          onChangeText={setPassword}
        />
        {error ? <Text style={styles.err}>{error}</Text> : null}
        <Button title={STRINGS.auth.signIn} onPress={onSubmit} loading={loading} />
        <Button title={STRINGS.auth.forgotPassword} variant="ghost" onPress={onForgotPassword} style={styles.forgot} />
        <View style={styles.row}>
          <Text style={{ color: palette.icon }}>{STRINGS.auth.noAccount} </Text>
          <Link href="/(auth)/register" style={{ color: palette.tint, fontWeight: '600' }}>
            {STRINGS.auth.register}
          </Link>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, gap: 4, paddingTop: 8 },
  header: { marginBottom: 24, gap: 6 },
  brand: { fontSize: 28, fontWeight: '800' },
  sub: { fontSize: 16, opacity: 0.85 },
  row: { flexDirection: 'row', marginTop: 16, justifyContent: 'center', alignItems: 'center' },
  err: { color: '#c0392b', marginBottom: 8 },
  forgot: { marginTop: 4 },
});
