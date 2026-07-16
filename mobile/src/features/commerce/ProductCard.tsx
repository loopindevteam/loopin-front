import type { PropsWithChildren } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Badge, Card, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { ProductListItemViewModel } from './commerceDetailMapper';

type ProductCardProps = PropsWithChildren<{
  product: ProductListItemViewModel;
}>;

export function ProductCard({ product, children }: ProductCardProps) {
  return (
    <Card>
      <Stack gap="md">
        <Inline align="center" gap="md">
          <View style={styles.imageFrame}>
            {product.imageUrl ? (
              <Image
                accessibilityLabel={`Imagen de ${product.name}`}
                contentFit="cover"
                source={{ uri: product.imageUrl }}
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
              {product.name}
            </AppText>
            <Badge tone="success">{product.points} pts</Badge>
          </Stack>
        </Inline>
        {children}
      </Stack>
    </Card>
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
});
