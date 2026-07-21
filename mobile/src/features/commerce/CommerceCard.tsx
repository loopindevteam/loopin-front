import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, Badge, Card, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { CommerceListItemViewModel } from './commerceMapper';

type CommerceCardProps = {
  commerce: CommerceListItemViewModel;
  onPress?: (commerce: CommerceListItemViewModel) => void;
};

export function CommerceCard({ commerce, onPress }: CommerceCardProps) {
  return (
    <Pressable
      accessibilityLabel={`Comercio ${commerce.name}, rubro ${commerce.rubroName}`}
      accessibilityRole={onPress ? 'button' : undefined}
      disabled={!onPress}
      onPress={onPress ? () => onPress(commerce) : undefined}
      style={({ pressed }) => [pressed && onPress ? styles.pressed : null]}
    >
      <Card elevated>
        <Stack gap="md">
          <View
            style={[
              styles.logoFrame,
              { backgroundColor: commerce.imageUrl ? colors.surface : commerce.color },
            ]}
          >
            {commerce.imageUrl ? (
              <Image
                accessibilityLabel={`Imagen de ${commerce.name}`}
                contentFit="cover"
                source={{ uri: commerce.imageUrl }}
                style={styles.logo}
                transition={140}
              />
            ) : (
              <AppIcon color={colors.surface} name="storefront" size={26} />
            )}
          </View>

          <Stack gap="xs" style={styles.content}>
            <Inline justify="space-between" gap="sm" align="flex-start">
              <AppText variant="subtitle" style={styles.title}>
                {commerce.name}
              </AppText>
              <Badge tone="neutral">{commerce.rubroName}</Badge>
            </Inline>
            {commerce.address ? (
              <Inline align="center" gap="xs"><AppIcon color={colors.textMuted} name="location-outline" size={16} /><AppText variant="caption" numberOfLines={1} muted>{commerce.address}</AppText></Inline>
            ) : null}
          </Stack>
        </Stack>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressed: {
    opacity: 0.86,
  },
  logoFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    width: '100%',
    height: 154,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceElevated,
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  initials: {
    color: colors.text,
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    flex: 1,
    paddingRight: spacing.sm,
  },
});
