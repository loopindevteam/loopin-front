import type { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { ModalShell } from '@/components/modals/ModalShell';
import { spacing } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';
import { Button } from './Button';
import { Stack } from './Stack';

type InfoSheetAction = {
  label: string;
  onPress: () => void;
};

type InfoSheetProps = PropsWithChildren<{
  visible: boolean;
  onClose: () => void;
  title: string;
  icon?: AppIconName;
  primaryAction?: InfoSheetAction;
  secondaryAction?: InfoSheetAction;
}>;

/** Bottom sheet info — built on ModalShell for consistent enter/exit animation. */
export function InfoSheet({
  visible,
  onClose,
  title,
  icon,
  children,
  primaryAction,
  secondaryAction,
}: InfoSheetProps) {
  return (
    <ModalShell visible={visible} onClose={onClose} placement="bottom" size="md">
      <Stack gap="md" style={styles.header}>
        {icon ? (
          <View style={styles.iconWrap}>
            <AppIcon name={icon} size={32} />
          </View>
        ) : null}
        <AppText variant="subtitle" style={styles.title}>
          {title}
        </AppText>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar"
          hitSlop={8}
          onPress={onClose}
          style={styles.closeBtn}
        >
          <AppIcon name="close" size={22} />
        </Pressable>
      </Stack>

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
    </ModalShell>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    position: 'relative',
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    paddingHorizontal: spacing.xl,
    textAlign: 'center',
  },
  closeBtn: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  body: {
    gap: spacing.md,
  },
});
