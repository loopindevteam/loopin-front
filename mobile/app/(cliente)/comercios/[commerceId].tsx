import {
  AppIcon,
  AppText,
  AsyncSection,
  Card,
  ClienteHeroHeader,
  RepeatSkeleton,
  Screen,
  SectionEmptyCard,
  Stack,
  VisualCardSkeleton,
} from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { PromotionCard } from '@/features/commerce/PromotionCard';
import { openCommerceMap } from '@/features/commerce/openCommerceMap';
import { parseCommerceRouteId } from '@/features/commerce/commerceRoute';
import { ProductCouponGenerationCard } from '@/features/coupons/ProductCouponGenerationCard';
import { useTemporaryGeneratedCodes } from '@/features/coupons/useTemporaryGeneratedCodes';
import {
  useClienteCredentials,
  useCommerceDetail,
  useCreateClienteCredential,
  useGenerateClienteCoupon,
} from '@/hooks/cliente';
import { useNavigateBack } from '@/navigation/useNavigateBack';
import { requireOnlineForSensitiveAction, useNetworkStatus } from '@/network';
import { colors, radius, spacing } from '@/theme/tokens';
import { RESULT_PRESETS } from '@/components/modals/resultPresets';
import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Animated, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

const EXPLORAR_FALLBACK = '/(cliente)/(tabs)/explorar' as const;

export default function CommerceDetailScreen() {
  const params = useLocalSearchParams<{ commerceId?: string }>();
  const routeParams = parseCommerceRouteId(params.commerceId);

  if (!routeParams) {
    return <Redirect href="/(cliente)/(tabs)/explorar" />;
  }

  return <CommerceDetailContent {...routeParams} />;
}

