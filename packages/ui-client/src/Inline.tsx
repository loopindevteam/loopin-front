import type { PropsWithChildren } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { spacing } from "@joapozzo/design-tokens";

export type InlineProps = PropsWithChildren<
  ViewProps & {
    gap?: keyof typeof spacing;
    align?: "flex-start" | "center" | "flex-end" | "stretch";
    justify?: "flex-start" | "center" | "flex-end" | "space-between";
    wrap?: boolean;
  }
>;

export function Inline({
  children,
  gap = "sm",
  align = "center",
  justify = "flex-start",
  wrap = false,
  style,
  ...props
}: InlineProps) {
  return (
    <View
      {...props}
      style={[
        styles.root,
        {
          gap: spacing[gap],
          alignItems: align,
          justifyContent: justify,
          flexWrap: wrap ? "wrap" : "nowrap",
        },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
  },
});
