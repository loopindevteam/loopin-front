import type { PropsWithChildren } from 'react';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Badge, Card, Divider, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { ProductListItemViewModel } from './commerceDetailMapper';

type ProductCardProps = PropsWithChildren<{
  product: ProductListItemViewModel;
}>;

export function ProductCard({ product, children }: ProductCardProps) {
  return (
    <Card>
      <Stack gap="md">
        <Inline gap="md" align="center">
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
                Sin imagen
              </AppText>
            )}
          </View>
          <Stack gap="xs" style={styles.content}>
            <Inline justify="space-between" align="flex-start" gap="sm">
              <AppText variant="subtitle" style={styles.title}>
                {product.name}
              </AppText>
              <Badge tone="success">{product.points} pts</Badge>
            </Inline>
            {product.category ? <AppText muted>{product.category}</AppText> : null}
            <AppText variant="caption" muted>
              Disponibles: {product.available}
            </AppText>
          </Stack>
        </Inline>
        {children ? (
          <>
            <Divider />
            {children}
          </>
        ) : null}
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  imageFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    width: 76,
    height: 76,
    borderRadius: radius.lg,
    backgroundColor: colors.surfaceElevated,
    padding: spacing.xs,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
  },
  title: {
    flex: 1,
  },
});
