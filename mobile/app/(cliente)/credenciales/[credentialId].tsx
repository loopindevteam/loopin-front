import { Stack as RouterStack, useLocalSearchParams, useRouter } from 'expo-router';
import { Animated, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useRef } from 'react';
import {
  Card,
  ClienteHeroHeader,
  ClienteHeroStats,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  Stack,
  AppText,
} from '@/components/ui';
import { CardHistoryMovementCard } from '@/features/history/CardHistoryMovementCard';
import { useClienteCardHistory, useClienteCredentials } from '@/hooks/cliente';
import { goBackOrReplace } from '@/navigation/goBackOrReplace';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

const CREDENCIALES_FALLBACK = '/(cliente)/(tabs)/credenciales' as const;

export default function CredentialHistoryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ credentialId?: string }>();
  const cardId = Number(params.credentialId);
  const isValidCardId = Number.isInteger(cardId) && cardId > 0;
  const network = useNetworkStatus();
  const historyQuery = useClienteCardHistory({ cardId: isValidCardId ? cardId : 0 });
  const credentialsQuery = useClienteCredentials();
  const credential = credentialsQuery.credentials.find((item) => item.id === cardId);
  const scrollY = useRef(new Animated.Value(0)).current;
  const listItems = [
    { type: 'status' as const, id: 'status' },
    ...historyQuery.movements.map((movement) => ({ type: 'movement' as const, id: movement.id, movement })),
  ];

  function handleBack() {
    goBackOrReplace(router, CREDENCIALES_FALLBACK);
  }

  if (!isValidCardId) {
    return (
      <Screen>
        <ErrorState
          title="Credencial inválida"
          message="No pudimos identificar la credencial para cargar su historial."
          actionLabel="Volver"
          onAction={handleBack}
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
    <Screen padded={false} edges={['left', 'right', 'bottom']}>
      <RouterStack.Screen options={{ title: 'Historial de credencial' }} />
      <FlatList
        contentContainerStyle={styles.content}
        stickyHeaderIndices={[0]}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        data={listItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => item.type === 'movement' ? <CardHistoryMovementCard movement={item.movement} /> : (
          <Stack gap="md">
            {network.isOffline && historyQuery.hasCachedData ? <NetworkNotice mode="offline-cache" /> : null}
            {historyQuery.errorMessage && !historyQuery.hasCachedData ? <ErrorState title="No pudimos cargar el historial" message={historyQuery.errorMessage} actionLabel={network.isOffline ? undefined : 'Reintentar'} onAction={network.isOffline ? undefined : async () => { await historyQuery.refetch(); }} /> : null}
            {historyQuery.isEmpty ? <EmptyState title="Sin movimientos" message={historyQuery.message ?? 'Tus próximos movimientos van a aparecer acá.'} /> : null}
          </Stack>
        )}
        ItemSeparatorComponent={() => <Stack gap="md" />}
        ListHeaderComponent={
          <ClienteHeroHeader
              scrollY={scrollY}
              showBack
              onBack={handleBack}
              eyebrow={credential?.branchName ?? 'Credencial'}
              title={`${historyQuery.currentBalance.toLocaleString('es-AR')} pts`}
              fallbackIcon="card"
              rightLabel={`${historyQuery.totalMovements} mov.`}
              rightIcon="swap-vertical"
              onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
              expandedContent={<ClienteHeroStats items={[
                { icon: 'add-circle-outline', label: 'Sumados', value: `+${historyQuery.creditedPoints.toLocaleString('es-AR')}` },
                { icon: 'remove-circle-outline', label: 'Usados', value: `-${historyQuery.debitedPoints.toLocaleString('es-AR')}` },
              ]} />}
            />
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
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
});
