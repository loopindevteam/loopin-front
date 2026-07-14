import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { RefreshControl } from 'react-native';
import {
  Badge,
  Button,
  Card,
  Divider,
  EmptyState,
  ErrorState,
  LoadingState,
  NetworkNotice,
  Screen,
  ScreenHeader,
  Stack,
  AppText,
} from '@/components/ui';
import { PromotionCard } from '@/features/commerce/PromotionCard';
import { parseCommerceRouteId } from '@/features/commerce/commerceRoute';
import { ProductCouponGenerationCard } from '@/features/coupons/ProductCouponGenerationCard';
import { CredentialEnrollmentCard } from '@/features/credentials/CredentialEnrollmentCard';
import {
  useClienteCredentials,
  useCommerceDetail,
  useCreateClienteCredential,
  useGenerateClienteCoupon,
} from '@/hooks/cliente';
import { requireOnlineForSensitiveAction, useNetworkStatus } from '@/network';
import { colors } from '@/theme/tokens';

export default function CommerceDetailScreen() {
  const params = useLocalSearchParams<{ commerceId?: string }>();
  const routeParams = parseCommerceRouteId(params.commerceId);

  if (!routeParams) {
    return <Redirect href="/(cliente)/explorar" />;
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
      refreshControl={
        <RefreshControl
          refreshing={detail.isRefreshing || credentials.isRefreshing}
          tintColor={colors.primary}
          onRefresh={() => void Promise.all([detail.refetch(), credentials.refetch()])}
        />
      }
    >
      <Stack gap="lg">
        <ScreenHeader
          eyebrow={detail.commerce?.rubroName ?? 'Comercio'}
          title={detail.commerce?.name ?? 'Detalle del comercio'}
          description={detail.commerce?.address ?? 'Productos y promociones disponibles.'}
        />

        {network.isOffline && detail.hasCachedData ? (
          <NetworkNotice mode="offline-cache" />
        ) : null}

        {detail.commerce ? (
          <Card elevated>
            <Stack gap="sm">
              <Badge tone="primary">{detail.commerce.rubroName}</Badge>
              <AppText variant="subtitle">{detail.commerce.name}</AppText>
              {detail.commerce.address ? <AppText muted>{detail.commerce.address}</AppText> : null}
              {detail.commerce.phone ? (
                <AppText variant="caption" muted>
                  Tel. {detail.commerce.phone}
                </AppText>
              ) : null}
            </Stack>
          </Card>
        ) : (
          <Card>
            <AppText muted>
              No encontramos el comercio en el listado cacheado. Igual intentamos cargar productos y promociones por ID.
            </AppText>
          </Card>
        )}

        <Card>
          <AppText muted>
            Generar cupones, canjes y redenciones requiere conexión real. La entrega del producto se confirma en el comercio con el código generado.
          </AppText>
        </Card>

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
            } catch (error) {
              setCredentialActionError(
                error instanceof Error ? error.message : 'No se pudo crear la credencial.'
              );
            }
          }}
        />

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

        <Divider />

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
              onViewGeneratedCoupon={() => router.push('/(cliente)/cupones')}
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

        <Button variant="secondary" onPress={() => void detail.refetch()}>
          Actualizar detalle
        </Button>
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
