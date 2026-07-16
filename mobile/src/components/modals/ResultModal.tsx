import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Stack } from '@/components/ui/Stack';
import { colors, radius, spacing } from '@/theme/tokens';
import { ModalShell } from './ModalShell';
import type { ResultVariant } from './resultPresets';

export type ResultModalProps = {
  visible: boolean;
  onClose: () => void;
  variant?: ResultVariant;
  title: string;
  message: string;
  primaryLabel?: string;
  onPrimary?: () => void;
  secondaryLabel?: string;
  onSecondary?: () => void;
};

export function ResultModal({
  visible,
  onClose,
  variant = 'success',
  title,
  message,
  primaryLabel = 'Listo',
  onPrimary,
  secondaryLabel,
  onSecondary,
}: ResultModalProps) {
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;
  const isSuccess = variant === 'success';

  useEffect(() => {
    if (!visible) {
      checkScale.setValue(0);
      checkOpacity.setValue(0);
      return;
    }

    Animated.sequence([
      Animated.delay(80),
      Animated.parallel([
        Animated.spring(checkScale, {
          toValue: 1,
          friction: 5,
          tension: 80,
          useNativeDriver: true,
        }),
        Animated.timing(checkOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [checkOpacity, checkScale, visible]);

  return (
    <ModalShell visible={visible} onClose={onClose} placement="bottom" size="sm">
      <Stack gap="lg" style={styles.content}>
        <Animated.View
          style={[
            styles.iconWrap,
            isSuccess ? styles.iconSuccess : styles.iconError,
            { opacity: checkOpacity, transform: [{ scale: checkScale }] },
          ]}
        >
          <AppIcon
            color={isSuccess ? '#1B7A3E' : colors.danger}
            name={isSuccess ? 'checkmark-circle' : 'close-circle'}
            size={54}
          />
        </Animated.View>

        <Stack gap="sm" style={styles.copy}>
          <AppText variant="title" style={styles.title}>
            {title}
          </AppText>
          <AppText muted style={styles.message}>
            {message}
          </AppText>
        </Stack>

        <Stack gap="sm" style={styles.actions}>
          <Button
            onPress={() => {
              onPrimary?.();
              onClose();
            }}
          >
            {primaryLabel}
          </Button>
          {secondaryLabel && onSecondary ? (
            <Button
              variant="secondary"
              onPress={() => {
                onSecondary();
                onClose();
              }}
            >
              {secondaryLabel}
            </Button>
          ) : null}
        </Stack>
      </Stack>
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    paddingTop: spacing.sm,
  },
  iconWrap: {
    alignItems: 'center',
    borderRadius: radius.xl,
    height: 84,
    justifyContent: 'center',
    width: 84,
  },
  iconSuccess: {
    backgroundColor: '#E8F8EE',
  },
  iconError: {
    backgroundColor: '#FDECEC',
  },
  copy: {
    alignItems: 'center',
    width: '100%',
  },
  title: {
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
  },
  actions: {
    width: '100%',
  },
});
