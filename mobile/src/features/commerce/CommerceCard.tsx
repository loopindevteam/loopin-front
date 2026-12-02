import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText } from '@/components/ui';
import { CommerceLogo } from '@/features/commerce/CommerceLogo';
import { colors, radius, spacing } from '@/theme/tokens';
import type { CommerceListItemViewModel } from './commerceMapper';

type CommerceCardProps = {
  commerce: CommerceListItemViewModel;
  isAdhered: boolean;
  isAdhering?: boolean;
  onPress?: (commerce: CommerceListItemViewModel) => void;
  onAdherir?: (commerce: CommerceListItemViewModel) => void;
};

/** Puerto de `CardRest.tsx` (web) — fila horizontal compacta, no card vertical grande. */
export function CommerceCard({ commerce, isAdhered, isAdhering, onPress, onAdherir }: CommerceCardProps) {
  return (
    <Pressable
      accessibilityLabel={`Comercio ${commerce.name}`}
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress ? () => onPress(commerce) : undefined}
      style={({ pressed }) => [styles.row, pressed && onPress ? styles.pressed : null]}
    >
      <CommerceLogo
        fallbackColor={commerce.color}
        imageUrl={commerce.imageUrl}
        initials={commerce.initials}
        name={commerce.name}
        size={56}
      />

      <AppText numberOfLines={2} style={styles.title}>
        {commerce.name}
      </AppText>

      <Pressable
        accessibilityLabel={isAdhered ? 'Adherido' : 'Quiero adherirme'}
        disabled={isAdhered || !onAdherir}
        hitSlop={8}
        onPress={() => onAdherir?.(commerce)}
        style={[styles.adhereButton, isAdhered ? styles.adhereButtonDone : styles.adhereButtonPending]}
      >
        {isAdhering ? (
          <ActivityIndicator color={colors.surface} size="small" />
        ) : (
          <AppIcon color={isAdhered ? colors.success : colors.surface} name={isAdhered ? 'checkmark' : 'add'} size={18} />
        )}
      </Pressable>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.85,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  adhereButton: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    flexShrink: 0,
  },
  adhereButtonPending: {
    backgroundColor: colors.primary,
  },
  adhereButtonDone: {
    backgroundColor: colors.successSoft,
  },
});
