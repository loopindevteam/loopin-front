import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText, Stack } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import type { ProductListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import { resolveProductAffordance } from '@/features/commerce/productAffordance';
import type { ClienteCredentialViewModel } from '@/features/credentials/credentialMapper';
import { hapticWarning } from '@/utils/haptics';
import { getProductCouponConfirmMessage } from '@/features/coupons/productCouponGeneration';
import { colors, radius, spacing } from '@/theme/tokens';

export const PRODUCT_CARD_WIDTH = 168;
export const PRODUCT_CARD_HEIGHT = Math.round((PRODUCT_CARD_WIDTH * 4) / 3);

const AFFORDANCE_COLOR: Record<'ready' | 'close' | 'far', string> = {
  ready: colors.success,
  close: colors.warning,
  far: colors.danger,
};

/** Puerto de `ProductCanje.tsx` (web) — imagen a sangre, badge de comercio, scrim inferior, chip de puntos coloreado por asequibilidad. */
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
  showBranchBadge = true,
  /** Override rail width (e.g. encargado 2-col grid). Height keeps 3:4. */
  width = PRODUCT_CARD_WIDTH,
  selected = false,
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
  /** Hide commerce pill when the card already sits inside that commerce. */
  showBranchBadge?: boolean;
  width?: number;
  /** Ring de selección (p. ej. crear cupón encargado). */
  selected?: boolean;
}) {
  const overlay = useOverlay();
  const isGenerated = Boolean(generatedCode);
  const affordance = resolveProductAffordance(credential?.points ?? 0, product.points);
  const chipColor = AFFORDANCE_COLOR[affordance];
  const cardHeight = Math.round((width * 4) / 3);
  const cardStyle = [
    styles.card,
    { width, height: cardHeight },
    selected ? styles.cardSelected : null,
  ];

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

  function handleChipPress() {
    if (isGenerated) return;
    if (onGenerate) {
      requestGenerate();
      return;
    }
    onPress?.();
  }

  const cardContent = (
    <>
      {product.imageUrl ? (
        <Image contentFit="cover" source={{ uri: product.imageUrl }} style={StyleSheet.absoluteFill} />
      ) : (
        <View style={[StyleSheet.absoluteFill, styles.imageFallback]}>
          <AppIcon color={colors.textMuted} name="fast-food-outline" size={30} />
        </View>
      )}

      {showBranchBadge && product.branchName ? (
        <View style={styles.branchBadge}>
          <AppText numberOfLines={1} style={styles.branchBadgeText}>
            {product.branchName}
          </AppText>
        </View>
      ) : null}

      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.5)', 'rgba(0,0,0,0.88)']}
        locations={[0, 0.45, 1]}
        style={styles.scrim}
      >
        <AppText numberOfLines={2} style={styles.title}>
          {product.name}
        </AppText>

        <Pressable
          accessibilityLabel={`${product.points} puntos`}
          disabled={isOffline && !onGenerate && !onPress}
          onPress={handleChipPress}
          style={styles.chip}
        >
          {isGenerating ? (
            <ActivityIndicator color={chipColor} size="small" />
          ) : (
            <>
              <AppIcon color={chipColor} name="star" size={12} />
              <AppText numberOfLines={1} style={[styles.chipText, { color: chipColor }]}>
                {product.points.toLocaleString('es-AR')} puntos
              </AppText>
            </>
          )}
        </Pressable>
      </LinearGradient>

      {isGenerated ? (
        <View style={styles.successOverlay}>
          <Stack gap="sm" style={styles.successContent}>
            <AppIcon color={colors.surface} name="checkmark-circle" size={36} />
            <AppText numberOfLines={1} style={styles.successCode}>
              {generatedCode}
            </AppText>
            {onViewCoupons ? (
              <Pressable accessibilityRole="button" onPress={onViewCoupons} style={styles.successAction}>
                <AppText style={styles.successActionText}>Ver cupones</AppText>
              </Pressable>
            ) : null}
          </Stack>
        </View>
      ) : null}
    </>
  );

  if (!onPress) {
    return <View style={cardStyle}>{cardContent}</View>;
  }

  return (
    <Pressable accessibilityLabel={product.name} onPress={onPress} style={cardStyle}>
      {cardContent}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceElevated,
  },
  cardSelected: {
    borderWidth: 3,
    borderColor: colors.primary,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
  },
  branchBadge: {
    position: 'absolute',
    top: spacing.xs,
    left: spacing.xs,
    maxWidth: '90%',
    backgroundColor: 'rgba(0,0,0,0.45)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  branchBadgeText: {
    color: colors.surface,
    fontSize: 9,
    fontWeight: '700',
  },
  scrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.sm,
    paddingTop: spacing.xl,
    gap: 6,
  },
  title: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: '700',
    lineHeight: 16,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 30,
    backgroundColor: colors.surface,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
  },
  chipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(22, 122, 86, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.sm,
  },
  successContent: {
    alignItems: 'center',
  },
  successCode: {
    color: colors.surface,
    fontWeight: '700',
    fontSize: 12,
  },
  successAction: {
    marginTop: spacing.xs,
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  successActionText: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '600',
  },
});
