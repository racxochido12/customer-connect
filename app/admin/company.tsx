import { useEffect, useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { TextField } from '@/components/ui/TextField';
import { notify } from '@/utils/dialog';
import { STRINGS, formatAuthError } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { saveCompanyInfo, subscribeCompanyInfo } from '@/services/company';
import type { CompanyInfo } from '@/types/models';

export default function AdminCompanyScreen() {
  const palette = Colors[useColorScheme() ?? 'light'];
  const [info, setInfo] = useState<CompanyInfo | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);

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

  async function onSave() {
    if (!info) return;
    setSaving(true);
    try {
      await saveCompanyInfo(info);
      notify(STRINGS.common.saved, STRINGS.admin.companySaved);
    } catch (e: unknown) {
      notify(STRINGS.common.error, formatAuthError(e));
    } finally {
      setSaving(false);
    }
  }

  if (!ready || !info) {
    return (
      <Screen>
        <Loading message={STRINGS.admin.loadingCompany} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.admin.companyInfoTitle}</Text>
      <Text style={[styles.hint, { color: palette.icon }]}>{STRINGS.admin.companyInfoHint}</Text>
      <TextField
        label={STRINGS.admin.aboutField}
        value={info.about}
        onChangeText={(t) => setInfo({ ...info, about: t })}
        multiline
        style={styles.area}
      />
      <TextField
        label={STRINGS.admin.missionField}
        value={info.mission}
        onChangeText={(t) => setInfo({ ...info, mission: t })}
        multiline
        style={styles.area}
      />
      <TextField
        label={STRINGS.admin.visionField}
        value={info.vision}
        onChangeText={(t) => setInfo({ ...info, vision: t })}
        multiline
        style={styles.area}
      />
      <TextField
        label={STRINGS.admin.contactEmailField}
        value={info.contactEmail}
        onChangeText={(t) => setInfo({ ...info, contactEmail: t })}
        autoCapitalize="none"
        keyboardType="email-address"
      />
      <TextField
        label={STRINGS.admin.contactPhoneField}
        value={info.contactPhone}
        onChangeText={(t) => setInfo({ ...info, contactPhone: t })}
        keyboardType="phone-pad"
      />
      <TextField
        label={STRINGS.admin.addressField}
        value={info.address}
        onChangeText={(t) => setInfo({ ...info, address: t })}
        multiline
        style={styles.areaSm}
      />
      <Button title={STRINGS.admin.saveChanges} onPress={onSave} loading={saving} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  hint: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  area: { minHeight: 100, textAlignVertical: 'top', paddingTop: 12 },
  areaSm: { minHeight: 72, textAlignVertical: 'top', paddingTop: 12 },
});
