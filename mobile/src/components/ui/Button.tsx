import type { PropsWithChildren } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  type PressableProps,
} from 'react-native';
import { colors, radius, spacing, typography } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';

type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'dangerGhost';
type ButtonSize = 'xs' | 'sm' | 'md';

type ButtonProps = PropsWithChildren<PressableProps> & {
  loading?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: AppIconName;
};

function resolveIconColor(variant: ButtonVariant) {
  if (variant === 'secondary') return colors.primary;
  if (variant === 'dangerGhost') return colors.danger;
  return colors.surface;
}

function resolveSpinnerColor(variant: ButtonVariant) {
  if (variant === 'secondary') return colors.primary;
  if (variant === 'dangerGhost') return colors.danger;
  return colors.surface;
}

export function Button({
  children,
  disabled,
  loading = false,
  variant = 'primary',
  size = 'md',
  icon,
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;
  const iconSize = size === 'xs' ? 14 : size === 'sm' ? 16 : 20;

  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      disabled={isDisabled}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={(state) => [
        styles.base,
        styles[variant],
        size === 'sm' ? styles.sm : null,
        size === 'xs' ? styles.xs : null,
        isDisabled ? styles.disabled : null,
        state.pressed && !isDisabled ? styles.pressed : null,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={resolveSpinnerColor(variant)} />
      ) : (
        <>
          {icon ? <AppIcon color={resolveIconColor(variant)} name={icon} size={iconSize} /> : null}
          <AppText
            numberOfLines={1}
            style={[
              styles.label,
              size === 'sm' ? styles.smLabel : null,
              size === 'xs' ? styles.xsLabel : null,
              variant === 'secondary' ? styles.secondaryLabel : null,
              variant === 'dangerGhost' ? styles.dangerGhostLabel : null,
            ]}
          >
            {children}
          </AppText>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
    borderRadius: radius.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  primary: {
    backgroundColor: colors.primary,
  },
  secondary: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderWidth: 1,
  },
  danger: {
    backgroundColor: colors.danger,
  },
  dangerGhost: {
    backgroundColor: colors.dangerSoft,
  },
  sm: {
    minHeight: 36,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignSelf: 'flex-start',
  },
  xs: {
    minHeight: 28,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    alignSelf: 'flex-start',
    borderRadius: radius.md,
    gap: 4,
  },
  disabled: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.85,
  },
  label: {
    ...typography.button,
    color: colors.surface,
  },
  secondaryLabel: {
    color: colors.primary,
  },
  dangerGhostLabel: {
    color: colors.danger,
    fontWeight: '600',
  },
  smLabel: {
    fontSize: 13,
    flexShrink: 1,
  },
  xsLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
});
