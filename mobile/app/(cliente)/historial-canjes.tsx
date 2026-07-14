import { useRouter } from 'expo-router';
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
import { RedemptionHistoryCard } from '@/features/history/RedemptionHistoryCard';
import { useClienteRedemptionHistory } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

export default function RedemptionHistoryScreen() {
  const router = useRouter();
  const network = useNetworkStatus();
  const historyQuery = useClienteRedemptionHistory();

  if (historyQuery.isInitialLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando canjes..." />
      </Screen>
    );
  }

  return (
    <Screen padded={false}>
      <FlatList
        contentContainerStyle={styles.content}
        data={historyQuery.redemptions}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <RedemptionHistoryCard redemption={item} />}
        ItemSeparatorComponent={() => <Stack gap="md" />}
        ListHeaderComponent={
          <Stack gap="lg">
            <ScreenHeader
              eyebrow="Beneficios"
              title="Historial de canjes"
              description="Registro de beneficios canjeados por tu cuenta."
            />

            {network.isOffline && historyQuery.hasCachedData ? (
              <NetworkNotice mode="offline-cache" />
            ) : null}

            <Card>
              <Stack gap="xs">
                <AppText variant="caption" muted>
                  Canjes registrados
                </AppText>
                <AppText variant="title">{historyQuery.totalRedemptions}</AppText>
                <AppText muted>
                  Esta pantalla es sólo lectura. Las próximas acciones de redención van a requerir conexión real.
                </AppText>
              </Stack>
            </Card>

            {historyQuery.errorMessage && !historyQuery.hasCachedData ? (
              <ErrorState
                title="No pudimos cargar tus canjes"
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
                title="Sin canjes registrados"
                message={
                  historyQuery.message ??
                  'Cuando uses beneficios o productos canjeables, el historial va a aparecer acá.'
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
