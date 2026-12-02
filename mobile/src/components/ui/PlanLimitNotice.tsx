import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import type { PlanLimitGateResult } from '@/utils/planLimits';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { Inline } from './Inline';

type PlanLimitNoticeProps = {
  gate: PlanLimitGateResult;
};

/** Chip compacto de compliance — no ocupa media pantalla. */
export function PlanLimitNotice({ gate }: PlanLimitNoticeProps) {
  const router = useRouter();
  if (!gate.reason) return null;

  const tone = gate.canProceed ? 'warning' : 'danger';
  const fg = tone === 'danger' ? colors.danger : colors.warning;
  const bg = tone === 'danger' ? colors.dangerSoft : colors.warningSoft;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push('/(encargado)/config?tab=planes')}
      style={[styles.root, { backgroundColor: bg }]}
    >
      <Inline align="center" gap="sm" style={styles.row}>
        <AppIcon
          color={fg}
          name={tone === 'danger' ? 'alert-circle' : 'warning'}
          size={16}
        />
        <AppText numberOfLines={2} style={[styles.text, { color: fg }]} variant="caption">
          {gate.reason}
        </AppText>
        <AppIcon color={fg} name="chevron-forward" size={14} />
      </Inline>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  row: {
    width: '100%',
  },
  text: {
    flex: 1,
    flexShrink: 1,
    fontWeight: '600',
  },
});
