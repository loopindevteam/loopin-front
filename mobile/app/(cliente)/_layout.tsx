import { Redirect, Tabs } from 'expo-router';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { colors } from '@/theme/tokens';

export default function ClienteTabsLayout() {
  const { status } = useMobileAuthSession();

  if (status === 'checking' || status === 'validating') {
    return (
      <Screen>
        <LoadingState message="Validando acceso cliente..." />
      </Screen>
    );
  }

  if (status === 'signed_out') {
    return <Redirect href="/(auth)/login" />;
  }

  if (status === 'forbidden' || status === 'error') {
    return <Redirect href="/(auth)/forbidden" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
      }}
    >
      <Tabs.Screen name="home" options={{ title: 'Inicio' }} />
      <Tabs.Screen name="explorar" options={{ title: 'Explorar' }} />
      <Tabs.Screen name="cupones" options={{ title: 'Cupones' }} />
      <Tabs.Screen name="credenciales" options={{ title: 'Credenciales' }} />
      <Tabs.Screen name="perfil" options={{ title: 'Perfil' }} />
      <Tabs.Screen name="comercios/[commerceId]" options={{ href: null }} />
      <Tabs.Screen name="credenciales/[credentialId]" options={{ href: null }} />
      <Tabs.Screen name="historial-canjes" options={{ href: null }} />
    </Tabs>
  );
}
