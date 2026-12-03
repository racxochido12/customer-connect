import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { TextField } from '@/components/ui/TextField';
import { notify } from '@/utils/dialog';
import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { createQuestion } from '@/services/questions';

export default function AskScreen() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const { user } = useAuth();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    if (!user?.email) {
      notify(STRINGS.common.error, STRINGS.client.missingUserEmail);
      return;
    }
    if (!subject.trim() || !body.trim()) {
      notify(STRINGS.common.validation, STRINGS.client.enterSubjectAndQuestion);
      return;
    }
    setLoading(true);
    try {
      await createQuestion({
        userId: user.uid,
        userEmail: user.email,
        subject,
        body,
      });
      setSubject('');
      setBody('');
      notify(STRINGS.common.sent, STRINGS.client.questionSubmitted);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : STRINGS.client.couldNotSubmit;
      notify(STRINGS.common.error, msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen scroll>
      <Text style={[styles.lead, { color: palette.text }]}>{STRINGS.client.askLead}</Text>
      <TextField label={STRINGS.client.subject} value={subject} onChangeText={setSubject} />
      <TextField
        label={STRINGS.client.yourQuestion}
        value={body}
        onChangeText={setBody}
        multiline
        style={styles.area}
      />
      <Button title={STRINGS.client.submitQuestion} onPress={onSubmit} loading={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lead: { fontSize: 15, lineHeight: 22, marginBottom: 16, opacity: 0.9 },
  area: { minHeight: 140, textAlignVertical: 'top', paddingTop: 12 },
});
