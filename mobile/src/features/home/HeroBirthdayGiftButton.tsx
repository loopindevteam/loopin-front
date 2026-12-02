import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { AppIcon } from '@/components/ui';
import { useBirthdayCoupons } from '@/hooks/cliente';
import { colors, radius, spacing } from '@/theme/tokens';
import { BirthdayGiftModal } from './BirthdayGiftModal';

type HeroBirthdayGiftButtonProps = {
  /** Darker glass for solid commerce-colored heroes. */
  branded?: boolean;
};

/** Shared hero trailing control — birthday gift (same as Home). */
export function HeroBirthdayGiftButton({ branded = false }: HeroBirthdayGiftButtonProps) {
  const birthday = useBirthdayCoupons();
  const [open, setOpen] = useState(false);

  return (
    <>
      <Pressable
        accessibilityLabel="Regalo de cumpleaños"
        accessibilityRole="button"
        hitSlop={8}
        onPress={() => setOpen(true)}
        style={[styles.giftButton, branded ? styles.branded : null]}
      >
        <AppIcon color={colors.surface} name="gift-outline" size={17} />
      </Pressable>
      <BirthdayGiftModal
        visible={open}
        onClose={() => setOpen(false)}
        isLoading={birthday.isInitialLoading}
        isError={Boolean(birthday.errorMessage)}
        coupons={birthday.coupons}
        onRetry={() => void birthday.refetch()}
      />
    </>
  );
}

const styles = StyleSheet.create({
  giftButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderRadius: radius.pill,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  branded: {
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
    borderColor: 'rgba(255,255,255,0.18)',
  },
});
