import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { AppIcon, AppText, Badge, InfoSheet, InfoSheetRow, Inline, Stack } from '@/components/ui';
import { useOverlay } from '@/context/OverlayContext';
import { colors, radius, spacing } from '@/theme/tokens';

export const COUPON_TICKET_COMPACT_WIDTH = 200;
export const COUPON_TICKET_COMPACT_HEIGHT = 148;

type CouponTicketCardProps = {
  productName: string;
  branchName: string;
  code: string;
  points: number;
  status: 'active' | 'redeemed';
  appliedLabel?: string | null;
  meta?: string | null;
  copyEnabled?: boolean;
  compact?: boolean;
};

export function CouponTicketCard({
  productName,
  branchName,
  code,
  points,
  status,
  appliedLabel,
  meta,
  copyEnabled,
  compact = false,
}: CouponTicketCardProps) {
  const overlay = useOverlay();
  const [infoOpen, setInfoOpen] = useState(false);
  const isActive = status === 'active';
  const canCopy = copyEnabled ?? isActive;
  const pointsLabel = `${points.toLocaleString('es-AR')} pts`;

  async function handleCopy() {
    if (!canCopy) return;
    await Clipboard.setStringAsync(code);
    overlay.toast({ message: 'Código copiado', variant: 'success' });
  }

  const infoSheet = (
    <InfoSheet visible={infoOpen} onClose={() => setInfoOpen(false)} title={productName}>
      <Stack gap="md">
        <InfoSheetRow icon="storefront-outline" label="Comercio" value={branchName} />
        <InfoSheetRow icon="barcode-outline" label="Código" value={code} />
        <InfoSheetRow icon="star-outline" label="Puntos" value={pointsLabel} />
        {meta ? <InfoSheetRow icon="calendar-outline" label="Detalle" value={meta} /> : null}
        <InfoSheetRow
          icon="checkmark-circle-outline"
          label="Estado"
          value={isActive ? 'Activo' : 'Canjeado'}
        />
        {appliedLabel && !isActive ? (
          <InfoSheetRow icon="pricetag-outline" label="Aplicado" value={appliedLabel} />
        ) : null}
      </Stack>
    </InfoSheet>
  );

  return (
    <>
      <View
        accessibilityLabel={`Cupón ${productName}`}
        style={[
          styles.ticket,
          compact && styles.ticketCompact,
          !isActive && styles.ticketRedeemed,
        ]}
      >
        <View style={[styles.notchLeft, !isActive && styles.notchRedeemed]} />
        <View style={[styles.notchRight, !isActive && styles.notchRedeemed]} />

        <Stack gap={compact ? 'sm' : 'md'} style={compact ? styles.compactBody : undefined}>
          <Inline justify="space-between" align="center" gap="sm">
            <Badge tone={isActive ? 'success' : 'neutral'}>
              {isActive ? 'Activo' : 'CANJEADO'}
            </Badge>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Más información"
              hitSlop={8}
              onPress={() => setInfoOpen(true)}
            >
              <AppIcon
                color={isActive ? colors.surface : colors.textMuted}
                name="information-circle-outline"
                size={20}
              />
            </Pressable>
          </Inline>

          {!compact ? (
            <AppText
              variant="captionMedium"
              style={isActive ? styles.valeLabel : styles.redeemedMuted}
            >
              {isActive ? 'VALE' : 'CANJEADO'}
            </AppText>
          ) : null}

          <AppText
            variant={compact ? 'bodyMedium' : 'subtitle'}
            style={isActive ? styles.whiteText : styles.redeemedText}
            numberOfLines={2}
          >
            {productName}
          </AppText>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={canCopy ? `Copiar código ${code}` : `Código ${code}`}
            disabled={!canCopy}
            onPress={() => void handleCopy()}
            style={[styles.codeRow, !isActive && styles.codeRowRedeemed]}
          >
            <AppText
              variant="captionMedium"
              style={isActive ? styles.whiteText : styles.redeemedText}
              numberOfLines={1}
            >
              {code}
            </AppText>
            {canCopy ? (
              <AppIcon
                color={isActive ? colors.surface : colors.textMuted}
                name="copy-outline"
                size={16}
              />
            ) : null}
          </Pressable>

          <AppText variant="caption" style={isActive ? styles.softText : styles.redeemedMuted}>
            {isActive ? pointsLabel : appliedLabel ?? pointsLabel}
          </AppText>
        </Stack>
      </View>
      {infoSheet}
    </>
  );
}

const styles = StyleSheet.create({
  ticket: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    overflow: 'hidden',
    padding: spacing.lg,
    position: 'relative',
  },
  ticketCompact: {
    height: COUPON_TICKET_COMPACT_HEIGHT,
    padding: spacing.md,
    width: COUPON_TICKET_COMPACT_WIDTH,
  },
  ticketRedeemed: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderWidth: 1,
  },
  compactBody: {
    flex: 1,
    justifyContent: 'flex-start',
    gap: spacing.xs,
  },
  codeRow: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  codeRowRedeemed: {
    backgroundColor: colors.background,
  },
  notchLeft: {
    backgroundColor: colors.background,
    borderRadius: 10,
    height: 20,
    left: -10,
    position: 'absolute',
    top: '48%',
    width: 20,
  },
  notchRight: {
    backgroundColor: colors.background,
    borderRadius: 10,
    height: 20,
    position: 'absolute',
    right: -10,
    top: '48%',
    width: 20,
  },
  notchRedeemed: {
    backgroundColor: colors.background,
  },
  whiteText: { color: colors.surface },
  redeemedText: { color: colors.text },
  redeemedMuted: { color: colors.textMuted },
  valeLabel: { color: '#FFCF5C', letterSpacing: 1 },
  softText: { color: '#EEEAFE' },
});
