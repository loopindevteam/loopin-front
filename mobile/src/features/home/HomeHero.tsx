import { Image } from 'expo-image';
import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native';
import { AppText, ClienteHeroHeader } from '@/components/ui';
import type { CommerceListItemViewModel } from '@/features/commerce/commerceMapper';
import { colors, spacing } from '@/theme/tokens';

const LOGO_ITEM_WIDTH = 66;
const LOGO_GAP = spacing.md;
const STEP = LOGO_ITEM_WIDTH + LOGO_GAP;
const PX_PER_SECOND = 22;

type HomeHeroProps = {
  scrollY: Animated.Value;
  firstName: string;
  photoUrl?: string | null;
  commercePoints?: number | null;
  commerces: CommerceListItemViewModel[];
  selectedCommerceId: string | null;
  onProfilePress: () => void;
  onCommercePress: (commerce: CommerceListItemViewModel) => void;
};

export function HomeHero({
  scrollY,
  firstName,
  photoUrl,
  commercePoints,
  commerces,
  selectedCommerceId,
  onProfilePress,
  onCommercePress,
}: HomeHeroProps) {
  const marqueeX = useRef(new Animated.Value(0)).current;
  const showPoints = typeof commercePoints === 'number';
  const visibleCommerces = commerces.slice(0, 12);
  const loopItems = useMemo(
    () => (visibleCommerces.length > 1 ? [...visibleCommerces, ...visibleCommerces] : visibleCommerces),
    [visibleCommerces]
  );
  const loopWidth = visibleCommerces.length * STEP;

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
    <ClienteHeroHeader
      scrollY={scrollY}
      eyebrow="¡Bienvenido!"
      title={firstName || 'Cliente'}
      identityImage={photoUrl}
      fallbackIcon="person"
      rightIcon={showPoints ? 'star' : undefined}
      rightCount={showPoints ? commercePoints : undefined}
      rightCountSuffix=" pts"
      onIdentityPress={onProfilePress}
      expandedContent={
        <>
          <AppText variant="caption" style={styles.selectorLabel}>
            Elegí un comercio
          </AppText>
          <View style={styles.marqueeClip}>
            <Animated.View
              style={[styles.commerceTrack, { transform: [{ translateX: marqueeX }] }]}
            >
              {loopItems.map((commerce, index) => {
                const selected = commerce.id === selectedCommerceId;
                return (
                  <Pressable
                    key={`${commerce.id}-${index}`}
                    onPress={() => onCommercePress(commerce)}
                    style={styles.commerceItem}
                  >
                    <View style={[styles.commerceLogo, selected && styles.commerceLogoSelected]}>
                      {commerce.imageUrl ? (
                        <Image
                          source={{ uri: commerce.imageUrl }}
                          contentFit="cover"
                          style={styles.image}
                        />
                      ) : (
                        <AppText variant="captionMedium" style={styles.commerceInitials}>
                          {commerce.initials}
                        </AppText>
                      )}
                    </View>
                    <AppText numberOfLines={1} variant="caption" style={styles.commerceName}>
                      {commerce.name}
                    </AppText>
                  </Pressable>
                );
              })}
            </Animated.View>
          </View>
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  selectorLabel: { color: '#EEEAFE', marginBottom: spacing.sm },
  marqueeClip: {
    overflow: 'hidden',
    paddingBottom: spacing.xs,
    width: '100%',
  },
  commerceTrack: {
    flexDirection: 'row',
    gap: LOGO_GAP,
    paddingRight: spacing.lg,
  },
  commerceItem: { alignItems: 'center', gap: spacing.xs, width: LOGO_ITEM_WIDTH },
  commerceLogo: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: 'transparent',
    borderRadius: 28,
    borderWidth: 3,
    height: 56,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 56,
  },
  commerceLogoSelected: { borderColor: '#FFCF5C' },
  image: { height: '100%', width: '100%' },
  commerceInitials: { color: colors.primary },
  commerceName: { color: colors.surface, maxWidth: LOGO_ITEM_WIDTH, textAlign: 'center' },
});
