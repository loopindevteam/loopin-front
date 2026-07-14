import { Stack as RouterStack, useLocalSearchParams, useRouter } from 'expo-router';
import { FlatList, RefreshControl, StyleSheet } from 'react-native';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  ScreenHeader,
  Stack,
  AppText,
} from '@/components/ui';
import { CardHistoryMovementCard } from '@/features/history/CardHistoryMovementCard';
import { useClienteCardHistory } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

export default function CredentialHistoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ credentialId?: string }>();
  const cardId = Number(params.credentialId);
  const isValidCardId = Number.isInteger(cardId) && cardId > 0;
  const network = useNetworkStatus();
  const historyQuery = useClienteCardHistory({ cardId: isValidCardId ? cardId : 0 });

  if (!isValidCardId) {
    return (
      <Screen>
        <ErrorState
          title="Credencial inválida"
          message="No pudimos identificar la credencial para cargar su historial."
          actionLabel="Volver"
          onAction={() => router.back()}
        />
      </Screen>
    );
  }

  if (historyQuery.isInitialLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando movimientos..." />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <RouterStack.Screen options={{ title: 'Historial de credencial' }} />
      <FlatList
        contentContainerStyle={styles.content}
        data={historyQuery.movements}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <CardHistoryMovementCard movement={item} />}
        ItemSeparatorComponent={() => <Stack gap="md" />}
        ListHeaderComponent={
          <Stack gap="lg">
            <ScreenHeader
              eyebrow="Credencial"
              title="Historial"
              description="Movimientos de puntos de esta credencial."
            />

            {network.isOffline && historyQuery.hasCachedData ? (
              <NetworkNotice mode="offline-cache" />
            ) : null}

            <Card>
              <Stack gap="xs">
                <AppText variant="caption" muted>
                  Saldo actual
                </AppText>
                <AppText variant="title">
                  {historyQuery.currentBalance.toLocaleString('es-AR')} pts
                </AppText>
                <AppText muted>
                  {historyQuery.totalMovements} movimientos · +{historyQuery.creditedPoints.toLocaleString('es-AR')} / -{historyQuery.debitedPoints.toLocaleString('es-AR')} pts
                </AppText>
              </Stack>
            </Card>

            {historyQuery.errorMessage && !historyQuery.hasCachedData ? (
              <ErrorState
                title="No pudimos cargar el historial"
                message={historyQuery.errorMessage}
                actionLabel={network.isOffline ? undefined : 'Reintentar'}
                onAction={
                  network.isOffline
                    ? undefined
                    : async () => {
                        await historyQuery.refetch();
                      }
                }
              />
            ) : null}

            {historyQuery.isEmpty ? (
              <EmptyState
                title="Sin movimientos"
                message={
                  historyQuery.message ??
                  'Cuando esta credencial tenga compras, canjes o ajustes, los vas a ver acá.'
                }
              />
            ) : null}
          </Stack>
        }
        ListFooterComponent={
          <Button variant="secondary" onPress={() => router.back()}>
            Volver
          </Button>
        }
        refreshControl={
          <RefreshControl
            refreshing={historyQuery.isRefreshing}
            tintColor={colors.primary}
            onRefresh={() => void historyQuery.refetch()}
          />
        }
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        updateCellsBatchingPeriod={50}
        windowSize={7}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    gap: spacing.md,
    padding: spacing.lg,
  },
});
