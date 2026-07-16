import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useRef, useState } from 'react';
import { Alert, Animated, RefreshControl, View } from 'react-native';
import {
  Card,
  ClienteHeroHeader,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  Stack,
  AppText,
} from '@/components/ui';
import { PromotionCard } from '@/features/commerce/PromotionCard';
import { CommerceLocationCard } from '@/features/commerce/CommerceLocationCard';
import { openCommerceMap } from '@/features/commerce/openCommerceMap';
import { parseCommerceRouteId } from '@/features/commerce/commerceRoute';
import { ProductCouponGenerationCard } from '@/features/coupons/ProductCouponGenerationCard';
import { CredentialEnrollmentCard } from '@/features/credentials/CredentialEnrollmentCard';
import {
  useClienteCredentials,
  useCommerceDetail,
  useCreateClienteCredential,
  useGenerateClienteCoupon,
} from '@/hooks/cliente';
import { goBackOrReplace } from '@/navigation/goBackOrReplace';
import { requireOnlineForSensitiveAction, useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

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
  const [isConfirmingCredential, setIsConfirmingCredential] = useState(false);
  const [credentialActionError, setCredentialActionError] = useState<string | null>(null);
  const [credentialSuccessMessage, setCredentialSuccessMessage] = useState<string | null>(null);
  const [confirmingProductId, setConfirmingProductId] = useState<string | null>(null);
  const [couponActionError, setCouponActionError] = useState<{
    productId: string;
    message: string;
  } | null>(null);
  const [generatedCoupon, setGeneratedCoupon] = useState<{
    productId: string;
    code: string;
  } | null>(null);
  const [highlightEnrollment, setHighlightEnrollment] = useState(false);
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

  function handleCredentialAction() {
    if (existingCredential) {
      router.push(`/(cliente)/credenciales/${existingCredential.id}`);
      return;
    }
    setHighlightEnrollment(true);
    Alert.alert(
      'Sumate a este comercio',
      'Adherite con tu credencial más abajo para canjear beneficios acá.'
    );
  }

  if (detail.isInitialLoading && !detail.hasCachedData) {
    return (
      <Screen>
        <LoadingState message="Cargando comercio..." />
      </Screen>
    );
  }

  const hasAddress = Boolean(detail.commerce?.address);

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
        rightLabel={existingCredential ? existingCredential.pointsLabel : 'Sumate'}
        onRightPress={handleCredentialAction}
        primaryAction={
          hasAddress
            ? {
                icon: 'map-outline',
                label: 'Mapa',
                onPress: () => {
                  if (!detail.commerce?.address) return;
                  void openCommerceMap(detail.commerce.name, detail.commerce.address);
                },
              }
            : undefined
        }
        secondaryActions={[
          {
            icon: 'card-outline',
            label: existingCredential ? 'Credencial' : 'Adherirme',
            onPress: handleCredentialAction,
          },
        ]}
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

        {detail.commerce?.address ? (
          <CommerceLocationCard
            address={detail.commerce.address}
            businessName={detail.commerce.name}
            phone={detail.commerce.phone}
          />
        ) : null}

        <View
          style={
            highlightEnrollment
              ? { borderColor: colors.primary, borderRadius: 16, borderWidth: 2 }
              : undefined
          }
        >
          <CredentialEnrollmentCard
            existingCredential={existingCredential}
            isOffline={network.isOffline}
            isConfirming={isConfirmingCredential}
            isCreating={createCredential.isPending}
            errorMessage={
              credentialActionError ??
              (createCredential.error instanceof Error ? createCredential.error.message : null)
            }
            successMessage={credentialSuccessMessage}
            onStartConfirm={() => {
              setHighlightEnrollment(false);
              setCredentialActionError(null);
              setCredentialSuccessMessage(null);
              setIsConfirmingCredential(true);
            }}
            onCancelConfirm={() => setIsConfirmingCredential(false)}
            onConfirm={async () => {
              setCredentialActionError(null);
              setCredentialSuccessMessage(null);
              try {
                requireOnlineForSensitiveAction(network);
                const response = await createCredential.mutateAsync({
                  neg_id: negocioId,
                  suc_id: sucursalId,
                });
                await credentials.refetch();
                setCredentialSuccessMessage(response.mensaje ?? 'Adhesión activada correctamente.');
                setIsConfirmingCredential(false);
                setHighlightEnrollment(false);
              } catch (error) {
                setCredentialActionError(
                  error instanceof Error ? error.message : 'No se pudo crear la credencial.'
                );
              }
            }}
          />
        </View>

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
              isConfirming={confirmingProductId === product.id}
              isGenerating={generateCoupon.isPending && confirmingProductId === product.id}
              generatedCode={generatedCoupon?.productId === product.id ? generatedCoupon.code : null}
              errorMessage={couponActionError?.productId === product.id ? couponActionError.message : null}
              onStartConfirm={() => {
                setCouponActionError(null);
                setGeneratedCoupon(null);
                setConfirmingProductId(product.id);
              }}
              onCancelConfirm={() => setConfirmingProductId(null)}
              onViewGeneratedCoupon={() => router.navigate('/(cliente)/(tabs)/cupones')}
              onConfirm={async () => {
                setCouponActionError(null);
                setGeneratedCoupon(null);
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
                  setConfirmingProductId(null);
                  await Promise.all([credentials.refetch(), detail.refetch()]);
                } catch (error) {
                  setCouponActionError({
                    productId: product.id,
                    message: error instanceof Error ? error.message : 'No se pudo generar el cupón.',
                  });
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
