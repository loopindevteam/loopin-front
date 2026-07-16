import type { PropsWithChildren } from 'react';
import { useEffect, useRef } from 'react';
import { Animated, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppIcon } from './AppIcon';
import { AppText } from './AppText';
import { Button } from './Button';
import { Inline } from './Inline';
import { Stack } from './Stack';

type InfoSheetAction = {
  label: string;
  onPress: () => void;
};

type InfoSheetProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  title: string;
  primaryAction?: InfoSheetAction;
  secondaryAction?: InfoSheetAction;
}>;

export function InfoSheet({
  visible,
  onClose,
  title,
  children,
  primaryAction,
  secondaryAction,
}: InfoSheetProps) {
  const insets = useSafeAreaInsets();
  const overlayOpacity = useRef(new Animated.Value(0)).current;
  const sheetTranslate = useRef(new Animated.Value(40)).current;

  useEffect(() => {
    if (!visible) {
      overlayOpacity.setValue(0);
      sheetTranslate.setValue(40);
      return;
    }

    Animated.parallel([
      Animated.timing(overlayOpacity, {
        toValue: 1,
        duration: 220,
        useNativeDriver: true,
      }),
      Animated.timing(sheetTranslate, {
        toValue: 0,
        duration: 260,
        useNativeDriver: true,
      }),
    ]).start();
  }, [overlayOpacity, sheetTranslate, visible]);

  return (
    <Modal animationType="none" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
          <Pressable accessibilityRole="button" style={StyleSheet.absoluteFill} onPress={onClose} />
        </Animated.View>
        <Animated.View
          style={[
            styles.sheet,
            {
              paddingBottom: Math.max(insets.bottom, spacing.lg),
              transform: [{ translateY: sheetTranslate }],
            },
          ]}
        >
          <Inline align="center" justify="space-between" gap="md">
            <AppText variant="subtitle" style={styles.title}>
              {title}
            </AppText>
            <Pressable accessibilityRole="button" accessibilityLabel="Cerrar" hitSlop={8} onPress={onClose}>
              <AppIcon name="close" size={22} />
            </Pressable>
          </Inline>

          <View style={styles.body}>{children}</View>

          {primaryAction || secondaryAction ? (
            <Stack gap="sm">
              {primaryAction ? (
                <Button
                  onPress={() => {
                    primaryAction.onPress();
                  }}
                >
                  {primaryAction.label}
                </Button>
              ) : null}
              {secondaryAction ? (
                <Button
                  variant="secondary"
                  onPress={() => {
                    secondaryAction.onPress();
                  }}
                >
                  {secondaryAction.label}
                </Button>
              ) : null}
            </Stack>
          ) : null}
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    gap: spacing.md,
    maxHeight: '80%',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  title: {
    flex: 1,
  },
  body: {
    gap: spacing.sm,
  },
});
