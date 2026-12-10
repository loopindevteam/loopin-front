// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09).
import { useMemo, useRef, useState } from 'react';
import { Animated, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AsyncSection,
  CouponTicketSkeleton,
  RepeatSkeleton,
  Screen,
  Stack,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { RESULT_PRESETS, buildPointsAddedResult } from '@/components/modals/resultPresets';
import { buildCommerceRouteId } from '@/features/commerce/commerceRoute';
import { HomeFeedSections } from '@/features/home/HomeFeedSections';
import { HomeHero } from '@/features/home/HomeHero';
import { HomeFallbackCard, HomeSection } from '@/features/home/HomeSection';
import { ClienteCouponCard } from '@/features/coupons/ClienteCouponCard';
import { PointsCodeRedemptionCard } from '@/features/coupons/PointsCodeRedemptionCard';
import { getProductCouponGenerationState } from '@/features/coupons/productCouponGeneration';
import { useTemporaryGeneratedCodes } from '@/features/coupons/useTemporaryGeneratedCodes';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import {
  useClienteCoupons,
  useBirthdayCoupons,
  useClienteCredentials,
  useClienteProfile,
  useExploreCommerces,
  useGenerateClienteCoupon,
  useHomeFeed,
  useRedeemPointsCode,
} from '@/hooks/cliente';
import { requireOnlineForSensitiveAction, useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function ClienteHomeScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const network = useNetworkStatus();
  const profile = useClienteProfile();
  const credentials = useClienteCredentials();
  const coupons = useClienteCoupons(1);
  const birthdayCoupons = useBirthdayCoupons();
  const explore = useExploreCommerces();
  const homeFeed = useHomeFeed();
  const generateCoupon = useGenerateClienteCoupon();
  const redeemPointsCode = useRedeemPointsCode();
  const [pointsCodeError, setPointsCodeError] = useState<string | null>(null);
  const [selectedCommerceId, setSelectedCommerceId] = useState<string | null>(null);
  const [generatingProductId, setGeneratingProductId] = useState<string | null>(null);
  const { codes: generatedProducts, setTemporaryCode: setGeneratedProductCode } =
    useTemporaryGeneratedCodes();
  const scrollY = useRef(new Animated.Value(0)).current;

  function productKey(product: { id: string; negocioId: number; sucursalId: number }) {
    return `${product.negocioId}-${product.sucursalId}-${product.id}`;
  }

  const selectedCommerce = useMemo(
    () => explore.commerces.find((commerce) => commerce.id === selectedCommerceId) ?? null,
    [explore.commerces, selectedCommerceId]
  );

  const selectedCredential = useMemo(() => {
    if (!selectedCommerce) return null;
    return (
      credentials.credentials.find(
        (item) =>
          item.negocioId === selectedCommerce.negocioId &&
          item.sucursalId === selectedCommerce.sucursalId &&
          item.isActive
      ) ?? null
    );
  }, [credentials.credentials, selectedCommerce]);

  const selectedCredentialPoints =
    selectedCommerce && selectedCredential ? selectedCredential.points : null;

  const isRefreshing =
    profile.isRefreshing ||
    credentials.isRefreshing ||
    coupons.isRefreshing ||
    birthdayCoupons.isRefreshing ||
    explore.isRefreshing ||
    homeFeed.isRefreshing;

  function openCommerce(negocioId: number, sucursalId: number) {
    router.push({
      pathname: '/(cliente)/comercios/[commerceId]',
      params: {
        commerceId: buildCommerceRouteId({ negocioId, sucursalId }),
      },
    });
  }

  function resolveGenerationState(
    product: ProductListItemViewModel,
    credential: ClienteCredentialViewModel | null
  ) {
    return getProductCouponGenerationState({
      product,
      credential,
      isOffline: network.isOffline,
    });
  }

  async function handleGenerateProduct(product: {
    id: string;
    negocioId: number;
    sucursalId: number;
  }) {
    if (product.negocioId <= 0 || product.sucursalId <= 0) return;

    const key = productKey(product);
    setGeneratingProductId(key);
    try {
      requireOnlineForSensitiveAction(network);
      const numericId = Number(product.id);
      if (!Number.isInteger(numericId)) {
        throw new Error('No pudimos identificar el producto para generar el cupón.');
      }
      const result = await generateCoupon.mutateAsync({
        pro_id: numericId,
        neg_id: product.negocioId,
        suc_id: product.sucursalId,
      });
      setGeneratedProductCode(key, result.code);
      await Promise.all([credentials.refetch(), coupons.refetch(), homeFeed.refetch()]);
      overlay.result({
        ...RESULT_PRESETS.couponGenerated,
        code: result.code,
        onPrimary: () => router.push('/(cliente)/(tabs)/cupones'),
        secondaryLabel: 'Listo',
      });
    } catch (error) {
      overlay.result({
        variant: 'error',
        title: 'No se pudo generar',
        message: error instanceof Error ? error.message : 'Intentá de nuevo en unos minutos.',
        primaryLabel: 'Entendido',
      });
    } finally {
      setGeneratingProductId(null);
    }
  }

  async function refreshHome() {
    await Promise.allSettled([
      profile.refetch(),
      credentials.refetch(),
      coupons.refetch(),
      birthdayCoupons.refetch(),
      explore.refetch(),
      homeFeed.refetch(),
    ]);
  }

  return (
    <Screen
      scroll
      stickyHeaderIndices={[0]}
      scrollEventThrottle={16}
      adjustContentInset={false}
      nestedScrollEnabled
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
          onRefresh={() => void refreshHome()}
        />
      }
    >
      <HomeHero
        scrollY={scrollY}
        firstName={profile.profile?.firstName ?? ''}
        username={profile.profile?.username}
        clientId={profile.profile?.clientId}
        initials={profile.profile?.initials}
        commercePoints={selectedCredentialPoints}
        commerces={explore.commerces}
        selectedCommerceId={selectedCommerceId}
        ownCommerceCount={credentials.credentials.length}
        birthdayCoupons={birthdayCoupons.coupons}
        isBirthdayLoading={birthdayCoupons.isInitialLoading}
        isBirthdayError={Boolean(birthdayCoupons.errorMessage)}
        onBirthdayRetry={() => void birthdayCoupons.refetch()}
        onProfilePress={() => router.push('/(cliente)/(tabs)/perfil')}
        onCommercePress={(commerce) => {
          setSelectedCommerceId(commerce.id);
          openCommerce(commerce.negocioId, commerce.sucursalId);
        }}
        onExplorePress={() => router.push('/(cliente)/(tabs)/explorar')}
      />

      <Stack gap="xl" style={{ paddingTop: 12 }}>
        <HomeSection
          title="Tus cupones"
          actionLabel="Ver todos"
          onAction={() => router.push('/(cliente)/(tabs)/cupones')}
        >
          <AsyncSection
            isLoading={coupons.isInitialLoading}
            isEmpty={coupons.coupons.length === 0}
            errorMessage={coupons.errorMessage}
            errorTitle="No pudimos cargar cupones"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={network.isOffline ? undefined : async () => { await coupons.refetch(); }}
            skeleton={
              <RepeatSkeleton
                count={3}
                renderItem={() => <CouponTicketSkeleton compact />}
              />
            }
            empty={
              <HomeFallbackCard
                title="Descubrí beneficios y generá tu primer cupón"
                icon="ticket-outline"
                onPress={() => router.push('/(cliente)/(tabs)/explorar')}
              />
            }
          >
            {coupons.coupons.slice(0, 6).map((coupon) => (
              <ClienteCouponCard key={coupon.id} coupon={coupon} status="active" compact />
            ))}
          </AsyncSection>
        </HomeSection>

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
              await Promise.all([coupons.refetch(), homeFeed.refetch()]);
              overlay.result({
                ...buildPointsAddedResult(result),
                onPrimary: () => router.push('/(cliente)/(tabs)/cupones'),
              });
            } catch (error) {
              setPointsCodeError(
                error instanceof Error ? error.message : 'No se pudo sumar puntos con este código.'
              );
            }
          }}
        />

        <HomeFeedSections
          sections={homeFeed.sections}
          credentials={credentials.credentials}
          isOffline={network.isOffline}
          isInitialLoading={homeFeed.isInitialLoading}
          hasFatalError={homeFeed.hasFatalError}
          errorMessage={homeFeed.errorMessage}
          generatingProductId={generatingProductId}
          generatedProducts={generatedProducts}
          isGeneratePending={generateCoupon.isPending}
          productKey={productKey}
          canGenerate={resolveGenerationState}
          onRetry={() => void homeFeed.refetch()}
          onExplore={() => router.push('/(cliente)/(tabs)/explorar')}
          onOpenCommerce={openCommerce}
          onGenerate={handleGenerateProduct}
          onViewCoupons={() => router.push('/(cliente)/(tabs)/cupones')}
        />
      </Stack>
    </Screen>
  );
}
