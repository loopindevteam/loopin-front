import { useRouter } from 'expo-router';
import { Animated, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useMemo, useRef } from 'react';
import {
  ClienteHeroHeader,
  ErrorState,
  ListRowSkeleton,
  Screen,
  SectionEmptyCard,
  Stack,
  AppText,
} from '@/components/ui';
import { RedemptionHistoryCard } from '@/features/history/RedemptionHistoryCard';
import { mergeRedemptionHistoryWithCoupons } from '@/features/history/historyMapper';
import { useClienteCoupons, useClienteProfile, useClienteRedemptionHistory } from '@/hooks/cliente';
import { useNavigateBack } from '@/navigation/useNavigateBack';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';
import { getHistoryEmptyLabel } from '@/utils/historyEmptyLabel';

const PERFIL_FALLBACK = '/(cliente)/(tabs)/perfil' as const;

type ListRow =
  | { type: 'hero'; id: string }
  | { type: 'status'; id: string }
  | { type: 'skeleton'; id: string }
  | {
      type: 'item';
      id: string;
      item: ReturnType<typeof mergeRedemptionHistoryWithCoupons>[number];
    };

export default function RedemptionHistoryScreen() {
  const router = useRouter();
  const network = useNetworkStatus();
  const historyQuery = useClienteRedemptionHistory();
  const redeemedCouponsQuery = useClienteCoupons(2);
  const profileQuery = useClienteProfile();
  const scrollY = useRef(new Animated.Value(0)).current;
  const handleBack = useNavigateBack(PERFIL_FALLBACK);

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
  const errorMessage =
    !isInitialLoading && historyQuery.errorMessage && !historyQuery.hasCachedData
      ? historyQuery.errorMessage
      : null;

  async function refetchAll() {
    await Promise.all([historyQuery.refetch(), redeemedCouponsQuery.refetch()]);
  }

  // Hero + status as first list rows so sticky index 0 is the hero — never a coupon row.
  const listData: ListRow[] = [
    { type: 'hero', id: 'hero' },
    { type: 'status', id: 'status' },
    ...(isInitialLoading
      ? Array.from({ length: 5 }, (_, index) => ({
          type: 'skeleton' as const,
          id: `skeleton-${index}`,
        }))
      : items.map((item) => ({ type: 'item' as const, id: item.id, item }))),
  ];

  return (
    <Screen padded={false} edges={['left', 'right', 'bottom']}>
      <FlatList
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={styles.content}
        stickyHeaderIndices={[0]}
        scrollEventThrottle={16}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
          useNativeDriver: false,
        })}
        data={listData}
        keyExtractor={(row) => row.id}
        ItemSeparatorComponent={() => <Stack style={styles.separator} />}
        renderItem={({ item: row }) => {
          if (row.type === 'hero') {
            return (
              <ClienteHeroHeader
                scrollY={scrollY}
                showBack
                onBack={handleBack}
                eyebrow={profileQuery.profile?.displayName ?? 'Tu actividad'}
                title="Historial de canjes"
                subtitle={
                  isInitialLoading
                    ? 'Cargando…'
                    : `${items.length} ${items.length === 1 ? 'registro' : 'registros'}`
                }
                initials={profileQuery.profile?.initials}
                identityShape="circle"
                fallbackIcon="receipt"
                rightCount={isInitialLoading ? undefined : items.length}
                rightCountSuffix=""
                rightIcon="checkmark-circle"
                onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
              />
            );
          }
          if (row.type === 'status') {
            return (
              <Stack gap="md" style={styles.status}>
                {errorMessage ? (
                  <ErrorState
                    title="No pudimos cargar tus canjes"
                    message={errorMessage}
                    actionLabel={network.isOffline ? undefined : 'Reintentar'}
                    onAction={
                      network.isOffline
                        ? undefined
                        : async () => {
                            await refetchAll();
                          }
                    }
                  />
                ) : null}
                {!isInitialLoading && !errorMessage && items.length === 0 ? (
                  <SectionEmptyCard
                    fullWidth
                    title={getHistoryEmptyLabel(historyQuery.message)}
                    icon="receipt-outline"
                    onPress={() => router.push('/(cliente)/(tabs)/explorar')}
                  />
                ) : null}
                {!isInitialLoading && items.length > 0 ? (
                  <AppText variant="caption" muted>
                    Incluye canjes confirmados y cupones ya utilizados.
                  </AppText>
                ) : null}
              </Stack>
            );
          }
          if (row.type === 'skeleton') {
            return <ListRowSkeleton />;
          }
          return <RedemptionHistoryCard redemption={row.item} />;
        }}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            tintColor={colors.primary}
            progressViewOffset={96}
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
    paddingTop: spacing.md,
  },
  separator: {
    height: spacing.md,
  },
});
