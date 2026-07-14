import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import { Badge, Card, Divider, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { PromotionListItemViewModel } from './commerceDetailMapper';

type PromotionCardProps = {
  promotion: PromotionListItemViewModel;
};

export function PromotionCard({ promotion }: PromotionCardProps) {
  return (
    <Card elevated>
      <Stack gap="md">
        <View style={styles.imageFrame}>
          {promotion.imageUrl ? (
            <Image
              accessibilityLabel={`Imagen de ${promotion.title}`}
              contentFit="cover"
              source={{ uri: promotion.imageUrl }}
              style={styles.image}
              transition={140}
            />
          ) : (
            <AppText muted>Sin imagen</AppText>
          )}
        </View>
        <Inline justify="space-between" align="flex-start" gap="md">
          <Stack gap="xs" style={styles.content}>
            <AppText variant="subtitle">{promotion.title}</AppText>
            <AppText muted>Vence: {promotion.expiresAt ?? 'Sin fecha'}</AppText>
          </Stack>
          <Badge tone="primary">{promotion.code}</Badge>
        </Inline>
        <Divider />
        <Inline justify="space-between">
          <AppText variant="caption" muted>
            Usos disponibles
          </AppText>
          <AppText variant="caption">{promotion.remainingUses}</AppText>
        </Inline>
        {promotion.terms ? (
          <AppText variant="caption" muted>
            {promotion.terms}
          </AppText>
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
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    minHeight: 132,
    padding: spacing.lg,
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  content: {
    flex: 1,
  },
});
