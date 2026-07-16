import { AppIcon, AppText, Stack, VisualCard, VisualCardActionButton } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import type { BirthdayCouponViewModel } from '@/features/coupons/birthdayCouponMapper';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { renderProductPointsMeta } from '@/features/coupons/ProductPointsMeta';
import { hapticWarning } from '@/utils/haptics';
import { getProductCouponConfirmMessage } from '@/features/coupons/productCouponGeneration';
import { formatOfferExpiryLabel } from '@/utils/formatApiDateFriendly';
import { colors } from '@/theme/tokens';

export function HomeProductCard({
  product,
  credential,
  isOffline,
  onPress,
  onGenerate,
  onViewCoupons,
  canGenerate,
  isGenerating,
  disabledReason,
  generatedCode,
}: {
  product: ProductListItemViewModel;
  credential: ClienteCredentialViewModel | null;
  isOffline: boolean;
  onPress?: () => void;
  onGenerate?: () => void | Promise<void>;
  onViewCoupons?: () => void;
  canGenerate?: boolean;
  isGenerating?: boolean;
  disabledReason?: string | null;
  generatedCode?: string | null;
}) {
  const overlay = useOverlay();
  const isGenerated = Boolean(generatedCode);

  function requestGenerate() {
    if (!onGenerate) return;
    if (!canGenerate) {
      hapticWarning();
      overlay.result({
        variant: 'error',
        title: 'No se puede generar',
        message: disabledReason ?? 'Revisá tus puntos o adhesión a este comercio.',
        primaryLabel: 'Entendido',
      });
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
        await onGenerate();
      },
    });
  }

  return (
    <VisualCard
      imageUrl={product.imageUrl}
      title={product.name}
      badge={`${product.points.toLocaleString('es-AR')} pts`}
      metaContent={renderProductPointsMeta({
        neededPoints: product.points,
        userPoints: credential?.points ?? null,
        hasCredential: Boolean(credential),
        isOffline,
        hasStock: product.available > 0,
      })}
      fallbackIcon="fast-food-outline"
      onPress={onPress}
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
              visuallyDisabled={!canGenerate}
              light
              onPress={requestGenerate}
            />
            {onViewCoupons ? (
              <VisualCardActionButton
                label="Ver cupones"
                variant="secondary"
                light
                onPress={onViewCoupons}
              />
            ) : null}
          </Stack>
        ) : undefined
      }
      footer={
        onGenerate && !isGenerated ? (
          <VisualCardActionButton
            label="Generar cupón"
            loading={isGenerating}
            visuallyDisabled={!canGenerate}
            onPress={requestGenerate}
          />
        ) : null
      }
    />
  );
}

export function HomeBirthdayCard({ coupon, onPress }: { coupon: BirthdayCouponViewModel; onPress: () => void }) {
  return (
    <VisualCard
      emphasis
      layout="offer"
      metaLines={2}
      imageUrl={coupon.imageUrl}
      title={coupon.title}
      badge="REGALO"
      meta={formatOfferExpiryLabel(coupon.expiresAt)}
      fallbackIcon="gift-outline"
      onPress={onPress}
    />
  );
}
