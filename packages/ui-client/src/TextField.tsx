import { forwardRef, type ReactNode } from "react";
import { Platform, StyleSheet, Text, TextInput, type TextInputProps, View } from "react-native";
import { colors, radius, spacing, typography } from "@joapozzo/design-tokens";

// Puerto de mobile/src/components/ui/TextField.tsx (loopin-front). Web
// tiene un Input con 8 variantes (default/error/success/outline/minimal/
// modal/desktop/onBrand) usado sobre todo fuera de src/app/(user)/ —admin
// y comercio, 24 de sus 26 call-sites—, así que no se reemplaza acá: este
// TextField cubre la variante "default+error" que sí necesita paridad con
// mobile en la experiencia cliente (formularios de auth/perfil).
export type TextFieldProps = TextInputProps & {
  label: string;
  error?: string | null;
  leftAccessory?: ReactNode;
  rightAccessory?: ReactNode;
};

/** Softer than `textMuted` so placeholders don't look like typed values. */
const PLACEHOLDER_COLOR = "rgba(114, 107, 122, 0.45)";

export const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
  { label, error, leftAccessory, rightAccessory, style, ...props },
  ref
) {
  const hasLeftAccessory = Boolean(leftAccessory);
  const hasRightAccessory = Boolean(rightAccessory);

  return (
    <View style={styles.root}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputContainer}>
        {hasLeftAccessory ? <View style={styles.leftAccessory}>{leftAccessory}</View> : null}
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          {...props}
          placeholderTextColor={PLACEHOLDER_COLOR}
          style={[
            styles.input,
            hasLeftAccessory ? styles.inputWithLeftAccessory : null,
            hasRightAccessory ? styles.inputWithRightAccessory : null,
            error ? styles.inputError : null,
            style,
          ]}
        />
        {hasRightAccessory ? <View style={styles.rightAccessory}>{rightAccessory}</View> : null}
      </View>
      {error ? (
        <Text
          style={styles.error}
          accessibilityLiveRegion="polite"
          accessibilityRole="alert"
        >
          {error}
        </Text>
      ) : null}
    </View>
  );
});

const styles = StyleSheet.create({
  root: {
    gap: spacing.xs,
  },
  label: {
    ...typography.caption,
    color: colors.textMuted,
  },
  input: {
    // Avoid spreading typography.body.lineHeight — it mis-centers
    // secureTextEntry text on iOS.
    fontSize: typography.body.fontSize,
    fontWeight: typography.body.fontWeight,
    height: 48,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    color: colors.text,
    paddingHorizontal: spacing.lg,
    paddingVertical: 0,
    textAlignVertical: "center",
    ...Platform.select({
      android: { includeFontPadding: false },
      default: {},
    }),
  },
  inputContainer: {
    position: "relative",
  },
  inputWithLeftAccessory: {
    paddingLeft: 44,
  },
  inputWithRightAccessory: {
    paddingRight: 72,
  },
  leftAccessory: {
    alignItems: "center",
    bottom: 0,
    justifyContent: "center",
    left: spacing.sm,
    position: "absolute",
    top: 0,
    width: 32,
    zIndex: 2,
  },
  rightAccessory: {
    alignItems: "center",
    bottom: 0,
    justifyContent: "center",
    position: "absolute",
    right: spacing.sm,
    top: 0,
    zIndex: 2,
  },
  inputError: {
    borderColor: colors.danger,
  },
  error: {
    ...typography.caption,
    color: colors.danger,
  },
});
