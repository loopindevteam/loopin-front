import type { PropsWithChildren } from 'react';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { Badge, Card, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius } from '@/theme/tokens';

type ProductOfferCardProps = PropsWithChildren<{
  name: string;
  points: number;
  imageUrl?: string | null;
  onPress?: () => void;
}>;

export function ProductOfferCard({
  name,
  points,
  imageUrl,
  onPress,
  children,
}: ProductOfferCardProps) {
  const content = (
    <Card>
      <Stack gap="md">
        <Inline align="center" gap="md">
          <View style={styles.imageFrame}>
            {imageUrl ? (
              <Image
                accessibilityLabel={`Imagen de ${name}`}
                contentFit="cover"
                source={{ uri: imageUrl }}
                style={styles.image}
                transition={140}
              />
            ) : (
              <AppText variant="caption" muted>
                —
              </AppText>
            )}
          </View>
          <Stack gap="xs" style={styles.content}>
            <AppText variant="subtitle" numberOfLines={2} style={styles.title}>
              {name}
            </AppText>
            <Badge tone="success">{points.toLocaleString('es-AR')} pts</Badge>
          </Stack>
        </Inline>
        {children}
      </Stack>
    </Card>
  );

  if (!onPress) return content;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={name}
      onPress={onPress}
      style={({ pressed }) => (pressed ? styles.pressed : undefined)}
    >
      {content}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  imageFrame: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: radius.md,
    height: 72,
    justifyContent: 'center',
    overflow: 'hidden',
    width: 72,
  },
  image: {
    height: '100%',
    width: '100%',
  },
  content: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    flexShrink: 1,
  },
  pressed: {
    opacity: 0.85,
  },
});
