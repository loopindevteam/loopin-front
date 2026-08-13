import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { Tarjeta } from '@loopin/api-contracts';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AppText } from '@/components/ui/AppText';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { colors, radius, spacing } from '@/theme/tokens';

function TarjetaRow({ tarjeta, onPress }: { tarjeta: Tarjeta; onPress: () => void }) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <View style={[styles.logoWrap, { backgroundColor: tarjeta.suc_color ?? colors.surfaceElevated }]}>
        {tarjeta.suc_url_foto ? (
          <Image source={{ uri: tarjeta.suc_url_foto }} style={styles.logo} contentFit="cover" />
        ) : null}
      </View>
      <View style={styles.rowInfo}>
        <AppText variant="bodyMedium" numberOfLines={1}>
          {tarjeta.suc_nom ?? 'Comercio'}
        </AppText>
        <AppText variant="caption" muted>
          {tarjeta.tar_activa ? 'Activa' : 'Inactiva'}
        </AppText>
      </View>
      <AppText variant="bodyMedium" style={styles.puntos}>
        {tarjeta.tar_puntos_disponibles} pts
      </AppText>
    </Pressable>
  );
}

export default function CredencialesScreen() {
  const router = useRouter();
  const { clienteApi } = useMobileAuthSession();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: mobileQueryKeys.cliente.credentials(),
    queryFn: () => clienteApi.getTarjetas(),
    staleTime: mobileStaleTime.credentials,
  });

  const tarjetas = data?.tarjetas ?? [];
  const totalPuntos = tarjetas.reduce((acc, t) => acc + t.tar_puntos_disponibles, 0);

  if (isLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando credenciales..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <ErrorState
          message="No se pudieron cargar tus credenciales."
          actionLabel="Reintentar"
          onAction={() => { void refetch(); }}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <AppText variant="title" style={styles.title}>
        Credenciales
      </AppText>
      <AppText muted style={styles.subtitle}>
        {tarjetas.length} {tarjetas.length === 1 ? 'comercio' : 'comercios'} · {totalPuntos} pts en total
      </AppText>
      <FlatList
        data={tarjetas}
        keyExtractor={(item) => String(item.tar_id)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => (
          <TarjetaRow
            tarjeta={item}
            onPress={() => router.push(`/(cliente)/credencial/${item.tar_id}`)}
          />
        )}
        ListEmptyComponent={
          <AppText muted style={styles.empty}>
            Todavía no tenés credenciales. Sumate a un comercio desde Explorar.
          </AppText>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: 2,
  },
  subtitle: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoWrap: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    overflow: 'hidden',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  rowInfo: {
    flex: 1,
    gap: 2,
  },
  puntos: {
    color: colors.primary,
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
