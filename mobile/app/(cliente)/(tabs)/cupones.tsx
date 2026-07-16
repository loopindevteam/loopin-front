import { Animated, RefreshControl } from 'react-native';
import { useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  ClienteHeroHeader,
  ClienteHeroStats,
  CollapsibleSection,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  SectionEmptyCard,
  Stack,
} from '@/components/ui';
import { BirthdayCouponCard } from '@/features/coupons/BirthdayCouponCard';
import { ClienteCouponCard } from '@/features/coupons/ClienteCouponCard';
import { PointsCodeRedemptionCard } from '@/features/coupons/PointsCodeRedemptionCard';
import { useBirthdayCoupons, useClienteCoupons, useClienteProfile, useRedeemPointsCode } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function CuponesScreen() {
  const router = useRouter();
  const network = useNetworkStatus();
  const birthdayCouponsQuery = useBirthdayCoupons();
  const activeCouponsQuery = useClienteCoupons(1);
  const redeemedCouponsQuery = useClienteCoupons(2);
  const redeemPointsCode = useRedeemPointsCode();
  const [pointsCodeError, setPointsCodeError] = useState<string | null>(null);
  const [pointsCodeSuccess, setPointsCodeSuccess] = useState<string | null>(null);
  const profileQuery = useClienteProfile();
  const scrollY = useRef(new Animated.Value(0)).current;

  const totalBenefits =
    birthdayCouponsQuery.coupons.length +
    activeCouponsQuery.coupons.length +
    redeemedCouponsQuery.coupons.length;

  const isInitialLoading =
    birthdayCouponsQuery.isInitialLoading &&
    activeCouponsQuery.isInitialLoading &&
    redeemedCouponsQuery.isInitialLoading;
  const isRefreshing =
    birthdayCouponsQuery.isRefreshing ||
    activeCouponsQuery.isRefreshing ||
    redeemedCouponsQuery.isRefreshing;
  const hasAnyCachedData =
    birthdayCouponsQuery.hasCachedData ||
    activeCouponsQuery.hasCachedData ||
    redeemedCouponsQuery.hasCachedData;

  async function refetchAll() {
    await Promise.all([
      birthdayCouponsQuery.refetch(),
      activeCouponsQuery.refetch(),
      redeemedCouponsQuery.refetch(),
    ]);
  }

  if (isInitialLoading) {
    return (
      <Screen>
        <LoadingState message="Buscando tus cupones..." />
      </Screen>
    );
  }

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      scrollEventThrottle={16}
      edges={['left', 'right', 'bottom']}
      onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })}
      contentContainerStyle={{ paddingTop: 0 }}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.primary}
          onRefresh={() => void refetchAll()}
        />
      }
    >
      <ClienteHeroHeader
        scrollY={scrollY}
        eyebrow={profileQuery.profile?.displayName ?? 'Tus beneficios'}
        title="Cupones"
        identityImage={profileQuery.profile?.photoUrl}
        fallbackIcon="person"
        rightIcon="ticket-outline"
        rightLabel={`${totalBenefits} total`}
        onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
        expandedContent={
          <ClienteHeroStats
            items={[
              { icon: 'flash-outline', label: 'Activos', value: String(activeCouponsQuery.coupons.length) },
              { icon: 'checkmark-circle-outline', label: 'Canjeados', value: String(redeemedCouponsQuery.coupons.length) },
              { icon: 'gift-outline', label: 'Cumple', value: String(birthdayCouponsQuery.coupons.length) },
            ]}
          />
        }
      />

      <Stack gap="lg" style={{ paddingTop: 24 }}>
        {network.isOffline && hasAnyCachedData ? <NetworkNotice mode="offline-cache" /> : null}

        <CollapsibleSection
          title="Cupones activos"
          count={activeCouponsQuery.coupons.length}
          caption={activeCouponsQuery.coupons.length > 0 ? `${activeCouponsQuery.coupons.length} disponibles` : null}
        >
          {activeCouponsQuery.errorMessage && !activeCouponsQuery.hasCachedData ? (
            <ErrorState
              title="No pudimos cargar tus cupones"
              message={activeCouponsQuery.errorMessage}
              actionLabel={network.isOffline ? undefined : 'Reintentar'}
              onAction={network.isOffline ? undefined : async () => { await activeCouponsQuery.refetch(); }}
            />
          ) : null}
          {!activeCouponsQuery.errorMessage && activeCouponsQuery.isEmpty ? (
            <SectionEmptyCard
              fullWidth
              title="Explorá productos y elegí tu próximo beneficio"
              icon="ticket-outline"
              onPress={() => router.push('/(cliente)/(tabs)/explorar')}
            />
          ) : null}
          {activeCouponsQuery.coupons.map((coupon) => (
            <ClienteCouponCard key={coupon.id} coupon={coupon} status="active" />
          ))}
        </CollapsibleSection>

        <CollapsibleSection
          title="Canjeados"
          count={redeemedCouponsQuery.coupons.length}
          defaultCollapsed
        >
          {redeemedCouponsQuery.errorMessage && !redeemedCouponsQuery.hasCachedData ? (
            <ErrorState
              title="No pudimos cargar tus cupones canjeados"
              message={redeemedCouponsQuery.errorMessage}
              actionLabel={network.isOffline ? undefined : 'Reintentar'}
              onAction={
                network.isOffline
                  ? undefined
                  : async () => {
                      await redeemedCouponsQuery.refetch();
                    }
              }
            />
          ) : null}
          {!redeemedCouponsQuery.errorMessage && redeemedCouponsQuery.isEmpty ? (
            <SectionEmptyCard
              fullWidth
              title="Cuando un comercio confirme un cupón, aparecerá acá"
              icon="checkmark-circle-outline"
              onPress={() => router.push('/(cliente)/(tabs)/explorar')}
            />
          ) : null}
          {redeemedCouponsQuery.coupons.map((coupon) => (
            <ClienteCouponCard key={coupon.id} coupon={coupon} status="redeemed" />
          ))}
        </CollapsibleSection>

        <CollapsibleSection title="Sumar puntos" defaultCollapsed>
          <PointsCodeRedemptionCard
            isOffline={network.isOffline}
            isRedeeming={redeemPointsCode.isPending}
            errorMessage={
              pointsCodeError ??
              (redeemPointsCode.error instanceof Error ? redeemPointsCode.error.message : null)
            }
            successMessage={pointsCodeSuccess}
            onInputChange={() => {
              setPointsCodeError(null);
              setPointsCodeSuccess(null);
              redeemPointsCode.reset();
            }}
            onViewCredentials={() => router.push('/(cliente)/(tabs)/credenciales')}
            onRedeem={async (code) => {
              setPointsCodeError(null);
              setPointsCodeSuccess(null);
              try {
                const result = await redeemPointsCode.mutateAsync(code);
                setPointsCodeSuccess(
                  `${result.assignedPointsLabel} acreditados en ${result.branchName}.`
                );
                await Promise.all([
                  activeCouponsQuery.refetch(),
                  redeemedCouponsQuery.refetch(),
                ]);
              } catch (error) {
                setPointsCodeError(
                  error instanceof Error ? error.message : 'No se pudo sumar puntos con este código.'
                );
              }
            }}
          />
        </CollapsibleSection>

        <CollapsibleSection
          title="Regalos de cumpleaños"
          count={birthdayCouponsQuery.coupons.length}
          caption={birthdayCouponsQuery.coupons.length > 0 ? `${birthdayCouponsQuery.coupons.length} disponibles` : null}
          defaultCollapsed
        >
          {birthdayCouponsQuery.errorMessage && !birthdayCouponsQuery.hasCachedData ? (
            <ErrorState
              title="No pudimos cargar tus regalos"
              message={birthdayCouponsQuery.errorMessage}
              actionLabel={network.isOffline ? undefined : 'Reintentar'}
              onAction={network.isOffline ? undefined : async () => { await birthdayCouponsQuery.refetch(); }}
            />
          ) : null}
          {!birthdayCouponsQuery.errorMessage && birthdayCouponsQuery.isEmpty ? (
            <SectionEmptyCard
              fullWidth
              title={birthdayCouponsQuery.message ?? 'Cuando llegue tu mes, vas a encontrar beneficios especiales acá'}
              icon="gift-outline"
              onPress={() => router.push('/(cliente)/(tabs)/perfil')}
            />
          ) : null}
          {birthdayCouponsQuery.coupons.map((coupon) => (
            <BirthdayCouponCard key={coupon.id} coupon={coupon} />
          ))}
        </CollapsibleSection>
      </Stack>
    </Screen>
  );
}
