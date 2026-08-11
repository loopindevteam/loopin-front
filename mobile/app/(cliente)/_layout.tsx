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
      <Tabs.Screen name="home" />
      <Tabs.Screen name="explorar" />
      <Tabs.Screen name="cupones" />
      <Tabs.Screen name="credenciales" />
      <Tabs.Screen name="perfil" />
      {/* Rutas de detalle: navegables vía router.push, pero no son tabs. */}
      <Tabs.Screen name="comercio/[id]" options={{ href: null }} />
      <Tabs.Screen name="credencial/[id]" options={{ href: null }} />
    </Tabs>
  );
}
