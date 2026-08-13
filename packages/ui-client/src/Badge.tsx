import type { PropsWithChildren } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, typography } from "@joapozzo/design-tokens";

// Puerto de mobile/src/components/ui/Badge.tsx (loopin-front). Se traen los
// 5 tonos de mobile, no los 11 de StatusBadge.tsx (web) — ese componente
// cubre casos de admin/comercio (onBrand*, "solid") fuera del alcance de
// esta ronda (paridad de la experiencia cliente). El label usa <Text> con
// los estilos de `typography.captionMedium` en vez de <AppText>, mismo
// criterio que Button.
export type BadgeTone = "neutral" | "success" | "warning" | "danger" | "primary";

export type BadgeProps = PropsWithChildren<{
  tone?: BadgeTone;
}>;

export function Badge({ children, tone = "neutral" }: BadgeProps) {
  return (
    <View style={[styles.root, styles[tone]]}>
      <Text style={styles.label}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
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
  label: {
    ...typography.captionMedium,
    color: colors.text,
  },
});
