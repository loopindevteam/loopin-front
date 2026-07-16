import { Alert, StyleSheet } from 'react-native';
import { AppText, Button, Stack } from '@/components/ui';
import { ProductOfferCard } from '@/features/commerce/ProductOfferCard';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { colors } from '@/theme/tokens';
import { CouponTicketCard } from './CouponTicketCard';
import { getProductCouponGenerationState } from './productCouponGeneration';

type ProductCouponGenerationCardProps = {
  product: ProductListItemViewModel;
  credential: ClienteCredentialViewModel | null;
  isOffline: boolean;
  isGenerating: boolean;
  generatedCode?: string | null;
  errorMessage?: string | null;
  onConfirm: () => void;
  onViewGeneratedCoupon?: () => void;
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
}: ProductCouponGenerationCardProps) {
  const state = getProductCouponGenerationState({ product, credential, isOffline });

  function handleGeneratePress() {
    if (!state.canStart || isGenerating) return;

    Alert.alert(
      'Generar cupón',
      `¿Querés usar ${product.points.toLocaleString('es-AR')} pts para generar un cupón de ${product.name}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Generar',
          onPress: () => onConfirm(),
        },
      ]
    );
  }

  if (generatedCode) {
    return (
      <Stack gap="sm">
        <CouponTicketCard
          productName={product.name}
          branchName={credential?.branchName ?? 'Comercio'}
          code={generatedCode}
          points={product.points}
          status="active"
        />
        {onViewGeneratedCoupon ? (
          <Button variant="secondary" onPress={onViewGeneratedCoupon}>
            Ver en mis cupones
          </Button>
        ) : null}
      </Stack>
    );
  }

  return (
    <ProductOfferCard name={product.name} points={product.points} imageUrl={product.imageUrl}>
      <Stack gap="sm">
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

        <Button disabled={!state.canStart || isGenerating} loading={isGenerating} onPress={handleGeneratePress}>
          Generar cupón
        </Button>
      </Stack>
    </ProductOfferCard>
  );
}

const styles = StyleSheet.create({
  error: {
    color: colors.danger,
  },
  warning: {
    color: colors.warning,
  },
});
