import { Redirect } from 'expo-router';

import { Loading } from '@/components/ui/Loading';
import { STRINGS } from '@/constants/strings';
import { useAuth } from '@/hooks/useAuth';

export default function Index() {
  const { firebaseReady, user, profile, loading } = useAuth();

  if (!firebaseReady) {
    return <Loading message={STRINGS.common.firebaseConfigHint} />;
  }
  if (loading) {
    return <Loading />;
  }
  if (!user || !profile) {
    return <Redirect href="/(auth)/login" />;
  }
  if (profile.role === 'admin') {
    return <Redirect href="/admin" />;
  }
  return <Redirect href="/client" />;
}