function CommerceDetailContent({
  negocioId,
  sucursalId,
}: {
  negocioId: number;
  sucursalId: number;
}) {
  const network = useNetworkStatus();
  const router = useRouter();
  const overlay = useOverlay();
  const detail = useCommerceDetail({ negocioId, sucursalId });
  const commerceColor = detail.commerce?.color ?? colors.primary;
  const credentials = useClienteCredentials();
  const createCredential = useCreateClienteCredential();
  const generateCoupon = useGenerateClienteCoupon();
  const [couponActionError, setCouponActionError] = useState<{
    productId: string;
    message: string;
  } | null>(null);
  const { codes: generatedCoupons, setTemporaryCode: setGeneratedCouponCode } =
    useTemporaryGeneratedCodes();
  const [generatingProductId, setGeneratingProductId] = useState<string | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;
  const goBack = useNavigateBack(EXPLORAR_FALLBACK);

  const existingCredential = useMemo(
    () =>
      credentials.credentials.find(
        (credential) =>
          credential.negocioId === negocioId &&
          credential.sucursalId === sucursalId &&
          credential.isActive
      ) ?? null,
    [credentials.credentials, negocioId, sucursalId]
  );

  const hasAddress = Boolean(detail.commerce?.address);

  function handleEnrollPress() {
    if (existingCredential) {
      router.push(`/(cliente)/credenciales/${existingCredential.id}`);
      return;
    }

    overlay.confirm({
      title: 'Adherirte a este comercio',
      message: 'Vas a crear tu credencial para sumar puntos y canjear beneficios acá.',
      confirmLabel: 'Adherirme',
      onConfirm: async () => {
        try {
          requireOnlineForSensitiveAction(network);
          await createCredential.mutateAsync({
            neg_id: negocioId,
            suc_id: sucursalId,
          });
          await credentials.refetch();
          overlay.result({
            variant: 'success',
            title: '¡Listo!',
            message: 'Ya estás adherido a este comercio. Podés sumar puntos y generar cupones.',
            primaryLabel: 'Continuar',
          });
        } catch (error) {
          overlay.result({
            variant: 'error',
            title: 'No se pudo adherir',
            message: error instanceof Error ? error.message : 'Intentá de nuevo en unos minutos.',
            primaryLabel: 'Entendido',
          });
        }
      },
    });
  }

  function handleOpenMap() {
    if (!detail.commerce?.address) return;
    void openCommerceMap(detail.commerce.name, detail.commerce.address).catch(() => {
      overlay.result({
        variant: 'error',
        title: 'No pudimos abrir el mapa',
        message: 'Copiá la dirección e intentá nuevamente.',
        primaryLabel: 'Entendido',
      });
    });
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
          refreshing={detail.isRefreshing || credentials.isRefreshing}
          tintColor={commerceColor}
          progressViewOffset={96}
          onRefresh={() => void Promise.all([detail.refetch(), credentials.refetch()])}
        />
      }
    >
      <ClienteHeroHeader
        scrollY={scrollY}
        showBack
        onBack={goBack}
        fallbackIcon="storefront"
        identityImage={detail.commerce?.imageUrl}
        eyebrow={detail.commerce?.rubroName ?? 'Comercio'}
        title={detail.commerce?.name ?? 'Comercio'}
        subtitle={detail.commerce?.address}
        accentColor={commerceColor}
        rightIcon={existingCredential ? 'heart' : 'heart-outline'}
        rightCount={existingCredential ? existingCredential.points : undefined}
        rightCountSuffix=" pts"
        rightLabel={
          existingCredential
            ? undefined
            : createCredential.isPending
              ? 'Adhiriendo…'
              : 'Adherirme'
        }
        onRightPress={handleEnrollPress}
        onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
        expandedContent={
          hasAddress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir mapa"
              onPress={handleOpenMap}
              style={[styles.mapPreview, { backgroundColor: commerceColor }]}
            >
              <View style={styles.mapIcon}>
                <AppIcon color={commerceColor} name="map" size={22} />
              </View>
              <Stack gap="xs" style={styles.mapCopy}>
                <AppText variant="captionMedium" style={styles.mapTitle}>
                  Cómo llegar
                </AppText>
                <AppText variant="caption" numberOfLines={2} style={styles.mapAddress}>
                  {detail.commerce?.address}
                </AppText>
              </Stack>
              <AppIcon color={colors.surface} name="navigate" size={18} />
            </Pressable>
          ) : undefined
        }
      />

      <Stack gap="lg" style={{ paddingTop: 12 }}>
        {!detail.commerce ? (
          <Card>
            <AppText muted>No encontramos la información de este comercio.</AppText>
          </Card>
        ) : null}

        <Stack gap="md">
          <SectionHeader
            title="Promociones"
            count={detail.isPromotionsLoading ? null : detail.promotions.length}
          />
          <AsyncSection
            isLoading={detail.isPromotionsLoading}
            isEmpty={detail.promotions.length === 0}
            errorMessage={detail.promotionsErrorMessage}
            errorTitle="No pudimos cargar promociones"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={network.isOffline ? undefined : async () => { await detail.refetch(); }}
            skeleton={
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.track}
              >
                <RepeatSkeleton
                  count={3}
                  renderItem={() => <VisualCardSkeleton layout="offer" />}
                />
              </ScrollView>
            }
            empty={
              <SectionEmptyCard
                fullWidth
                title="Este comercio no tiene promociones activas por ahora"
                icon="pricetag-outline"
                onPress={goBack}
              />
            }
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.track}
            >
              {detail.promotions.map((promotion) => (
                <PromotionCard
                  key={promotion.id}
                  promotion={promotion}
                  accentColor={commerceColor}
                />
              ))}
            </ScrollView>
          </AsyncSection>
        </Stack>

        <Stack gap="md">
          <SectionHeader
            title="Productos"
            count={detail.isProductsLoading ? null : detail.products.length}
          />
          <AsyncSection
            isLoading={detail.isProductsLoading}
            isEmpty={detail.products.length === 0}
            errorMessage={detail.productsErrorMessage}
            errorTitle="No pudimos cargar productos"
            errorActionLabel={network.isOffline ? undefined : 'Reintentar'}
            onErrorAction={network.isOffline ? undefined : async () => { await detail.refetch(); }}
            skeleton={
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.track}
              >
                <RepeatSkeleton count={3} renderItem={() => <VisualCardSkeleton />} />
              </ScrollView>
            }
            empty={
              <SectionEmptyCard
                fullWidth
                title="Este comercio no tiene productos publicados disponibles"
                icon="fast-food-outline"
                onPress={goBack}
              />
            }
          >
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.track}
            >
              {detail.products.map((product) => (
                <ProductCouponGenerationCard
                  key={product.id}
                  compact
                  product={product}
                  accentColor={commerceColor}
                  credential={existingCredential}
                  isOffline={network.isOffline}
                  isGenerating={generateCoupon.isPending && generatingProductId === product.id}
                  generatedCode={generatedCoupons[product.id] ?? null}
                  errorMessage={
                    couponActionError?.productId === product.id ? couponActionError.message : null
                  }
                  onViewGeneratedCoupon={() => router.push('/(cliente)/(tabs)/cupones')}
                  onConfirm={async () => {
                    setCouponActionError(null);
                    setGeneratingProductId(product.id);
                    try {
                      requireOnlineForSensitiveAction(network);
                      const productId = Number(product.id);
                      if (!Number.isInteger(productId)) {
                        throw new Error('No pudimos identificar el producto para generar el cupón.');
                      }

                      const result = await generateCoupon.mutateAsync({
                        pro_id: productId,
                        neg_id: negocioId,
                        suc_id: sucursalId,
                      });

                      setGeneratedCouponCode(product.id, result.code);
                      await credentials.refetch();
                      overlay.result({
                        ...RESULT_PRESETS.couponGenerated,
                        code: result.code,
                        onPrimary: () => router.push('/(cliente)/(tabs)/cupones'),
                        secondaryLabel: 'Listo',
                      });
                    } catch (error) {
                      const message =
                        error instanceof Error ? error.message : 'No se pudo generar el cupón.';
                      setCouponActionError({ productId: product.id, message });
                      overlay.result({
                        variant: 'error',
                        title: 'No se pudo generar',
                        message,
                        primaryLabel: 'Entendido',
                      });
                    } finally {
                      setGeneratingProductId(null);
                    }
                  }}
                />
              ))}
            </ScrollView>
          </AsyncSection>
        </Stack>
      </Stack>
    </Screen>
  );
}

function SectionHeader({ title, count }: { title: string; count: number | null }) {
  return (
    <Stack gap="xs">
      <AppText variant="subtitle">{title}</AppText>
      {count != null ? (
        <AppText variant="caption" muted>
          {count} disponibles
        </AppText>
      ) : null}
    </Stack>
  );
}

const styles = StyleSheet.create({
  track: {
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  mapPreview: {
    alignItems: 'center',
    borderRadius: radius.lg,
    flexDirection: 'row',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  mapIcon: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  mapCopy: {
    flex: 1,
    minWidth: 0,
  },
  mapTitle: {
    color: colors.surface,
  },
  mapAddress: {
    color: '#EEEAFE',
  },
});
