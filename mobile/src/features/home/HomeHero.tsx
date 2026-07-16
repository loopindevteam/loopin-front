import { Image } from 'expo-image';
import { Animated, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { AppText, ClienteHeroHeader } from '@/components/ui';
import type { CommerceListItemViewModel } from '@/features/commerce/commerceMapper';
import { colors, spacing } from '@/theme/tokens';

type HomeHeroProps = {
  scrollY: Animated.Value;
  firstName: string;
  photoUrl?: string | null;
  /** Points of the selected commerce credential; omit when no selection. */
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
  const showPoints = typeof commercePoints === 'number';

  return (
    <ClienteHeroHeader
      scrollY={scrollY}
      eyebrow="¡Bienvenido!"
      title={firstName || 'Cliente'}
      identityImage={photoUrl}
      fallbackIcon="person"
      rightIcon={showPoints ? 'star' : undefined}
      rightLabel={showPoints ? `${commercePoints.toLocaleString('es-AR')} pts` : undefined}
      onIdentityPress={onProfilePress}
      expandedContent={
        <>
          <AppText variant="caption" style={styles.selectorLabel}>Elegí un comercio</AppText>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.commerceTrack}>
            {commerces.slice(0, 10).map((commerce) => {
              const selected = commerce.id === selectedCommerceId;
              return (
                <Pressable key={commerce.id} onPress={() => onCommercePress(commerce)} style={styles.commerceItem}>
                  <View style={[styles.commerceLogo, selected && styles.commerceLogoSelected]}>
                    {commerce.imageUrl ? (
                      <Image source={{ uri: commerce.imageUrl }} contentFit="cover" style={styles.image} />
                    ) : (
                      <AppText variant="captionMedium" style={styles.commerceInitials}>{commerce.initials}</AppText>
                    )}
                  </View>
                  <AppText numberOfLines={1} variant="caption" style={styles.commerceName}>{commerce.name}</AppText>
                </Pressable>
              );
            })}
          </ScrollView>
        </>
      }
    />
  );
}

const styles = StyleSheet.create({
  selectorLabel: { color: '#EEEAFE', marginBottom: spacing.sm },
  commerceTrack: { gap: spacing.md, paddingRight: spacing.lg },
  commerceItem: { alignItems: 'center', gap: spacing.xs, width: 66 },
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
  commerceName: { color: colors.surface, maxWidth: 66, textAlign: 'center' },
});
