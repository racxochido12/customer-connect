import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { ErrorState } from '@/components/ui/ErrorState';
import { Loading } from '@/components/ui/Loading';
import { TextField } from '@/components/ui/TextField';
import { LIMITS } from '@/constants/limits';
import { STRINGS, formatAuthError } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { useSubscription } from '@/hooks/useSubscription';
import { saveCompanyInfo, subscribeCompanyInfo } from '@/services/company';
import type { CompanyInfo } from '@/types/models';
import { notify } from '@/utils/dialog';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AdminCompanyScreen() {
  const palette = Colors[useColorScheme() ?? 'light'];
  const { data, error, retry } = useSubscription<CompanyInfo>('company', subscribeCompanyInfo);
  // Local edits; null until the admin starts typing, so remote updates show until then.
  const [draft, setDraft] = useState<CompanyInfo | null>(null);
  const [saving, setSaving] = useState(false);

  const info = draft ?? data;

  function update(patch: Partial<CompanyInfo>) {
    if (!info) return;
    setDraft({ ...info, ...patch });
  }

  async function onSave() {
    if (!info) return;
    const email = info.contactEmail.trim();
    if (email && !EMAIL_RE.test(email)) {
      notify(STRINGS.common.validation, STRINGS.admin.invalidContactEmail);
      return;
    }
    setSaving(true);
    try {
      await saveCompanyInfo({
        about: info.about.trim(),
        mission: info.mission.trim(),
        vision: info.vision.trim(),
        contactEmail: email,
        contactPhone: info.contactPhone.trim(),
        address: info.address.trim(),
      });
      setDraft(null);
      notify(STRINGS.common.saved, STRINGS.admin.companySaved);
    } catch (e: unknown) {
      notify(STRINGS.common.error, formatAuthError(e));
    } finally {
      setSaving(false);
    }
  }

  if (error && !info) {
    return (
      <Screen>
        <ErrorState message={error} onRetry={retry} />
      </Screen>
    );
  }
  if (!info) {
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
        onChangeText={(t) => update({ about: t })}
        multiline
        maxLength={LIMITS.companyText}
        style={styles.area}
      />
      <TextField
        label={STRINGS.admin.missionField}
        value={info.mission}
        onChangeText={(t) => update({ mission: t })}
        multiline
        maxLength={LIMITS.companyText}
        style={styles.area}
      />
      <TextField
        label={STRINGS.admin.visionField}
        value={info.vision}
        onChangeText={(t) => update({ vision: t })}
        multiline
        maxLength={LIMITS.companyText}
        style={styles.area}
      />
      <TextField
        label={STRINGS.admin.contactEmailField}
        value={info.contactEmail}
        onChangeText={(t) => update({ contactEmail: t })}
        autoCapitalize="none"
        keyboardType="email-address"
        maxLength={LIMITS.companyShort}
      />
      <TextField
        label={STRINGS.admin.contactPhoneField}
        value={info.contactPhone}
        onChangeText={(t) => update({ contactPhone: t })}
        keyboardType="phone-pad"
        maxLength={LIMITS.companyShort}
      />
      <TextField
        label={STRINGS.admin.addressField}
        value={info.address}
        onChangeText={(t) => update({ address: t })}
        multiline
        maxLength={LIMITS.companyShort}
        style={styles.areaSm}
      />
      <Button title={STRINGS.admin.saveChanges} onPress={onSave} loading={saving} />
      {draft ? (
        <Button title={STRINGS.common.cancel} variant="ghost" onPress={() => setDraft(null)} disabled={saving} />
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  hint: { fontSize: 14, lineHeight: 20, marginBottom: 12 },
  area: { minHeight: 100, textAlignVertical: 'top', paddingTop: 12 },
  areaSm: { minHeight: 72, textAlignVertical: 'top', paddingTop: 12 },
});
