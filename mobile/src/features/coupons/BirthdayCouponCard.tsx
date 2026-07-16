import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import { Badge, Card, Divider, Inline, Stack, AppText } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';
import type { BirthdayCouponViewModel } from './birthdayCouponMapper';

type BirthdayCouponCardProps = {
  coupon: BirthdayCouponViewModel;
};

export function BirthdayCouponCard({ coupon }: BirthdayCouponCardProps) {
  const [showTerms, setShowTerms] = useState(false);
  return (
    <Card elevated accessibilityLabel={`Cupón ${coupon.title} en ${coupon.businessName}`}>
      <Stack gap="md">
        <View style={styles.imageFrame}>
          {coupon.imageUrl ? (
            <Image
              accessibilityLabel={`Imagen de ${coupon.title}`}
              contentFit="cover"
              source={{ uri: coupon.imageUrl }}
              style={styles.image}
              transition={160}
            />
          ) : (
            <View style={styles.imageFallback}>
              <AppText muted>Sin imagen</AppText>
            </View>
          )}
        </View>

        <Stack gap="xs">
          <Inline justify="space-between" align="flex-start" gap="md">
            <Stack gap="xs" style={styles.titleBlock}>
              <AppText variant="subtitle">{coupon.title}</AppText>
              <AppText muted>{coupon.businessName}</AppText>
            </Stack>
            <Badge tone="primary">{coupon.code}</Badge>
          </Inline>
        </Stack>

        <Divider />

        <Inline justify="space-between" align="flex-start" gap="lg">
          <Stack gap="xs" style={styles.metaBlock}>
            <AppText variant="caption" muted>
              Vence
            </AppText>
            <AppText>{coupon.expiresAt ?? 'Sin fecha'}</AppText>
          </Stack>
          <Stack gap="xs" style={styles.metaBlock}>
            <AppText variant="caption" muted>
              Usos disponibles
            </AppText>
            <AppText>{coupon.remainingUses}</AppText>
          </Stack>
        </Inline>

        {coupon.terms ? <Pressable accessibilityRole="button" onPress={() => setShowTerms((value) => !value)}><AppText variant="captionMedium" style={styles.termsLink}>{showTerms ? 'Ocultar condiciones' : 'Ver condiciones'}</AppText></Pressable> : null}
        {showTerms && coupon.terms ? <AppText variant="caption" muted>{coupon.terms}</AppText> : null}
      </Stack>
    </Card>
  );
}

const styles = StyleSheet.create({
  imageFrame: {
    overflow: 'hidden',
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  image: {
    width: '100%',
    aspectRatio: 16 / 9,
  },
  imageFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    aspectRatio: 16 / 9,
    padding: spacing.lg,
  },
  titleBlock: {
    flex: 1,
  },
  metaBlock: {
    flex: 1,
  },
  termsLink: { color: colors.primary },
});
