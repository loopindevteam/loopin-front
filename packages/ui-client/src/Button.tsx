import type { PropsWithChildren, ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type PressableProps,
} from "react-native";
import { colors, radius, spacing, typography } from "@joapozzo/design-tokens";

export type ButtonVariant = "primary" | "secondary" | "danger";

// Puerto de mobile/src/components/ui/Button.tsx (loopin-front), la base
// real elegida para @joapozzo/ui-client (Fase 1 del plan de UI compartida
// — ver /Users/joaquinpozzo/.claude/plans/mossy-spinning-tarjan.md).
// Solo 3 variantes a propósito: web tenía 14 (deuda documentada como
// CMP-01), no se traen acá — es el punto de consolidación real, no un
// recorte de funcionalidad accidental.
//
// Diferencias deliberadas contra el original de mobile, para que este
// componente no dependa de nada específico de esa app:
// - `icon` recibe un ReactNode ya armado, no un AppIconName (el mapeo de
//   nombre → ícono de AppIcon es interno de mobile, no es portable todavía).
// - el label usa <Text> de react-native puro en vez de <AppText>.
export type ButtonProps = PropsWithChildren<PressableProps> & {
  loading?: boolean;
  variant?: ButtonVariant;
  icon?: ReactNode;
};

export function Button({
  children,
  disabled,
  loading = false,
  variant = "primary",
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
        typeof style === "function" ? style(state) : style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "secondary" ? colors.primary : colors.surface} />
      ) : (
        <>
          {icon}
          <Text style={[styles.label, variant === "secondary" ? styles.secondaryLabel : null]}>
            {children}
          </Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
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
