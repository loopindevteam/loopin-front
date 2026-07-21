import { Animated, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  AsyncSection,
  ClienteHeroHeader,
  ClienteHeroStats,
  CollapsibleSection,
  CouponTicketSkeleton,
  RepeatSkeleton,
  Screen,
  SectionEmptyCard,
  Stack,
} from '@/components/ui';
import { BirthdayCouponCard } from '@/features/coupons/BirthdayCouponCard';
import { ClienteCouponCard } from '@/features/coupons/ClienteCouponCard';
import { PointsCodeRedemptionCard } from '@/features/coupons/PointsCodeRedemptionCard';
import { useBirthdayCoupons, useClienteCoupons, useClienteProfile, useRedeemPointsCode } from '@/hooks/cliente';
import { useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';
import { getHistoryEmptyLabel } from '@/utils/historyEmptyLabel';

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

  const isRefreshing =
    birthdayCouponsQuery.isRefreshing ||
    activeCouponsQuery.isRefreshing ||
    redeemedCouponsQuery.isRefreshing;

  async function refetchAll() {
    await Promise.all([
      birthdayCouponsQuery.refetch(),
      activeCouponsQuery.refetch(),
      redeemedCouponsQuery.refetch(),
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
      <ClienteHeroHeader
        scrollY={scrollY}
        eyebrow={profileQuery.profile?.displayName ?? 'Tus beneficios'}
        title="Cupones"
        identityImage={profileQuery.profile?.photoUrl}
        fallbackIcon="person"
        rightIcon="ticket-outline"
        rightCount={totalBenefits}
        rightCountSuffix=" total"
        onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
        expandedContent={
          <ClienteHeroStats
            items={[
              { icon: 'flash-outline', label: 'Activos', value: activeCouponsQuery.coupons.length },
              {
                icon: 'checkmark-circle-outline',
                label: 'Canjeados',
                value: redeemedCouponsQuery.coupons.length,
              },
              { icon: 'gift-outline', label: 'Cumple', value: birthdayCouponsQuery.coupons.length },
            ]}
          />
        }
      />

      <Stack gap="lg" style={{ paddingTop: 12 }}>
        <CollapsibleSection
          title="Cupones activos"
          count={activeCouponsQuery.isInitialLoading ? undefined : activeCouponsQuery.coupons.length}
          caption={
            !activeCouponsQuery.isInitialLoading && activeCouponsQuery.coupons.length > 0
              ? `${activeCouponsQuery.coupons.length} disponibles`
              : null
          }
        >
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
            skeleton={
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.track}
              >
                <RepeatSkeleton count={3} renderItem={() => <CouponTicketSkeleton compact />} />
              </ScrollView>
            }
            empty={
              <SectionEmptyCard
                fullWidth
                title="Explorá productos y elegí tu próximo beneficio"
                icon="ticket-outline"
                onPress={() => router.push('/(cliente)/(tabs)/explorar')}
              />
            }
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.track}
            >
              {activeCouponsQuery.coupons.map((coupon) => (
                <ClienteCouponCard key={coupon.id} coupon={coupon} status="active" compact />
              ))}
            </ScrollView>
          </AsyncSection>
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
            onRedeem={async (code) => {
              setPointsCodeError(null);
              setPointsCodeSuccess(null);
              try {
                const result = await redeemPointsCode.mutateAsync(code);
                setPointsCodeSuccess(
                  `${result.assignedPointsLabel} acreditados en ${result.branchName}.`
                );
                await Promise.all([activeCouponsQuery.refetch(), redeemedCouponsQuery.refetch()]);
              } catch (error) {
                setPointsCodeError(
                  error instanceof Error
                    ? error.message
                    : 'No se pudo sumar puntos con este código.'
                );
              }
            }}
          />
        </CollapsibleSection>

        <CollapsibleSection
          title="Regalos de cumpleaños"
          count={
            birthdayCouponsQuery.isInitialLoading ? undefined : birthdayCouponsQuery.coupons.length
          }
          caption={
            !birthdayCouponsQuery.isInitialLoading && birthdayCouponsQuery.coupons.length > 0
              ? `${birthdayCouponsQuery.coupons.length} disponibles`
              : null
          }
          defaultCollapsed
        >
          <AsyncSection
            isLoading={birthdayCouponsQuery.isInitialLoading}
            isEmpty={birthdayCouponsQuery.isEmpty}
            errorMessage={
              birthdayCouponsQuery.errorMessage && !birthdayCouponsQuery.hasCachedData
                ? birthdayCouponsQuery.errorMessage
                : null
            }
            errorTitle="No pudimos cargar tus regalos"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={
              network.isOffline ? undefined : async () => { await birthdayCouponsQuery.refetch(); }
            }
            skeleton={
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.track}
              >
                <RepeatSkeleton count={3} renderItem={() => <CouponTicketSkeleton compact />} />
              </ScrollView>
            }
            empty={
              <SectionEmptyCard
                fullWidth
                title={
                  birthdayCouponsQuery.message ??
                  'Cuando llegue tu mes, vas a encontrar beneficios especiales acá'
                }
                icon="gift-outline"
                onPress={() => router.push('/(cliente)/(tabs)/perfil')}
              />
            }
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.track}
            >
              {birthdayCouponsQuery.coupons.map((coupon) => (
                <BirthdayCouponCard key={coupon.id} coupon={coupon} compact />
              ))}
            </ScrollView>
          </AsyncSection>
        </CollapsibleSection>

        <CollapsibleSection
          title="Canjeados"
          count={
            redeemedCouponsQuery.isInitialLoading ? undefined : redeemedCouponsQuery.coupons.length
          }
          defaultCollapsed
        >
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
            skeleton={
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.track}
              >
                <RepeatSkeleton count={3} renderItem={() => <CouponTicketSkeleton compact />} />
              </ScrollView>
            }
            empty={
              <SectionEmptyCard
                fullWidth
                title={getHistoryEmptyLabel(null)}
                icon="checkmark-circle-outline"
                onPress={() => router.push('/(cliente)/(tabs)/explorar')}
              />
            }
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.track}
            >
              {redeemedCouponsQuery.coupons.map((coupon) => (
                <ClienteCouponCard key={coupon.id} coupon={coupon} status="redeemed" compact />
              ))}
            </ScrollView>
          </AsyncSection>
        </CollapsibleSection>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  track: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
});
