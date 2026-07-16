import { useRouter } from 'expo-router';
import { Animated, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useMemo, useRef } from 'react';
import {
  ClienteHeroHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  Stack,
  AppText,
} from '@/components/ui';
import { RedemptionHistoryCard } from '@/features/history/RedemptionHistoryCard';
import { mergeRedemptionHistoryWithCoupons } from '@/features/history/historyMapper';
import { useClienteCoupons, useClienteProfile, useClienteRedemptionHistory } from '@/hooks/cliente';
import { goBackOrReplace } from '@/navigation/goBackOrReplace';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

const PERFIL_FALLBACK = '/(cliente)/(tabs)/perfil' as const;

export default function RedemptionHistoryScreen() {
  const router = useRouter();
  const network = useNetworkStatus();
  const historyQuery = useClienteRedemptionHistory();
  const redeemedCouponsQuery = useClienteCoupons(2);
  const profileQuery = useClienteProfile();
  const scrollY = useRef(new Animated.Value(0)).current;

  const items = useMemo(
    () =>
      mergeRedemptionHistoryWithCoupons(
        historyQuery.redemptions,
        redeemedCouponsQuery.coupons
      ),
    [historyQuery.redemptions, redeemedCouponsQuery.coupons]
  );

  const isInitialLoading =
    historyQuery.isInitialLoading && redeemedCouponsQuery.isInitialLoading;
  const isRefreshing = historyQuery.isRefreshing || redeemedCouponsQuery.isRefreshing;
  const hasCachedData = historyQuery.hasCachedData || redeemedCouponsQuery.hasCachedData;
  const errorMessage =
    historyQuery.errorMessage && !historyQuery.hasCachedData
      ? historyQuery.errorMessage
      : null;

  function handleBack() {
    goBackOrReplace(router, PERFIL_FALLBACK);
  }

  async function refetchAll() {
    await Promise.all([historyQuery.refetch(), redeemedCouponsQuery.refetch()]);
  }

  if (isInitialLoading) {
    return (
      <Screen>
        <LoadingState message="Cargando canjes..." />
      </Screen>
    );
  }

  return (
    <Screen padded={false} edges={['left', 'right', 'bottom']}>
      <FlatList
        contentContainerStyle={styles.content}
        stickyHeaderIndices={[0]}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
        data={items}
        keyExtractor={(item) => item.id}
        ItemSeparatorComponent={() => <Stack style={styles.separator} />}
        ListHeaderComponent={
          <Stack gap="lg">
            <ClienteHeroHeader
              scrollY={scrollY}
              showBack
              onBack={handleBack}
              eyebrow={profileQuery.profile?.displayName ?? 'Tu actividad'}
              title="Historial de canjes"
              subtitle={`${items.length} ${items.length === 1 ? 'registro' : 'registros'}`}
              identityImage={profileQuery.profile?.photoUrl}
              fallbackIcon="receipt"
              rightLabel={`${items.length}`}
              rightIcon="checkmark-circle"
              onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
            />
            <Stack gap="md" style={styles.status}>
              {network.isOffline && hasCachedData ? <NetworkNotice mode="offline-cache" /> : null}
              {errorMessage ? (
                <ErrorState
                  title="No pudimos cargar tus canjes"
                  message={errorMessage}
                  actionLabel={network.isOffline ? undefined : 'Reintentar'}
                  onAction={network.isOffline ? undefined : async () => { await refetchAll(); }}
                />
              ) : null}
              {!errorMessage && items.length === 0 ? (
                <EmptyState
                  title="Todavía no hay canjes"
                  message="Acá van a aparecer tus cupones canjeados y confirmados en comercios."
                />
              ) : null}
              {items.length > 0 ? (
                <AppText variant="caption" muted>
                  Incluye canjes confirmados y cupones ya utilizados.
                </AppText>
              ) : null}
            </Stack>
          </Stack>
        }
        renderItem={({ item }) => <RedemptionHistoryCard redemption={item} />}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            tintColor={colors.primary}
            onRefresh={() => void refetchAll()}
          />
        }
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        updateCellsBatchingPeriod={50}
        windowSize={9}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing['2xl'],
  },
  status: {
    paddingTop: spacing.lg,
  },
  separator: {
    height: spacing.md,
  },
});
