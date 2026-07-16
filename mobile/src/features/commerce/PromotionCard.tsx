import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { AppIcon, AppText, InfoSheet, InfoSheetRow, VisualCard } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { formatOfferExpiryLabel } from '@/utils/formatApiDateFriendly';
import { colors, radius, spacing } from '@/theme/tokens';
import type { PromotionListItemViewModel } from './commerceDetailMapper';

type PromotionCardProps = {
  promotion: PromotionListItemViewModel;
};

export function PromotionCard({ promotion }: PromotionCardProps) {
  const overlay = useOverlay();
  const [infoOpen, setInfoOpen] = useState(false);
  const expiryLabel = formatOfferExpiryLabel(promotion.expiresAt);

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
        onPress={openSheet}
        onInfoPress={openSheet}
        footer={
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Copiar código ${promotion.code}`}
            onPress={() => void handleCopy()}
            style={styles.codeChip}
          >
            <AppText variant="captionMedium" style={styles.codeText} numberOfLines={1}>
              {promotion.code}
            </AppText>
            <AppIcon color={colors.primary} name="copy-outline" size={15} />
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
      >
        <InfoSheetRow icon="barcode-outline" label="Código" value={promotion.code} />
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
