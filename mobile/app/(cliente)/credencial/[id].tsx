import { FlatList, StyleSheet, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { HistorialTarjetaItem } from '@loopin/api-contracts';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { AppText } from '@/components/ui/AppText';
import { ErrorState } from '@/components/ui/ErrorState';
import { LoadingState } from '@/components/ui/LoadingState';
import { Screen } from '@/components/ui/Screen';
import { colors, radius, spacing } from '@/theme/tokens';

function movimientoEsResta(item: HistorialTarjetaItem) {
  return item.his_tar_saldo_nuevo < item.his_tar_saldo_anterior;
}

function HistorialRow({ item }: { item: HistorialTarjetaItem }) {
  const esResta = movimientoEsResta(item);
  return (
    <View style={styles.row}>
      <View style={styles.rowInfo}>
        <AppText variant="bodyMedium">{item.tra_tip_nom}</AppText>
        <AppText variant="caption" muted>
          {new Date(item.his_tar_fecha_trans).toLocaleDateString('es-AR')}
        </AppText>
      </View>
      <AppText
        variant="bodyMedium"
        style={esResta ? styles.negativo : styles.positivo}
      >
        {esResta ? '-' : '+'}
        {Math.abs(item.his_tar_puntos_trans)} pts
      </AppText>
    </View>
  );
}

export default function CredencialHistorialScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tarjetaId = Number(id);
  const { clienteApi } = useMobileAuthSession();

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: mobileQueryKeys.cliente.cardHistory(tarjetaId),
    queryFn: () => clienteApi.getHistorialTarjeta(tarjetaId),
    staleTime: mobileStaleTime.history,
    enabled: Number.isFinite(tarjetaId),
  });

  if (isLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando historial..." />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <ErrorState
          message="No se pudo cargar el historial."
          actionLabel="Reintentar"
          onAction={() => { void refetch(); }}
        />
      </Screen>
    );
  }

  const historial = data?.historial_tarjeta ?? [];

  return (
    <Screen>
      <AppText variant="title" style={styles.title}>
        Historial
      </AppText>
      <FlatList
        data={historial}
        keyExtractor={(_, index) => String(index)}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => <HistorialRow item={item} />}
        ListEmptyComponent={
          <AppText muted style={styles.empty}>
            Todavía no hay movimientos en esta credencial.
          </AppText>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    marginBottom: spacing.md,
  },
  list: {
    gap: spacing.sm,
    paddingBottom: spacing.xl,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.md,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowInfo: {
    gap: 2,
  },
  positivo: {
    color: colors.success,
  },
  negativo: {
    color: colors.danger,
  },
  empty: {
    textAlign: 'center',
    marginTop: spacing.xl,
  },
});
