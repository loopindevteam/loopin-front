import { Redirect, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { REACTIVATE_HREF } from '@/auth/routes';
import { stackGestureScreenOptions } from '@/navigation/stackScreenOptions';
import { colors } from '@/theme/tokens';

export default function ClienteLayout() {
  const { status, showBrandLoader } = useMobileAuthSession();

  if (status === 'checking' || status === 'validating') {
    return <View style={styles.blank} />;
  }

  if (status === 'signed_out') {
    return <Redirect href="/(auth)/login" />;
  }

  if (status === 'encargado') {
    return <Redirect href="/(encargado)/dashboard" />;
  }

  if (status === 'inactive') {
    return <Redirect href={REACTIVATE_HREF} />;
  }

  if (status === 'needs_tyc') {
    return <Redirect href="/(auth)/terminos" />;
  }

  if (status === 'forbidden' || status === 'error') {
    return <Redirect href="/(auth)/forbidden" />;
  }

  // Evitar flash de tabs bajo el brand loader post-login.
  if (showBrandLoader) {
    return <View style={styles.blank} />;
  }

  return (
    <Stack screenOptions={stackGestureScreenOptions}>
      <Stack.Screen name="(tabs)" options={{ gestureEnabled: false }} />
      <Stack.Screen name="comercios/[commerceId]" />
      <Stack.Screen name="credenciales/[credentialId]" />
      <Stack.Screen name="historial-canjes" />
      <Stack.Screen name="promociones" />
    </Stack>
  );
}

const styles = StyleSheet.create({
  blank: {
    flex: 1,
    backgroundColor: colors.surface,
  },
});
