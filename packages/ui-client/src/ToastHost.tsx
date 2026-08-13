import { useEffect, useRef, useState } from "react";
import { Animated, StyleSheet, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing, typography } from "@joapozzo/design-tokens";

// Puerto de mobile/src/components/modals/ToastHost.tsx (loopin-front). Web
// usa react-hot-toast; se elige ToastHost como base compartida porque es
// el que hay que igualar del lado RN de todas formas (react-hot-toast no
// es portable a react-native-web sin reescritura). El texto usa <Text>
// con `typography.captionMedium` en vez de <AppText>, mismo criterio que
// el resto del paquete.
export type ToastHostVariant = "success" | "error" | "info";

export type ToastHostProps = {
  visible: boolean;
  message: string;
  variant?: ToastHostVariant;
  onHide?: () => void;
};

export function ToastHost({ visible, message, variant = "info" }: ToastHostProps) {
  const insets = useSafeAreaInsets();
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(-12)).current;
  const [mounted, setMounted] = useState(visible);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.timing(translateY, { toValue: 0, duration: 200, useNativeDriver: true }),
      ]).start();
      return;
    }

    Animated.parallel([
      Animated.timing(opacity, { toValue: 0, duration: 160, useNativeDriver: true }),
      Animated.timing(translateY, { toValue: -12, duration: 160, useNativeDriver: true }),
    ]).start(({ finished }) => {
      if (finished) setMounted(false);
    });
  }, [opacity, translateY, visible]);

  if (!mounted) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.toast,
        variant === "success" && styles.success,
        variant === "error" && styles.error,
        {
          opacity,
          top: insets.top + spacing.md,
          transform: [{ translateY }],
        },
      ]}
    >
      <Text style={styles.text}>{message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    alignSelf: "center",
    backgroundColor: colors.text,
    borderRadius: radius.pill,
    left: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    position: "absolute",
    right: spacing.lg,
    zIndex: 9998,
  },
  success: {
    backgroundColor: "#1B7A3E",
  },
  error: {
    backgroundColor: colors.danger,
  },
  text: {
    ...typography.captionMedium,
    color: colors.surface,
    textAlign: "center",
  },
});
