import { StyleSheet } from 'react-native';
import { AppText, Button, Stack } from '@/components/ui';
import { ProductCard } from '@/features/commerce/ProductCard';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { colors } from '@/theme/tokens';
import { getProductCouponGenerationState } from './productCouponGeneration';

type ProductCouponGenerationCardProps = {
  product: ProductListItemViewModel;
  credential: ClienteCredentialViewModel | null;
  isOffline: boolean;
  isConfirming: boolean;
  isGenerating: boolean;
  generatedCode?: string | null;
  errorMessage?: string | null;
  onStartConfirm: () => void;
  onCancelConfirm: () => void;
  onConfirm: () => void;
  onViewGeneratedCoupon?: () => void;
};

export function ProductCouponGenerationCard({
  product,
  credential,
  isOffline,
  isConfirming,
  isGenerating,
  generatedCode,
  errorMessage,
  onStartConfirm,
  onCancelConfirm,
  onConfirm,
  onViewGeneratedCoupon,
}: ProductCouponGenerationCardProps) {
  const state = getProductCouponGenerationState({ product, credential, isOffline });

  return (
    <ProductCard product={product}>
      <Stack gap="sm">
        <AppText variant="caption" muted>
          Generá un cupón con tus puntos. El producto se entrega cuando el comercio confirme el código.
        </AppText>

        {generatedCode ? (
          <Stack gap="xs">
            <AppText style={styles.success}>Cupón generado. Mostrá este código en el comercio:</AppText>
            <AppText variant="title">{generatedCode}</AppText>
            {onViewGeneratedCoupon ? (
              <Button variant="secondary" onPress={onViewGeneratedCoupon}>
                Ver en mis cupones
              </Button>
            ) : null}
          </Stack>
        ) : null}

        {errorMessage ? (
          <AppText variant="caption" style={styles.error}>
            {errorMessage}
          </AppText>
        ) : null}

        {state.disabledReason ? (
          <AppText variant="caption" style={styles.warning}>
            {state.disabledReason}
          </AppText>
        ) : null}

        {!isConfirming ? (
          <Button disabled={!state.canStart || isGenerating} onPress={onStartConfirm}>
            Generar cupón
          </Button>
        ) : (
          <Stack gap="sm">
            <AppText muted>
              Confirmá que querés usar {product.points.toLocaleString('es-AR')} pts para generar un cupón de {product.name}.
            </AppText>
            <Button loading={isGenerating} disabled={!state.canStart} onPress={onConfirm}>
              Confirmar generación
            </Button>
            <Button variant="secondary" disabled={isGenerating} onPress={onCancelConfirm}>
              Cancelar
            </Button>
          </Stack>
        )}
      </Stack>
    </ProductCard>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.danger,
  },
  success: {
    color: colors.success,
  },
  warning: {
    color: colors.warning,
  },
});
