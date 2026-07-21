import { AppIcon, AppText, Stack, VisualCard, VisualCardActionButton } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { renderProductPointsMeta } from './ProductPointsMeta';
import { getProductCouponConfirmMessage, getProductCouponGenerationState } from './productCouponGeneration';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { colors } from '@/theme/tokens';

type ProductCouponGenerationCardProps = {
  product: ProductListItemViewModel;
  credential: ClienteCredentialViewModel | null;
  isOffline: boolean;
  isGenerating: boolean;
  generatedCode?: string | null;
  errorMessage?: string | null;
  onConfirm: () => void | Promise<void>;
  onViewGeneratedCoupon?: () => void;
  compact?: boolean;
  accentColor?: string | null;
};

export function ProductCouponGenerationCard({
  product,
  credential,
  isOffline,
  isGenerating,
  generatedCode,
  errorMessage,
  onConfirm,
  onViewGeneratedCoupon,
  compact = false,
  accentColor,
}: ProductCouponGenerationCardProps) {
  const overlay = useOverlay();
  const state = getProductCouponGenerationState({ product, credential, isOffline });
  const isGenerated = Boolean(generatedCode);

  function requestGenerate() {
    if (!state.canStart || isGenerating) {
      if (state.disabledReason) {
        overlay.result({
          variant: 'error',
          title: 'No se puede generar',
          message: state.disabledReason,
          primaryLabel: 'Entendido',
        });
      }
      return;
    }

    overlay.confirm({
      title: 'Generar cupón',
      message: getProductCouponConfirmMessage({
        productName: product.name,
        productPoints: product.points,
        userPoints: credential!.points,
      }),
      confirmLabel: 'Generar',
      onConfirm: async () => {
        await onConfirm();
      },
    });
  }

  return (
    <VisualCard
      fullWidth={!compact}
      imageUrl={product.imageUrl}
      title={product.name}
      badge={`${product.points.toLocaleString('es-AR')} pts`}
      metaContent={renderProductPointsMeta({
          neededPoints: product.points,
          userPoints: credential?.points ?? null,
          hasCredential: Boolean(credential),
          isOffline,
          hasStock: product.available > 0,
          errorMessage,
        })}
      fallbackIcon="fast-food-outline"
      accentColor={accentColor}
      cardOverlayVariant="success"
      cardOverlay={
        isGenerated ? (
          <Stack gap="md" style={{ alignItems: 'center', width: '100%' }}>
            <AppIcon color={colors.surface} name="checkmark-circle" size={40} />
            <AppText variant="subtitle" style={{ color: colors.surface, textAlign: 'center' }}>
              Cupón generado
            </AppText>
            <AppText variant="captionMedium" style={{ color: '#E8F8EE', textAlign: 'center' }}>
              {generatedCode}
            </AppText>
            <VisualCardActionButton
              label="Generar de nuevo"
              loading={isGenerating}
              visuallyDisabled={!state.canStart}
              light
              accentColor={accentColor}
              onPress={requestGenerate}
            />
            {onViewGeneratedCoupon ? (
              <VisualCardActionButton
                label="Ver cupones"
                variant="secondary"
                light
                onPress={onViewGeneratedCoupon}
              />
            ) : null}
          </Stack>
        ) : undefined
      }
      footer={
        !isGenerated ? (
          <VisualCardActionButton
            label="Generar cupón"
            loading={isGenerating}
            visuallyDisabled={!state.canStart}
            accentColor={accentColor}
            onPress={requestGenerate}
          />
        ) : null
      }
    />
  );
}
