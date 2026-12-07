import type { PropsWithChildren } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppText } from './AppText';

type BadgeTone = 'neutral' | 'success' | 'warning' | 'danger' | 'primary';

type BadgeProps = PropsWithChildren<{
  tone?: BadgeTone;
}>;

const TONE_LABEL: Record<BadgeTone, string> = {
  neutral: colors.text,
  success: colors.success,
  warning: colors.warning,
  danger: colors.danger,
  primary: colors.primary,
};

export function Badge({ children, tone = 'neutral' }: BadgeProps) {
  return (
    <View style={[styles.root, styles[tone]]}>
      <AppText numberOfLines={1} style={[styles.label, { color: TONE_LABEL[tone] }]} variant="captionMedium">
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: 'flex-start',
    borderRadius: radius.pill,
    flexShrink: 1,
    maxWidth: '100%',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    flexShrink: 1,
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
