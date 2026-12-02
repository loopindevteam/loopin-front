import { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { AnimatedCountText } from '@/components/ui/AnimatedCountText';
import { AppIcon } from '@/components/ui/AppIcon';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Stack } from '@/components/ui/Stack';
import { useClosingSnapshot } from '@/hooks/useClosingSnapshot';
import { duration, easing, motionDuration, spring } from '@/theme/motion';
import { colors, radius, spacing } from '@/theme/tokens';
import { ModalShell } from './ModalShell';
import type { ResultMetric, ResultVariant } from './resultPresets';

export type ResultModalProps = {
  visible: boolean;
  onClose: () => void;
  variant?: ResultVariant;
  title: string;
  message: string;
  /** Optional animated metric (e.g. points gained). */
  metric?: ResultMetric | null;
  /** Optional code shown for copy (e.g. coupon generated) */
  code?: string | null;
  onCodeCopied?: () => void;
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
  metric,
  code,
  onCodeCopied,
  primaryLabel = 'Listo',
  onPrimary,
  secondaryLabel,
  onSecondary,
}: ResultModalProps) {
  const checkScale = useRef(new Animated.Value(0)).current;
  const checkOpacity = useRef(new Animated.Value(0)).current;

  const display = useClosingSnapshot(visible, {
    variant,
    title,
    message,
    metric,
    code,
    primaryLabel,
    secondaryLabel,
    onPrimary,
    onSecondary,
    onCodeCopied,
  });

  const isSuccess = display.variant === 'success';
  const displayCode = display.code?.trim() ? display.code.trim() : null;
  const displayMetric =
    display.metric && Number.isFinite(display.metric.value) ? display.metric : null;

  useEffect(() => {
    if (!visible) return;

    // Reset only on open so exit keeps icon visible while the shell slides away.
    checkScale.setValue(0);
    checkOpacity.setValue(0);

    Animated.sequence([
      Animated.delay(motionDuration(duration.base)),
      Animated.parallel([
        Animated.spring(checkScale, {
          toValue: 1,
          friction: spring.friction,
          tension: spring.tension,
          useNativeDriver: true,
        }),
        Animated.timing(checkOpacity, {
          toValue: 1,
          duration: motionDuration(duration.fast),
          easing: easing.enter,
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [checkOpacity, checkScale, visible]);

  async function handleCopyCode() {
    if (!displayCode) return;
    await Clipboard.setStringAsync(displayCode);
    display.onCodeCopied?.();
  }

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
            {display.title}
          </AppText>
          <AppText muted style={styles.message}>
            {display.message}
          </AppText>
        </Stack>

        {displayMetric ? (
          <Stack gap="xs" style={styles.metric}>
            <AnimatedCountText
              key={`${visible}-${displayMetric.value}`}
              from={0}
              value={displayMetric.value}
              prefix={displayMetric.prefix}
              suffix={displayMetric.suffix}
              durationMs={duration.slow}
              variant="title"
              style={styles.metricValue}
            />
            {displayMetric.label ? (
              <AppText variant="caption" muted style={styles.metricLabel}>
                {displayMetric.label}
              </AppText>
            ) : null}
          </Stack>
        ) : null}

        {displayCode ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Copiar código ${displayCode}`}
            onPress={() => {
              void handleCopyCode();
            }}
            style={({ pressed }) => [styles.codeBlock, pressed && styles.codeBlockPressed]}
          >
            <AppText variant="caption" muted style={styles.codeLabel}>
              Código
            </AppText>
            <View style={styles.codeRow}>
              <AppText variant="subtitle" style={styles.codeValue}>
                {displayCode}
              </AppText>
              <AppIcon color={colors.primary} name="copy-outline" size={20} />
            </View>
          </Pressable>
        ) : null}

        <Stack gap="sm" style={styles.actions}>
          <Button
            onPress={() => {
              display.onPrimary?.();
              onClose();
            }}
          >
            {display.primaryLabel}
          </Button>
          {display.secondaryLabel ? (
            <Button
              variant="secondary"
              onPress={() => {
                display.onSecondary?.();
                onClose();
              }}
            >
              {display.secondaryLabel}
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
  metric: {
    alignItems: 'center',
    width: '100%',
  },
  metricValue: {
    color: colors.primary,
    textAlign: 'center',
  },
  metricLabel: {
    textAlign: 'center',
  },
  codeBlock: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    width: '100%',
  },
  codeBlockPressed: {
    opacity: 0.85,
  },
  codeLabel: {
    textAlign: 'center',
  },
  codeRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'center',
  },
  codeValue: {
    letterSpacing: 1.2,
    textAlign: 'center',
  },
  actions: {
    width: '100%',
  },
});
