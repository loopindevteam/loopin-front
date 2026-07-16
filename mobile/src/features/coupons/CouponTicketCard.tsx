import { Alert, Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { AppIcon, AppText, Badge, Inline, Stack } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

type CouponTicketCardProps = {
  productName: string;
  branchName: string;
  code: string;
  points: number;
  status: 'active' | 'redeemed';
  /** Label shown under redeemed points (e.g. applied value). Defaults to points label. */
  appliedLabel?: string | null;
  meta?: string | null;
  copyEnabled?: boolean;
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
}: CouponTicketCardProps) {
  const isActive = status === 'active';
  const canCopy = copyEnabled ?? isActive;
  const pointsLabel = `${points.toLocaleString('es-AR')} pts`;

  async function handleCopy() {
    if (!canCopy) return;
    await Clipboard.setStringAsync(code);
    Alert.alert('Código copiado', code);
  }

  return (
    <View
      accessibilityLabel={`Cupón ${productName} en ${branchName}`}
      style={[styles.ticket, !isActive && styles.ticketRedeemed]}
    >
      <View style={styles.notchLeft} />
      <View style={styles.notchRight} />

      <Stack gap="md">
        <Inline justify="space-between" align="flex-start" gap="md">
          <Stack gap="xs" style={styles.titleBlock}>
            <Badge tone={isActive ? 'success' : 'neutral'}>
              {isActive ? 'Activo' : 'Canjeado'}
            </Badge>
            <AppText variant="captionMedium" style={styles.valeLabel}>
              VALE
            </AppText>
            <AppText variant="subtitle" style={styles.whiteText} numberOfLines={2}>
              {productName}
            </AppText>
            <AppText variant="caption" style={styles.softText} numberOfLines={1}>
              {branchName}
            </AppText>
            {meta ? (
              <AppText variant="caption" style={styles.softText} numberOfLines={1}>
                {meta}
              </AppText>
            ) : null}
          </Stack>

          {isActive ? (
            <Badge tone="primary">{pointsLabel}</Badge>
          ) : (
            <Stack gap="xs" align="flex-end">
              {points > 0 ? (
                <AppText variant="caption" style={[styles.softText, styles.strike]}>
                  {pointsLabel}
                </AppText>
              ) : null}
              <AppText variant="captionMedium" style={styles.whiteText}>
                {appliedLabel ?? (points > 0 ? pointsLabel : 'Canjeado')}
              </AppText>
            </Stack>
          )}
        </Inline>

        <View style={styles.perforation} />

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={canCopy ? `Copiar código ${code}` : `Código ${code}`}
          disabled={!canCopy}
          onPress={() => void handleCopy()}
          style={styles.codeRow}
        >
          <Stack gap="xs" style={styles.codeBlock}>
            <AppText variant="caption" style={styles.softText}>
              {isActive ? 'CÓDIGO' : 'CÓDIGO USADO'}
            </AppText>
            <AppText variant="title" style={styles.whiteText}>
              {code}
            </AppText>
          </Stack>
          {canCopy ? <AppIcon color={colors.surface} name="copy-outline" size={22} /> : null}
        </Pressable>
      </Stack>
    </View>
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
  ticketRedeemed: {
    backgroundColor: '#5B48C7',
    opacity: 0.92,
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
  titleBlock: {
    flex: 1,
    minWidth: 0,
  },
  whiteText: {
    color: colors.surface,
  },
  valeLabel: {
    color: '#FFCF5C',
    letterSpacing: 1,
  },
  softText: {
    color: '#EEEAFE',
  },
  strike: {
    textDecorationLine: 'line-through',
  },
  perforation: {
    borderStyle: 'dashed',
    borderTopColor: 'rgba(255,255,255,0.35)',
    borderTopWidth: 1,
  },
  codeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.md,
  },
  codeBlock: {
    flex: 1,
    minWidth: 0,
  },
});
