import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppText } from './AppText';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary';

type BadgeProps = PropsWithChildren<{
  tone?: BadgeTone;
}>;

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return (
    <View style={[styles.root, styles[tone]]}>
      <AppText variant="caption" style={styles.label}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    fontWeight: '700',
  },
  neutral: {
    backgroundColor: colors.surfaceElevated,
  },
  success: {
    backgroundColor: colors.successSoft,
  },
  warning: {
    backgroundColor: colors.warningSoft,
  },
  danger: {
    backgroundColor: colors.dangerSoft,
  },
  primary: {
    backgroundColor: colors.primarySoft,
  },
});
