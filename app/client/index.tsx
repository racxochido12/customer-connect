import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/layout/Screen';
import { Button } from '@/components/ui/Button';
import { Loading } from '@/components/ui/Loading';
import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { subscribeCompanyInfo } from '@/services/company';
import type { CompanyInfo } from '@/types/models';

export default function ClientCompanyScreen() {
  const { signOut } = useAuth();
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const [info, setInfo] = useState<CompanyInfo | null>(null);
  const [ready, setReady] = useState(false);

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

  if (!ready || !info) {
    return (
      <Screen>
        <Loading message={STRINGS.client.loadingCompany} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <Text style={[styles.title, { color: palette.text }]}>{STRINGS.client.aboutUs}</Text>
      <Section title={STRINGS.client.sectionAbout} body={info.about} palette={palette} />
      <Section title={STRINGS.client.sectionMission} body={info.mission} palette={palette} />
      <Section title={STRINGS.client.sectionVision} body={info.vision} palette={palette} />
      <Text style={[styles.h2, { color: palette.text }]}>{STRINGS.client.contact}</Text>
      <Text style={[styles.p, { color: palette.text }]}>
        {STRINGS.client.contactEmailLabel}: {info.contactEmail}
      </Text>
      {info.contactPhone ? (
        <Text style={[styles.p, { color: palette.text }]}>
          {STRINGS.client.contactPhoneLabel}: {info.contactPhone}
        </Text>
      ) : null}
      {info.address ? (
        <Text style={[styles.p, { color: palette.text }]}>
          {STRINGS.client.contactAddressLabel}: {info.address}
        </Text>
      ) : null}
      <View style={styles.footer}>
        <Button
          title={STRINGS.auth.signOut}
          variant="secondary"
          onPress={async () => {
            await signOut();
            router.replace('/(auth)/login');
          }}
        />
      </View>
    </Screen>
  );
}

function Section({
  title,
  body,
  palette,
}: {
  title: string;
  body: string;
  palette: (typeof Colors)['light'];
}) {
  return (
    <View style={styles.block}>
      <Text style={[styles.h2, { color: palette.text }]}>{title}</Text>
      <Text style={[styles.p, { color: palette.text }]}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 26, fontWeight: '800', marginBottom: 16 },
  h2: { fontSize: 18, fontWeight: '700', marginBottom: 8 },
  p: { fontSize: 16, lineHeight: 24, opacity: 0.95 },
  block: { marginBottom: 22, gap: 8 },
  footer: { marginTop: 28 },
});
