import { RefreshControl } from 'react-native';
import { useState } from 'react';
import { useRouter } from 'expo-router';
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
import { BirthdayCouponCard } from '@/features/coupons/BirthdayCouponCard';
import { ClienteCouponCard } from '@/features/coupons/ClienteCouponCard';
import { PointsCodeRedemptionCard } from '@/features/coupons/PointsCodeRedemptionCard';
import { useBirthdayCoupons, useClienteCoupons, useRedeemPointsCode } from '@/hooks/cliente';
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
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          tintColor={colors.primary}
          onRefresh={() => void refetchAll()}
        />
      }
    >
      <Stack gap="lg">
        <ScreenHeader
          eyebrow="Beneficios"
          title="Cupones"
          description="Tus códigos y beneficios disponibles para usar en comercios adheridos."
        />

        {network.isOffline && hasAnyCachedData ? <NetworkNotice mode="offline-cache" /> : null}

        <Card>
          <AppText muted>
            Los cupones activos son códigos para presentar en el comercio. La entrega o redención final la confirma el local.
          </AppText>
        </Card>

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
          onViewCredentials={() => router.push('/(cliente)/credenciales')}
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

        <Stack gap="md">
          <SectionHeader
            title="Cupones activos"
            count={activeCouponsQuery.coupons.length}
            description="Códigos generados con tus puntos para mostrar en el comercio."
          />
          {activeCouponsQuery.errorMessage && !activeCouponsQuery.hasCachedData ? (
            <ErrorState
              title="No pudimos cargar tus cupones activos"
              message={activeCouponsQuery.errorMessage}
              actionLabel={network.isOffline ? undefined : 'Reintentar'}
              onAction={
                network.isOffline
                  ? undefined
                  : async () => {
                      await activeCouponsQuery.refetch();
                    }
              }
            />
          ) : null}
          {!activeCouponsQuery.errorMessage && activeCouponsQuery.isEmpty ? (
            <EmptyState
              title="Sin cupones activos"
              message="Cuando generes un cupón desde un producto, lo vas a ver acá."
            />
          ) : null}
          {activeCouponsQuery.coupons.map((coupon) => (
            <ClienteCouponCard key={coupon.id} coupon={coupon} status="active" />
          ))}
        </Stack>

        <Stack gap="md">
          <SectionHeader
            title="Cupones canjeados"
            count={redeemedCouponsQuery.coupons.length}
            description="Historial simple de cupones ya confirmados por comercios."
          />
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
            <EmptyState
              title="Sin cupones canjeados"
              message="Cuando un comercio confirme un cupón, aparecerá en esta sección."
            />
          ) : null}
          {redeemedCouponsQuery.coupons.map((coupon) => (
            <ClienteCouponCard key={coupon.id} coupon={coupon} status="redeemed" />
          ))}
        </Stack>

        <Stack gap="md">
          <SectionHeader
            title="Cupones de cumpleaños"
            count={birthdayCouponsQuery.coupons.length}
            description="Beneficios especiales disponibles durante tu mes de cumpleaños."
          />
          {birthdayCouponsQuery.errorMessage && !birthdayCouponsQuery.hasCachedData ? (
            <ErrorState
              title="No pudimos cargar tus cupones de cumpleaños"
              message={birthdayCouponsQuery.errorMessage}
              actionLabel={network.isOffline ? undefined : 'Reintentar'}
              onAction={
                network.isOffline
                  ? undefined
                  : async () => {
                      await birthdayCouponsQuery.refetch();
                    }
              }
            />
          ) : null}
          {!birthdayCouponsQuery.errorMessage && birthdayCouponsQuery.isEmpty ? (
            <EmptyState
              title="Sin cupones de cumpleaños"
              message={
                birthdayCouponsQuery.message ??
                'Cuando haya un cupón disponible para tu cumpleaños, lo vas a ver acá.'
              }
            />
          ) : null}
          {birthdayCouponsQuery.coupons.map((coupon) => (
            <BirthdayCouponCard key={coupon.id} coupon={coupon} />
          ))}
        </Stack>

        <Button variant="secondary" onPress={() => void refetchAll()}>
          Actualizar cupones
        </Button>
      </Stack>
    </Screen>
  );
}

function SectionHeader({
  title,
  count,
  description,
}: {
  title: string;
  count: number;
  description: string;
}) {
  return (
    <Stack gap="xs">
      <AppText variant="subtitle">{title}</AppText>
      <AppText variant="caption" muted>
        {count} disponibles
      </AppText>
      <AppText variant="caption" muted>
        {description}
      </AppText>
    </Stack>
  );
}
