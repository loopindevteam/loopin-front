import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Badge, Card, Inline, Stack, AppText } from '@/components/ui';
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
        <Inline gap="md" align="center">
          <View style={[styles.logoFrame, commerce.color ? { backgroundColor: commerce.color } : null]}>
            {commerce.imageUrl ? (
              <Image
                accessibilityLabel={`Imagen de ${commerce.name}`}
                contentFit="cover"
                source={{ uri: commerce.imageUrl }}
                style={styles.logo}
                transition={140}
              />
            ) : (
              <AppText variant="subtitle" style={styles.initials}>
                {commerce.initials}
              </AppText>
            )}
          </View>

          <Stack gap="xs" style={styles.content}>
            <Inline justify="space-between" gap="sm" align="flex-start">
              <AppText variant="subtitle" style={styles.title}>
                {commerce.name}
              </AppText>
              <Badge tone="neutral">{commerce.rubroName}</Badge>
            </Inline>
            {commerce.address ? <AppText muted>{commerce.address}</AppText> : null}
            {commerce.phone ? (
              <AppText variant="caption" muted>
                Tel. {commerce.phone}
              </AppText>
            ) : null}
          </Stack>
        </Inline>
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
    width: 72,
    height: 72,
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
