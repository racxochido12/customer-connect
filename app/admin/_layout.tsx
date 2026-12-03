import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';

import { Loading } from '@/components/ui/Loading';
import { STRINGS } from '@/constants/strings';
import { Colors } from '@/constants/theme';
import { useAuth } from '@/hooks/useAuth';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function AdminLayout() {
  const colorScheme = useColorScheme();
  const palette = Colors[colorScheme ?? 'light'];
  const { profile, loading } = useAuth();

  if (loading) {
    return <Loading />;
  }
  if (!profile) {
    return <Redirect href="/(auth)/login" />;
  }
  if (profile.role !== 'admin') {
    return <Redirect href="/client" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        tabBarActiveTintColor: palette.tint,
        tabBarInactiveTintColor: palette.tabIconDefault,
        headerStyle: { backgroundColor: palette.background },
        headerTitleStyle: { fontWeight: '700' },
        tabBarStyle: { backgroundColor: palette.background },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: STRINGS.admin.tabDashboard,
          tabBarIcon: ({ color, size }) => <Ionicons name="speedometer-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="questions"
        options={{
          title: STRINGS.admin.tabQuestions,
          tabBarIcon: ({ color, size }) => <Ionicons name="mail-unread-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="users"
        options={{
          title: STRINGS.admin.tabUsers,
          tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="company"
        options={{
          title: STRINGS.admin.tabCompany,
          tabBarIcon: ({ color, size }) => <Ionicons name="create-outline" color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="services"
        options={{
          title: STRINGS.admin.tabServices,
          tabBarIcon: ({ color, size }) => <Ionicons name="briefcase-outline" color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
