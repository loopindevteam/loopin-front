import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Alert, Animated, Pressable, RefreshControl, StyleSheet, View } from 'react-native';
import {
  AppIcon,
  AppText,
  Card,
  ClienteHeroHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  Stack,
} from '@/components/ui';
import { PromotionCard } from '@/features/commerce/PromotionCard';
import { openCommerceMap } from '@/features/commerce/openCommerceMap';
import { parseCommerceRouteId } from '@/features/commerce/commerceRoute';
import { ProductCouponGenerationCard } from '@/features/coupons/ProductCouponGenerationCard';
import {
  useClienteCredentials,
  useCommerceDetail,
  useCreateClienteCredential,
  useGenerateClienteCoupon,
} from '@/hooks/cliente';
import { goBackOrReplace } from '@/navigation/goBackOrReplace';
import { requireOnlineForSensitiveAction, useNetworkStatus } from '@/network';
import { colors, radius, spacing } from '@/theme/tokens';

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
  const detail = useCommerceDetail({ negocioId, sucursalId });
  const credentials = useClienteCredentials();
  const createCredential = useCreateClienteCredential();
  const generateCoupon = useGenerateClienteCoupon();
  const [couponActionError, setCouponActionError] = useState<{
    productId: string;
    message: string;
  } | null>(null);
  const [generatedCoupon, setGeneratedCoupon] = useState<{
    productId: string;
    code: string;
  } | null>(null);
  const [generatingProductId, setGeneratingProductId] = useState<string | null>(null);
  const scrollY = useRef(new Animated.Value(0)).current;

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

  function handleEnroll() {
    if (existingCredential) {
      router.push(`/(cliente)/credenciales/${existingCredential.id}`);
      return;
    }

    Alert.alert(
      'Adherirte a este comercio',
      'Vas a crear tu credencial para sumar puntos y canjear beneficios acá.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Adherirme',
          onPress: () => {
            void (async () => {
              try {
                requireOnlineForSensitiveAction(network);
                await createCredential.mutateAsync({
                  neg_id: negocioId,
                  suc_id: sucursalId,
                });
                await credentials.refetch();
              } catch (error) {
                Alert.alert(
                  'No se pudo adherir',
                  error instanceof Error ? error.message : 'Intentá de nuevo en unos minutos.'
                );
              }
            })();
          },
        },
      ]
    );
  }

  function handleOpenMap() {
    if (!detail.commerce?.address) return;
    void openCommerceMap(detail.commerce.name, detail.commerce.address);
  }

  if (detail.isInitialLoading && !detail.hasCachedData) {
    return (
      <Screen>
        <LoadingState message="Cargando comercio..." />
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
          refreshing={detail.isRefreshing || credentials.isRefreshing}
          tintColor={colors.primary}
          onRefresh={() => void Promise.all([detail.refetch(), credentials.refetch()])}
        />
      }
    >
      <ClienteHeroHeader
        scrollY={scrollY}
        showBack
        onBack={() => goBackOrReplace(router, EXPLORAR_FALLBACK)}
        fallbackIcon="storefront"
        identityImage={detail.commerce?.imageUrl}
        eyebrow={detail.commerce?.rubroName ?? 'Comercio'}
        title={detail.commerce?.name ?? 'Comercio'}
        subtitle={detail.commerce?.address}
        rightIcon={existingCredential ? 'heart' : 'heart-outline'}
        rightLabel={existingCredential ? existingCredential.pointsLabel : undefined}
        onRightPress={existingCredential ? () => router.push(`/(cliente)/credenciales/${existingCredential.id}`) : undefined}
        onIdentityPress={() => router.push('/(cliente)/(tabs)/perfil')}
        primaryAction={
          !existingCredential
            ? {
                icon: 'heart-outline',
                label: createCredential.isPending ? 'Adhiriendo…' : 'Adherirme',
                onPress: handleEnroll,
              }
            : undefined
        }
        expandedContent={
          hasAddress ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir mapa"
              onPress={handleOpenMap}
              style={styles.mapPreview}
            >
              <View style={styles.mapIcon}>
                <AppIcon color={colors.primary} name="map" size={22} />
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

      <Stack gap="lg" style={{ paddingTop: 24 }}>
        {network.isOffline && detail.hasCachedData ? (
          <NetworkNotice mode="offline-cache" />
        ) : null}

        {!detail.commerce ? (
          <Card>
            <AppText muted>No encontramos la información de este comercio.</AppText>
          </Card>
        ) : null}

        <Stack gap="md">
          <SectionHeader title="Promociones" count={detail.promotions.length} />
          {detail.promotionsErrorMessage ? (
            <ErrorState
              title="No pudimos cargar promociones"
              message={detail.promotionsErrorMessage}
              actionLabel={network.isOffline ? undefined : 'Reintentar'}
              onAction={
                network.isOffline
                  ? undefined
                  : async () => {
                      await detail.refetch();
                    }
              }
            />
          ) : null}
          {!detail.promotionsErrorMessage && detail.promotions.length === 0 ? (
            <EmptyState
              title="Sin promociones"
              message="Este comercio no tiene promociones activas por ahora."
            />
          ) : null}
          {detail.promotions.map((promotion) => (
            <PromotionCard key={promotion.id} promotion={promotion} />
          ))}
        </Stack>

        <Stack gap="md">
          <SectionHeader title="Productos" count={detail.products.length} />
          {detail.productsErrorMessage ? (
            <ErrorState
              title="No pudimos cargar productos"
              message={detail.productsErrorMessage}
              actionLabel={network.isOffline ? undefined : 'Reintentar'}
              onAction={
                network.isOffline
                  ? undefined
                  : async () => {
                      await detail.refetch();
                    }
              }
            />
          ) : null}
          {!detail.productsErrorMessage && detail.products.length === 0 ? (
            <EmptyState
              title="Sin productos"
              message="Este comercio no tiene productos publicados disponibles."
            />
          ) : null}
          {detail.products.map((product) => (
            <ProductCouponGenerationCard
              key={product.id}
              product={product}
              credential={existingCredential}
              isOffline={network.isOffline}
              isGenerating={generateCoupon.isPending && generatingProductId === product.id}
              generatedCode={generatedCoupon?.productId === product.id ? generatedCoupon.code : null}
              errorMessage={couponActionError?.productId === product.id ? couponActionError.message : null}
              onViewGeneratedCoupon={() => router.push('/(cliente)/(tabs)/cupones')}
              onConfirm={async () => {
                setCouponActionError(null);
                setGeneratedCoupon(null);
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

                  setGeneratedCoupon({
                    productId: product.id,
                    code: result.code,
                  });
                  await Promise.all([credentials.refetch(), detail.refetch()]);
                } catch (error) {
                  setCouponActionError({
                    productId: product.id,
                    message: error instanceof Error ? error.message : 'No se pudo generar el cupón.',
                  });
                } finally {
                  setGeneratingProductId(null);
                }
              }}
            />
          ))}
        </Stack>
      </Stack>
    </Screen>
  );
}

function SectionHeader({ title, count }: { title: string; count: number }) {
  return (
    <Stack gap="xs">
      <AppText variant="subtitle">{title}</AppText>
      <AppText variant="caption" muted>
        {count} disponibles
      </AppText>
    </Stack>
  );
}

const styles = StyleSheet.create({
  mapPreview: {
    alignItems: 'center',
    backgroundColor: '#6A50E8',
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

