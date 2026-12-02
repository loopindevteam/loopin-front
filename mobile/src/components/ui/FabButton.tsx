import { Pressable, StyleSheet } from 'react-native';
import { colors, radius, spacing } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';

type FabButtonProps = {
  icon: AppIconName;
  /** Accessibility + caption under the icon when `showLabel`. Prefer short word ("Venta"). */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Offset from bottom (p. ej. tab bar inset). Default 20. */
  bottomInset?: number;
  /** + arriba, label corto abajo (columna). */
  showLabel?: boolean;
};

/** Floating create action — sitúa por encima del tab bar con `bottomInset`. */
export function FabButton({
  icon,
  label,
  onPress,
  disabled,
  bottomInset = 20,
  showLabel = false,
}: FabButtonProps) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        showLabel ? styles.labeled : styles.compact,
        { bottom: bottomInset },
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
      ]}
    >
      <AppIcon color={colors.surface} name={icon} size={showLabel ? 26 : 24} />
      {showLabel ? (
        <AppText numberOfLines={1} style={styles.caption}>
          {label}
        </AppText>
      ) : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  compact: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    zIndex: 20,
  },
  labeled: {
    position: 'absolute',
    right: 16,
    width: 64,
    minHeight: 64,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    elevation: 4,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    zIndex: 20,
  },
  caption: {
    color: colors.surface,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.85,
  },
});
