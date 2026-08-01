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

type ButtonProps = PropsWithChildren<PressableProps> & {
  loading?: boolean;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: AppIconName;
};

export function Button({
  children,
  disabled,
  loading = false,
  variant = 'primary',
  icon,
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      disabled={isDisabled}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      style={(state) => [
        styles.base,
        styles[variant],
        isDisabled ? styles.disabled : null,
        state.pressed && !isDisabled ? styles.pressed : null,
        typeof style === 'function' ? style(state) : style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'secondary' ? colors.primary : colors.surface} />
      ) : (
        <>
          {icon ? (
            <AppIcon
              color={variant === 'secondary' ? colors.primary : colors.surface}
              name={icon}
              size={20}
            />
          ) : null}
          <AppText style={[styles.label, variant === 'secondary' ? styles.secondaryLabel : null]}>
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
});
