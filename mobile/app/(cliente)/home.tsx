import { StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Screen } from '@/components/ui/Screen';
import { colors, radius, spacing } from '@/theme/tokens';

export default function ClienteHomeScreen() {
  const router = useRouter();
  const { user, clienteApi } = useMobileAuthSession();

  const tarjetasQuery = useQuery({
    queryKey: mobileQueryKeys.cliente.credentials(),
    queryFn: () => clienteApi.getTarjetas(),
    staleTime: mobileStaleTime.credentials,
  });

  const tarjetas = tarjetasQuery.data?.tarjetas ?? [];
  const totalPuntos = tarjetas.reduce((acc, t) => acc + t.tar_puntos_disponibles, 0);

  return (
    <Screen>
      <View style={styles.root}>
        <View>
          <AppText variant="title">Hola</AppText>
          <AppText muted>{user?.email ?? 'Bienvenido a Loopin'}</AppText>
        </View>

        <View style={styles.puntosCard}>
          <AppText variant="caption" muted>
            Puntos acumulados
          </AppText>
          <AppText variant="title" style={styles.puntosValue}>
            {tarjetasQuery.isLoading ? '—' : totalPuntos}
          </AppText>
          <AppText variant="caption" muted>
            {tarjetas.length} {tarjetas.length === 1 ? 'comercio' : 'comercios'}
          </AppText>
        </View>

        <View style={styles.actions}>
          <Button variant="secondary" onPress={() => router.push('/(cliente)/explorar')}>
            Explorar comercios
          </Button>
          <Button variant="secondary" onPress={() => router.push('/(cliente)/cupones')}>
            Canjear un código
          </Button>
          <Button variant="secondary" onPress={() => router.push('/(cliente)/credenciales')}>
            Ver mis credenciales
          </Button>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    gap: spacing.lg,
  },
  puntosCard: {
    padding: spacing.lg,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceElevated,
    gap: 2,
  },
  puntosValue: {
    color: colors.primary,
  },
  actions: {
    gap: spacing.sm,
  },
});
