import { Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';

type SectionEmptyCardProps = {
  title: string;
  icon: AppIconName;
  onPress: () => void;
  /** When true, fills available width (list sections). Default false for horizontal home tracks. */
  fullWidth?: boolean;
};

export function SectionEmptyCard({
  title,
  icon,
  onPress,
  fullWidth = false,
}: SectionEmptyCardProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.root,
        fullWidth ? styles.fullWidth : styles.fixedWidth,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.icon}>
        <AppIcon color={colors.primary} name={icon} size={28} />
      </View>
      <AppText variant="bodyMedium" style={styles.title}>
        {title}
      </AppText>
      <AppIcon color={colors.primary} name="arrow-forward" size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radius.xl,
    flexDirection: 'row',
    gap: spacing.md,
    minHeight: 112,
    padding: spacing.lg,
  },
  fixedWidth: {
    width: 300,
  },
  fullWidth: {
    width: '100%',
  },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  title: { flex: 1 },
  pressed: { opacity: 0.8 },
});
