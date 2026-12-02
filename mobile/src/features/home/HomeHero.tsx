import { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText, ClienteHeroHeader, Inline } from '@/components/ui';
import { BirthdayGiftModal } from './BirthdayGiftModal';
import type { BirthdayCouponViewModel } from '@/features/coupons/birthdayCouponMapper';
import { CommerceLogo } from '@/features/commerce/CommerceLogo';
import type { CommerceListItemViewModel } from '@/features/commerce/commerceMapper';
import { duration, easing, motionDuration, stagger } from '@/theme/motion';
import { colors, radius, spacing } from '@/theme/tokens';

const LOGO_ITEM_WIDTH = 78;
const LOGO_GAP = spacing.sm;
const STEP = LOGO_ITEM_WIDTH + LOGO_GAP;
const PX_PER_SECOND = 22;

type HomeHeroProps = {
  scrollY: Animated.Value;
  firstName: string;
  /** Public handle — same as perfil eyebrow (`@username`). */
  username?: string | null;
  /** Numeric client id when backend sends `cli_id` (`#123`). */
  clientId?: number | null;
  /** Iniciales nombre+apellido (máx. 2) — siempre en avatar de perfil. */
  initials?: string;
  commercePoints?: number | null;
  commerces: CommerceListItemViewModel[];
  selectedCommerceId: string | null;
  /** Adhered commerce count — mirrors web's `mostrarCopyExplorar` copy switch. */
  ownCommerceCount: number;
  birthdayCoupons: BirthdayCouponViewModel[];
  isBirthdayLoading: boolean;
  isBirthdayError: boolean;
  onBirthdayRetry: () => void;
  onProfilePress: () => void;
  onCommercePress: (commerce: CommerceListItemViewModel) => void;
  onExplorePress: () => void;
};

export function HomeHero({
  scrollY,
  firstName,
  username,
  clientId,
  initials,
  commercePoints,
  commerces,
  selectedCommerceId,
  ownCommerceCount,
  birthdayCoupons,
  isBirthdayLoading,
  isBirthdayError,
  onBirthdayRetry,
  onProfilePress,
  onCommercePress,
  onExplorePress,
}: HomeHeroProps) {
  const marqueeX = useRef(new Animated.Value(0)).current;
  const rowReveal = useRef(new Animated.Value(0)).current;
  const [giftOpen, setGiftOpen] = useState(false);
  const showPoints = typeof commercePoints === 'number';
  const identitySubtitle =
    typeof clientId === 'number' && clientId > 0
      ? `#${clientId}`
      : username?.trim()
        ? `@${username.trim()}`
        : null;
  const exploreLabel = ownCommerceCount <= 1 ? 'Explorá comercios' : 'Comercios registrados';
  const visibleCommerces = commerces.slice(0, 12);
  const loopItems = useMemo(
    () => (visibleCommerces.length > 1 ? [...visibleCommerces, ...visibleCommerces] : visibleCommerces),
    [visibleCommerces]
  );
  const loopWidth = visibleCommerces.length * STEP;

  useEffect(() => {
    Animated.timing(rowReveal, {
      toValue: 1,
      duration: motionDuration(duration.slow),
      delay: motionDuration(stagger),
      easing: easing.enter,
      useNativeDriver: true,
    }).start();
  }, [rowReveal]);

  useEffect(() => {
    if (visibleCommerces.length <= 1) {
      marqueeX.setValue(0);
      return;
    }

    marqueeX.setValue(0);
    const durationMs = Math.round((loopWidth / PX_PER_SECOND) * 1000);
    const loop = Animated.loop(
      Animated.timing(marqueeX, {
        toValue: -loopWidth,
        duration: durationMs,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    );

    loop.start();
    return () => {
      loop.stop();
      marqueeX.setValue(0);
    };
  }, [loopWidth, marqueeX, visibleCommerces.length]);

  return (
    <>
      <ClienteHeroHeader
        scrollY={scrollY}
        eyebrow="¡Bienvenido!"
        title={firstName || 'Cliente'}
        subtitle={identitySubtitle}
        initials={initials}
        identityShape="circle"
        onIdentityPress={onProfilePress}
        compactContent={
          <Inline gap="xs">
            {showPoints ? (
              <View style={styles.pointsPill}>
                <AppIcon color="#FFCF5C" name="star" size={14} />
                <AppText numberOfLines={1} style={styles.pointsText} variant="captionMedium">
                  {commercePoints} pts
                </AppText>
              </View>
            ) : null}
            <Pressable
              accessibilityLabel="Regalo de cumpleaños"
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setGiftOpen(true)}
              style={styles.giftButton}
            >
              <AppIcon color={colors.surface} name="gift-outline" size={17} />
            </Pressable>
          </Inline>
        }
        expandedContent={
          <Animated.View
            style={{
              opacity: rowReveal,
              transform: [
                {
                  translateY: rowReveal.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }),
                },
              ],
            }}
          >
            <Pressable
              accessibilityRole="button"
              onPress={onExplorePress}
              style={styles.explorePill}
            >
              <AppText numberOfLines={1} style={styles.explorePillText} variant="caption">
                {exploreLabel}
              </AppText>
            </Pressable>
            <View style={styles.marqueeClip}>
              <Animated.View
                style={[styles.commerceTrack, { transform: [{ translateX: marqueeX }] }]}
              >
                {loopItems.map((commerce, index) => {
                  const selected = commerce.id === selectedCommerceId;
                  return (
                    <Pressable
                      accessibilityLabel={`Abrir ${commerce.name}`}
                      accessibilityRole="button"
                      key={`${commerce.id}-${index}`}
                      onPress={() => onCommercePress(commerce)}
                      style={styles.commerceItem}
                    >
                      <CommerceLogo
                        imageUrl={commerce.imageUrl}
                        initials={commerce.initials}
                        name={commerce.name}
                        selected={selected}
                        size={68}
                      />
                    </Pressable>
                  );
                })}
              </Animated.View>
            </View>
          </Animated.View>
        }
      />

      <BirthdayGiftModal
        coupons={birthdayCoupons}
        isError={isBirthdayError}
        isLoading={isBirthdayLoading}
        onClose={() => setGiftOpen(false)}
        onRetry={onBirthdayRetry}
        visible={giftOpen}
      />
    </>
  );
}

const styles = StyleSheet.create({
  pointsPill: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pointsText: { color: colors.surface },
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
  explorePill: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderRadius: radius.pill,
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
  },
  explorePillText: { color: colors.surface, fontWeight: '600' },
  marqueeClip: {
    overflow: 'hidden',
    width: '100%',
  },
  commerceTrack: {
    flexDirection: 'row',
    gap: LOGO_GAP,
    paddingRight: spacing.lg,
  },
  commerceItem: { alignItems: 'center', width: LOGO_ITEM_WIDTH },
});
