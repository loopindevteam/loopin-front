// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09).
import { Animated, RefreshControl } from 'react-native';
import { useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  AsyncSection,
  ClienteHeroHeader,
  CouponTicketSkeleton,
  RepeatSkeleton,
  Screen,
  VisualCardSkeleton,
  Stack,
} from '@/components/ui';
import { buildPointsAddedResult } from '@/components/modals/resultPresets';
import { ClienteCouponCard } from '@/features/coupons/ClienteCouponCard';
import { PointsCodeRedemptionCard } from '@/features/coupons/PointsCodeRedemptionCard';
import { PromotionCard } from '@/features/commerce/PromotionCard';
import { HomeFallbackCard, HomeSection } from '@/features/home/HomeSection';
import { useOverlay } from '@/context/OverlayContext';
import { useClienteCoupons, useRedeemPointsCode } from '@/hooks/cliente';
import { usePromotionsCatalog } from '@/hooks/cliente/usePromotionsCatalog';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';
import { getHistoryEmptyLabel } from '@/utils/historyEmptyLabel';

/** Puerto de `CuponesPageClient.tsx` (web): hero simple + Sumar puntos + Ofertas disponibles + Tus cupones + Canjeados. */
export default function CuponesScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const network = useNetworkStatus();
  const activeCouponsQuery = useClienteCoupons(1);
  const redeemedCouponsQuery = useClienteCoupons(2);
  const promotionsQuery = usePromotionsCatalog();
  const redeemPointsCode = useRedeemPointsCode();
  const [pointsCodeError, setPointsCodeError] = useState<string | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

  const isRefreshing =
    activeCouponsQuery.isRefreshing ||
    redeemedCouponsQuery.isRefreshing ||
    promotionsQuery.isRefreshing;

  async function refetchAll() {
    await Promise.all([
      activeCouponsQuery.refetch(),
      redeemedCouponsQuery.refetch(),
      promotionsQuery.refetch(),
    ]);
  }

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      scrollEventThrottle={16}
      adjustContentInset={false}
      edges={['left', 'right', 'bottom']}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], {
        useNativeDriver: false,
      })}
      contentContainerStyle={{ paddingTop: 0 }}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.primary}
          progressViewOffset={96}
          onRefresh={() => void refetchAll()}
        />
      }
    >
      <ClienteHeroHeader scrollY={scrollY} title="Cupones" fallbackIcon="ticket-outline" />

      <Stack gap="xl" style={{ paddingTop: 12 }}>
        <PointsCodeRedemptionCard
          isOffline={network.isOffline}
          isRedeeming={redeemPointsCode.isPending}
          errorMessage={
            pointsCodeError ??
            (redeemPointsCode.error instanceof Error ? redeemPointsCode.error.message : null)
          }
          onInputChange={() => {
            setPointsCodeError(null);
            redeemPointsCode.reset();
          }}
          onRedeem={async (code) => {
            setPointsCodeError(null);
            try {
              const result = await redeemPointsCode.mutateAsync(code);
              await Promise.all([activeCouponsQuery.refetch(), redeemedCouponsQuery.refetch()]);
              overlay.result({
                ...buildPointsAddedResult(result),
                onPrimary: () => router.push('/(cliente)/(tabs)/home'),
              });
            } catch (error) {
              setPointsCodeError(
                error instanceof Error
                  ? error.message
                  : 'No se pudo sumar puntos con este código.'
              );
            }
          }}
        />

        <HomeSection title="Ofertas disponibles">
          <AsyncSection
            isLoading={promotionsQuery.isInitialLoading}
            isEmpty={!promotionsQuery.isInitialLoading && promotionsQuery.promotions.length === 0}
            errorMessage={promotionsQuery.errorMessage}
            errorTitle="No pudimos cargar las ofertas"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={
              network.isOffline ? undefined : async () => { await promotionsQuery.refetch(); }
            }
            skeleton={<RepeatSkeleton count={3} renderItem={() => <VisualCardSkeleton layout="offer" />} />}
            empty={
              <HomeFallbackCard
                title="Todavía no hay ofertas disponibles"
                icon="pricetag-outline"
                onPress={() => router.push('/(cliente)/(tabs)/explorar')}
              />
            }
          >
            {promotionsQuery.promotions.map((promotion) => (
              <PromotionCard key={promotion.id} promotion={promotion} />
            ))}
          </AsyncSection>
        </HomeSection>

        <HomeSection title="Tus cupones">
          <AsyncSection
            isLoading={activeCouponsQuery.isInitialLoading}
            isEmpty={activeCouponsQuery.isEmpty}
            errorMessage={
              activeCouponsQuery.errorMessage && !activeCouponsQuery.hasCachedData
                ? activeCouponsQuery.errorMessage
                : null
            }
            errorTitle="No pudimos cargar tus cupones"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={
              network.isOffline ? undefined : async () => { await activeCouponsQuery.refetch(); }
            }
            skeleton={<RepeatSkeleton count={3} renderItem={() => <CouponTicketSkeleton compact />} />}
            empty={
              <HomeFallbackCard
                title="Explorá productos y elegí tu próximo beneficio"
                icon="ticket-outline"
                onPress={() => router.push('/(cliente)/(tabs)/explorar')}
              />
            }
          >
            {activeCouponsQuery.coupons.map((coupon) => (
              <ClienteCouponCard key={coupon.id} coupon={coupon} status="active" compact />
            ))}
          </AsyncSection>
        </HomeSection>

        <HomeSection title="Cupones canjeados">
          <AsyncSection
            isLoading={redeemedCouponsQuery.isInitialLoading}
            isEmpty={redeemedCouponsQuery.isEmpty}
            errorMessage={
              redeemedCouponsQuery.errorMessage && !redeemedCouponsQuery.hasCachedData
                ? redeemedCouponsQuery.errorMessage
                : null
            }
            errorTitle="No pudimos cargar tus cupones canjeados"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={
              network.isOffline ? undefined : async () => { await redeemedCouponsQuery.refetch(); }
            }
            skeleton={<RepeatSkeleton count={3} renderItem={() => <CouponTicketSkeleton compact />} />}
            empty={
              <HomeFallbackCard
                title={getHistoryEmptyLabel(null)}
                icon="checkmark-circle-outline"
                onPress={() => router.push('/(cliente)/(tabs)/explorar')}
              />
            }
          >
            {redeemedCouponsQuery.coupons.map((coupon) => (
              <ClienteCouponCard key={coupon.id} coupon={coupon} status="redeemed" compact />
            ))}
          </AsyncSection>
        </HomeSection>
      </Stack>
    </Screen>
  );
}
