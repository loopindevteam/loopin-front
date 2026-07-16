import { Image } from 'expo-image';
import { Pressable, StyleSheet, View } from 'react-native';
import { AppIcon, AppText, Stack } from '@/components/ui';
import type { ClienteCouponViewModel } from '@/features/coupons/clienteCouponMapper';
import type { BirthdayCouponViewModel } from '@/features/coupons/birthdayCouponMapper';
import type { CommerceListItemViewModel } from '@/features/commerce/commerceMapper';
import { ProductOfferCard } from '@/features/commerce/ProductOfferCard';
import type { ProductListItemViewModel, PromotionListItemViewModel } from '@/features/commerce/commerceDetailMapper';
import { colors, radius, spacing } from '@/theme/tokens';

type VisualCardProps = {
  imageUrl: string | null;
  title: string;
  badge?: string;
  meta?: string;
  fallbackIcon: 'fast-food-outline' | 'pricetag-outline' | 'ticket-outline' | 'gift-outline';
  onPress: () => void;
};

function VisualCard({ imageUrl, title, badge, meta, fallbackIcon, onPress }: VisualCardProps) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.imageFrame}>
        {imageUrl ? (
          <Image source={{ uri: imageUrl }} contentFit="cover" style={styles.image} transition={140} />
        ) : (
          <AppIcon color={colors.primary} name={fallbackIcon} size={38} />
        )}
        {badge ? (
          <View style={styles.badge}>
            <AppText variant="captionMedium" style={styles.badgeText}>
              {badge}
            </AppText>
          </View>
        ) : null}
      </View>
      <Stack gap="xs" style={styles.copy}>
        <AppText numberOfLines={2} variant="bodyMedium">
          {title}
        </AppText>
        {meta ? (
          <AppText numberOfLines={1} variant="caption" muted>
            {meta}
          </AppText>
        ) : null}
      </Stack>
    </Pressable>
  );
}

export function HomeProductCard({ product, onPress }: { product: ProductListItemViewModel; onPress: () => void }) {
  return (
    <View style={styles.offerWrap}>
      <ProductOfferCard
        name={product.name}
        points={product.points}
        imageUrl={product.imageUrl}
        onPress={onPress}
      />
    </View>
  );
}

export function HomeOfferCard({ offer, onPress }: { offer: PromotionListItemViewModel; onPress: () => void }) {
  return (
    <VisualCard
      imageUrl={offer.imageUrl}
      title={offer.title}
      badge="OFERTA"
      meta={offer.expiresAt ? `Hasta ${offer.expiresAt}` : 'Disponible ahora'}
      fallbackIcon="pricetag-outline"
      onPress={onPress}
    />
  );
}

export function HomeCouponCard({
  coupon,
  commerce,
  onPress,
}: {
  coupon: ClienteCouponViewModel;
  commerce?: CommerceListItemViewModel;
  onPress: () => void;
}) {
  return (
    <VisualCard
      imageUrl={commerce?.imageUrl ?? null}
      title={coupon.productName}
      badge={coupon.code}
      meta={coupon.branchName}
      fallbackIcon="ticket-outline"
      onPress={onPress}
    />
  );
}

export function HomeBirthdayCard({ coupon, onPress }: { coupon: BirthdayCouponViewModel; onPress: () => void }) {
  return <VisualCard imageUrl={coupon.imageUrl} title={coupon.title} badge="REGALO" meta={coupon.businessName} fallbackIcon="gift-outline" onPress={onPress} />;
}

const styles = StyleSheet.create({
  offerWrap: {
    width: 280,
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    width: 172,
  },
  imageFrame: {
    alignItems: 'center',
    backgroundColor: colors.primarySoft,
    height: 128,
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
  },
  image: { height: '100%', width: '100%' },
  badge: {
    backgroundColor: colors.primary,
    borderRadius: radius.lg,
    bottom: spacing.sm,
    left: spacing.sm,
    maxWidth: 150,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    position: 'absolute',
  },
  badgeText: { color: colors.surface },
  copy: { minHeight: 72, padding: spacing.md },
  pressed: { opacity: 0.82 },
});
