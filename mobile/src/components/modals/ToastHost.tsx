import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/ui/AppText';
import { colors, radius, spacing } from '@/theme/tokens';

type ToastHostProps = {
  visible: boolean;
  message: string;
  variant?: 'success' | 'error' | 'info';
  onHide?: () => void;
};

/** Ephemeral toast pill only — no full-screen layer, touches pass through everywhere else. */
export function ToastHost({ visible, message, variant = 'info' }: ToastHostProps) {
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
        variant === 'success' && styles.success,
        variant === 'error' && styles.error,
        {
          opacity,
          top: insets.top + spacing.md,
          transform: [{ translateY }],
        },
      ]}
    >
      <AppText variant="captionMedium" style={styles.text}>
        {message}
      </AppText>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    alignSelf: 'center',
    backgroundColor: colors.text,
    borderRadius: radius.pill,
    left: spacing.lg,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    position: 'absolute',
    right: spacing.lg,
    zIndex: 9998,
  },
  success: {
    backgroundColor: '#1B7A3E',
  },
  error: {
    backgroundColor: colors.danger,
  },
  text: {
    color: colors.surface,
    textAlign: 'center',
  },
});
