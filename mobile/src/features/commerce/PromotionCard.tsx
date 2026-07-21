import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { AppIcon, AppText, InfoSheet, InfoSheetRow, VisualCard } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { formatOfferExpiryLabel } from '@/utils/formatApiDateFriendly';
import { colors, radius, resolveBrandColor, spacing } from '@/theme/tokens';
import type { PromotionListItemViewModel } from './commerceDetailMapper';

type PromotionCardProps = {
  promotion: PromotionListItemViewModel;
  onOpenCommerce?: (promotion: PromotionListItemViewModel) => void;
  accentColor?: string | null;
};

export function PromotionCard({ promotion, onOpenCommerce, accentColor }: PromotionCardProps) {
  const overlay = useOverlay();
  const [infoOpen, setInfoOpen] = useState(false);
  const expiryLabel = formatOfferExpiryLabel(promotion.expiresAt);
  const brandColor = resolveBrandColor(accentColor);
  const brandColorSoft = `${brandColor}24`;
  const canOpenCommerce =
    typeof onOpenCommerce === 'function' &&
    promotion.negocioId != null &&
    promotion.sucursalId != null &&
    promotion.negocioId > 0 &&
    promotion.sucursalId > 0;

  async function handleCopy() {
    await Clipboard.setStringAsync(promotion.code);
    overlay.toast({ message: 'Código copiado', variant: 'success' });
  }

  function openSheet() {
    setInfoOpen(true);
  }

  return (
    <>
      <VisualCard
        emphasis
        metaLines={2}
        imageUrl={promotion.imageUrl}
        title={promotion.title}
        badge="OFERTA"
        meta={expiryLabel}
        fallbackIcon="pricetag-outline"
        accentColor={brandColor}
        onPress={openSheet}
        onInfoPress={openSheet}
        footer={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Copiar código ${promotion.code}`}
            onPress={() => void handleCopy()}
            style={[styles.codeChip, { backgroundColor: brandColorSoft }]}
          >
            <AppText
              variant="captionMedium"
              style={[styles.codeText, { color: brandColor }]}
              numberOfLines={1}
            >
              {promotion.code}
            </AppText>
            <AppIcon color={brandColor} name="copy-outline" size={15} />
          </Pressable>
        }
      />
      <InfoSheet
        visible={infoOpen}
        onClose={() => setInfoOpen(false)}
        title={promotion.title}
        icon="pricetag-outline"
        primaryAction={{
          label: 'Copiar código',
          onPress: () => void handleCopy(),
        }}
        secondaryAction={
          canOpenCommerce
            ? {
                label: 'Ver comercio',
                onPress: () => {
                  setInfoOpen(false);
                  onOpenCommerce?.(promotion);
                },
              }
            : undefined
        }
      >
        <InfoSheetRow icon="barcode-outline" label="Código" value={promotion.code} />
        {promotion.branchName ? (
          <InfoSheetRow icon="storefront" label="Comercio" value={promotion.branchName} />
        ) : null}
        <InfoSheetRow icon="calendar-outline" label="Vencimiento" value={expiryLabel} />
        {promotion.terms ? (
          <InfoSheetRow icon="document-text-outline" label="Condiciones" value={promotion.terms} />
        ) : null}
      </InfoSheet>
    </>
  );
}

const styles = StyleSheet.create({
  codeChip: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 32,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    width: '100%',
  },
  codeText: { color: colors.primary, flexShrink: 1 },
});
