// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (D-09, E-01).
import { Redirect, Stack } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { EncargadoPersistentTabBar } from '@/navigation/EncargadoPersistentTabBar';
import { EncargadoTabBarInsetProvider } from '@/navigation/EncargadoTabBarInset';
import { EncargadoTopBar } from '@/navigation/EncargadoTopBar';
import { stackGestureScreenOptions } from '@/navigation/stackScreenOptions';
import { colors } from '@/theme/tokens';

export default function EncargadoLayout() {
  const { status, showBrandLoader } = useMobileAuthSession();

  if (status === 'checking' || status === 'validating') {
    return <View style={styles.blank} />;
  }

  if (status === 'signed_out') {
    return <Redirect href="/(auth)/login" />;
  }

  if (status === 'cliente' || status === 'needs_tyc') {
    return <Redirect href="/(cliente)/(tabs)/home" />;
  }

  if (status === 'inactive' || status === 'forbidden' || status === 'error') {
    return <Redirect href="/(auth)/forbidden" />;
  }

  if (status !== 'encargado') {
    return <Redirect href="/(auth)/login" />;
  }

  if (showBrandLoader) {
    return <View style={styles.blank} />;
  }

  return (
    <EncargadoTabBarInsetProvider>
      <View style={styles.root}>
        <EncargadoTopBar />
        <Stack screenOptions={stackGestureScreenOptions}>
          <Stack.Screen name="dashboard" />
          <Stack.Screen name="ventas" />
          <Stack.Screen name="ventas/nuevo" />
          <Stack.Screen name="canjes" />
          <Stack.Screen name="canjes/nuevo" />
          <Stack.Screen name="productos" />
          <Stack.Screen name="productos/nuevo" />
          <Stack.Screen name="productos/[id]/editar" />
          <Stack.Screen name="clientes" />
          <Stack.Screen name="clientes/[id]/historial" />
          <Stack.Screen name="cupones" />
          <Stack.Screen name="cupones/nuevo" />
          <Stack.Screen name="cupones/[id]/editar" />
          <Stack.Screen name="cupones/cumpleanos/nuevo" />
          <Stack.Screen name="cupones/cumpleanos/renovar" />
          <Stack.Screen name="equipo" />
          <Stack.Screen name="equipo/nuevo" />
          <Stack.Screen name="config" />
          <Stack.Screen name="mas" />
        </Stack>
        <EncargadoPersistentTabBar />
      </View>
    </EncargadoTabBarInsetProvider>
  );
}

const styles = StyleSheet.create({
  blank: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
