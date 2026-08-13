import type { PropsWithChildren } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { colors, radius, spacing } from "@joapozzo/design-tokens";

// Puerto de mobile/src/components/ui/Card.tsx (loopin-front) — sin drift de
// props/variantes que reconciliar: web no tiene un Card genérico equivalente
// hoy (sus "cards" son todas componentes específicos: PlanCard, GradientCard,
// CardRest, etc.), así que este es un primitivo nuevo del lado web, no una
// consolidación de dos versiones existentes como pasó con Button.
export type CardProps = PropsWithChildren<
  ViewProps & {
    elevated?: boolean;
  }
>;

export function Card({ children, elevated = false, style, ...props }: CardProps) {
  return (
    <View {...props} style={[styles.root, elevated ? styles.elevated : null, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    width: "100%",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    padding: spacing.lg,
  },
  elevated: {
    backgroundColor: colors.surfaceElevated,
  },
});
