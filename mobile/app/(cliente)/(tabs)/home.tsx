import { useMemo, useRef, useState } from 'react';
import { Animated, RefreshControl, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import {
  AsyncSection,
  CouponTicketSkeleton,
  RepeatSkeleton,
  Screen,
  Stack,
  VisualCardSkeleton,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { RESULT_PRESETS } from '@/components/modals/resultPresets';
import { HomeBirthdayCard } from '@/features/home/HomeCards';
import { HomeProductRail } from '@/features/home/HomeProductRail';
import { PromotionCard } from '@/features/commerce/PromotionCard';
import { buildCommerceRouteId } from '@/features/commerce/commerceRoute';
import { HomeHero } from '@/features/home/HomeHero';
import { HomeFallbackCard, HomeSection } from '@/features/home/HomeSection';
import { CouponTicketCard } from '@/features/coupons/CouponTicketCard';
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
  useHomeCatalog,
} from '@/hooks/cliente';
import { requireOnlineForSensitiveAction, useNetworkStatus } from '@/network';
import { colors, spacing } from '@/theme/tokens';

export default function ClienteHomeScreen() {
  const router = useRouter();
  const overlay = useOverlay();
  const network = useNetworkStatus();
  const profile = useClienteProfile();
  const credentials = useClienteCredentials();
  const coupons = useClienteCoupons(1);
  const birthdayCoupons = useBirthdayCoupons();
  const explore = useExploreCommerces();
  const generateCoupon = useGenerateClienteCoupon();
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

  const catalog = useHomeCatalog({
    selectedNegocioId: selectedCommerce?.negocioId ?? null,
    selectedSucursalId: selectedCommerce?.sucursalId ?? null,
  });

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
    catalog.isRefreshing;

  function openCommerce(negocioId: number, sucursalId: number) {
    router.push({
      pathname: '/(cliente)/comercios/[commerceId]',
      params: {
        commerceId: buildCommerceRouteId({ negocioId, sucursalId }),
      },
    });
  }

  function openSelectedCommerce() {
    if (!selectedCommerce) {
      router.push('/(cliente)/(tabs)/explorar');
      return;
    }
    openCommerce(selectedCommerce.negocioId, selectedCommerce.sucursalId);
  }

  function openProductCommerce(product: { negocioId: number; sucursalId: number }) {
    if (product.negocioId > 0 && product.sucursalId > 0) {
      openCommerce(product.negocioId, product.sucursalId);
      return;
    }
    openSelectedCommerce();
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
      await Promise.all([credentials.refetch(), coupons.refetch()]);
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
      catalog.refetch(),
    ]);
  }

  const productsActionLabel = selectedCommerce ? 'Ver comercio' : 'Explorar';
  const productRailProps = {
    credentials: credentials.credentials,
    isOffline: network.isOffline,
    generatingProductId,
    generatedProducts,
    isGeneratePending: generateCoupon.isPending,
    productKey,
    canGenerate: resolveGenerationState,
    onPressProduct: openProductCommerce,
    onGenerate: handleGenerateProduct,
    onViewCoupons: () => router.push('/(cliente)/(tabs)/cupones'),
  };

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
        photoUrl={profile.profile?.photoUrl}
        commercePoints={selectedCredentialPoints}
        commerces={explore.commerces}
        selectedCommerceId={selectedCommerceId}
        onProfilePress={() => router.push('/(cliente)/(tabs)/perfil')}
        onCommercePress={(commerce) =>
          setSelectedCommerceId((current) => (current === commerce.id ? null : commerce.id))
        }
      />

      <Stack gap="xl" style={{ paddingTop: 12 }}>
        <HomeSection
          title="Regalos de cumpleaños"
          actionLabel="Ver regalos"
          onAction={() => router.push('/(cliente)/(tabs)/cupones')}
        >
          <AsyncSection
            isLoading={birthdayCoupons.isInitialLoading}
            isEmpty={birthdayCoupons.coupons.length === 0}
            errorMessage={birthdayCoupons.errorMessage}
            errorTitle="No pudimos cargar regalos"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={network.isOffline ? undefined : async () => { await birthdayCoupons.refetch(); }}
            skeleton={
              <RepeatSkeleton
                count={3}
                renderItem={() => <CouponTicketSkeleton compact />}
              />
            }
            empty={
              <HomeFallbackCard
                title="Guardamos algo especial para tu mes"
                icon="gift-outline"
                onPress={() => router.push('/(cliente)/(tabs)/perfil')}
              />
            }
          >
            {birthdayCoupons.coupons.slice(0, 6).map((coupon) => (
              <HomeBirthdayCard
                key={coupon.id}
                coupon={coupon}
                onPress={() => router.push('/(cliente)/(tabs)/cupones')}
              />
            ))}
          </AsyncSection>
        </HomeSection>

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
              <CouponTicketCard
                key={coupon.id}
                compact
                productName={coupon.productName}
                branchName={coupon.branchName}
                code={coupon.code}
                points={coupon.points}
                status="active"
              />
            ))}
          </AsyncSection>
        </HomeSection>

        <HomeSection
          title="Productos"
          actionLabel={productsActionLabel}
          onAction={openSelectedCommerce}
          horizontalScroll={false}
        >
          <AsyncSection
            isLoading={catalog.isProductsLoading}
            isEmpty={catalog.products.length === 0}
            errorMessage={catalog.productsErrorMessage}
            errorTitle="No pudimos cargar productos"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={network.isOffline ? undefined : async () => { await catalog.refetch(); }}
            skeleton={
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.track}
              >
                <RepeatSkeleton count={4} renderItem={() => <VisualCardSkeleton />} />
              </ScrollView>
            }
            empty={
              <HomeFallbackCard
                title="Explorá productos de comercios cerca tuyo"
                icon="compass-outline"
                onPress={() => router.push('/(cliente)/(tabs)/explorar')}
              />
            }
          >
            <HomeProductRail
              {...productRailProps}
              products={catalog.products}
              hasNextPage={catalog.hasNextProducts}
              isFetchingNextPage={catalog.isFetchingNextProducts}
              onEndReached={() => {
                void catalog.fetchNextProducts();
              }}
            />
          </AsyncSection>
        </HomeSection>

        {catalog.easyRedeemProducts.length > 0 ? (
          <HomeSection
            title="Canjeá fácil"
            actionLabel={productsActionLabel}
            onAction={openSelectedCommerce}
            horizontalScroll={false}
          >
            <HomeProductRail
              {...productRailProps}
              products={catalog.easyRedeemProducts}
            />
          </HomeSection>
        ) : null}

        <HomeSection
          title="Ofertas para vos"
          actionLabel={selectedCommerce ? 'Ver comercio' : 'Ver más'}
          onAction={openSelectedCommerce}
        >
          <AsyncSection
            isLoading={catalog.isPromotionsLoading}
            isEmpty={catalog.promotions.length === 0}
            errorMessage={catalog.promotionsErrorMessage}
            errorTitle="No pudimos cargar ofertas"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={network.isOffline ? undefined : async () => { await catalog.refetch(); }}
            skeleton={
              <RepeatSkeleton
                count={4}
                renderItem={() => <VisualCardSkeleton layout="offer" />}
              />
            }
            empty={
              <HomeFallbackCard
                title="Nuevas ofertas aparecen todos los días"
                icon="sparkles-outline"
                onPress={() => router.push('/(cliente)/(tabs)/explorar')}
              />
            }
          >
            {catalog.promotions.map((offer) => (
              <PromotionCard
                key={offer.id}
                promotion={offer}
                onOpenCommerce={(promotion) => {
                  if (promotion.negocioId != null && promotion.sucursalId != null) {
                    openCommerce(promotion.negocioId, promotion.sucursalId);
                  }
                }}
              />
            ))}
          </AsyncSection>
        </HomeSection>
      </Stack>
    </Screen>
  );
}

const styles = StyleSheet.create({
  track: { gap: spacing.md, paddingRight: spacing.lg },
});
