import type { PropsWithChildren } from 'react';
import { Modal, Pressable, StyleSheet, View } from 'react-native';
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

  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable accessibilityRole="button" style={StyleSheet.absoluteFill} onPress={onClose} />
        <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.lg) }]}>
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
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    flex: 1,
    justifyContent: 'flex-end',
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
