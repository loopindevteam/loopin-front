import type { PropsWithChildren, ReactNode } from 'react';
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { duration, easing, prefersReducedMotion } from '@/theme/motion';
import { colors, radius, spacing } from '@/theme/tokens';
import {
  VISUAL_CARD_HEIGHT,
  VISUAL_CARD_IMAGE_HEIGHT,
  VISUAL_CARD_OFFER_HEIGHT,
  VISUAL_CARD_OFFER_IMAGE_HEIGHT,
  VISUAL_CARD_WIDTH,
} from './VisualCard';

const pulse = new Animated.Value(prefersReducedMotion() ? 1 : 0.55);

if (!prefersReducedMotion()) {
  Animated.loop(
    Animated.sequence([
      Animated.timing(pulse, {
        toValue: 1,
        duration: duration.slow,
        easing: easing.standard,
        useNativeDriver: true,
      }),
      Animated.timing(pulse, {
        toValue: 0.55,
        duration: duration.slow,
        easing: easing.standard,
        useNativeDriver: true,
      }),
    ])
  ).start();
}

type SkeletonBoxProps = {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

export function SkeletonBox({
  width = '100%',
  height = 16,
  borderRadius = radius.md,
  style,
}: SkeletonBoxProps) {
  return (
    <Animated.View
      style={[
        styles.box,
        { width, height, borderRadius, opacity: pulse },
        style,
      ]}
    />
  );
}

export function SkeletonLine({
  width = '100%',
  height = 14,
  style,
}: Omit<SkeletonBoxProps, 'borderRadius'> & { style?: StyleProp<ViewStyle> }) {
  return <SkeletonBox width={width} height={height} borderRadius={radius.sm} style={style} />;
}

type HorizontalSkeletonTrackProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;

export function HorizontalSkeletonTrack({ children, style }: HorizontalSkeletonTrackProps) {
  return <View style={[styles.track, style]}>{children}</View>;
}

type VisualCardSkeletonProps = {
  layout?: 'default' | 'offer';
};

export function VisualCardSkeleton({ layout = 'default' }: VisualCardSkeletonProps) {
  const isOffer = layout === 'offer';
  const height = isOffer ? VISUAL_CARD_OFFER_HEIGHT : VISUAL_CARD_HEIGHT;
  const imageHeight = isOffer ? VISUAL_CARD_OFFER_IMAGE_HEIGHT : VISUAL_CARD_IMAGE_HEIGHT;

  return (
    <View style={[styles.visualCard, { height }]}>
      <SkeletonBox height={imageHeight} borderRadius={0} />
      <View style={styles.visualCardBody}>
        <SkeletonLine width="88%" height={16} />
        <SkeletonLine width="56%" height={12} />
        <SkeletonBox height={32} borderRadius={radius.md} style={styles.visualCardAction} />
      </View>
    </View>
  );
}

type CouponTicketSkeletonProps = {
  compact?: boolean;
};

export function CouponTicketSkeleton({ compact = false }: CouponTicketSkeletonProps) {
  if (compact) {
    return (
      <View style={styles.couponCompact}>
        <SkeletonLine width="40%" height={12} />
        <SkeletonLine width="80%" height={16} />
        <SkeletonLine width="60%" height={12} />
        <SkeletonBox height={28} borderRadius={radius.md} />
      </View>
    );
  }

  return (
    <View style={styles.couponFull}>
      <SkeletonLine width="30%" height={12} />
      <SkeletonLine width="70%" height={18} />
      <SkeletonLine width="50%" height={12} />
      <SkeletonBox height={36} borderRadius={radius.md} />
    </View>
  );
}

export function CredentialCardSkeleton() {
  return (
    <View style={styles.credential}>
      <View style={styles.credentialTop}>
        <SkeletonBox width={48} height={48} borderRadius={radius.lg} />
        <SkeletonBox width={64} height={22} borderRadius={radius.pill} />
      </View>
      <SkeletonLine width="70%" height={18} />
      <SkeletonLine width="45%" height={14} />
      <SkeletonLine width="35%" height={20} />
    </View>
  );
}

export function CommerceCardSkeleton() {
  return (
    <View style={styles.commerce}>
      <SkeletonBox height={154} borderRadius={radius.xl} />
      <View style={styles.commerceBody}>
        <View style={styles.commerceTitleRow}>
          <SkeletonLine width="55%" height={18} />
          <SkeletonBox width={72} height={22} borderRadius={radius.pill} />
        </View>
        <SkeletonLine width="75%" height={12} />
      </View>
    </View>
  );
}

export function ListRowSkeleton() {
  return (
    <View style={styles.listRow}>
      <SkeletonBox width={40} height={40} borderRadius={radius.md} />
      <View style={styles.listRowBody}>
        <SkeletonLine width="65%" height={16} />
        <SkeletonLine width="40%" height={12} />
      </View>
      <SkeletonBox width={56} height={22} borderRadius={radius.pill} />
    </View>
  );
}

export function ProfileHeaderSkeleton() {
  return (
    <View style={styles.profile}>
      <SkeletonBox width={72} height={72} borderRadius={999} />
      <View style={styles.profileCopy}>
        <SkeletonLine width="55%" height={20} />
        <SkeletonLine width="40%" height={14} />
        <SkeletonLine width="70%" height={12} />
      </View>
    </View>
  );
}

type CountedSkeletonsProps = {
  count?: number;
  renderItem: (index: number) => ReactNode;
};

export function RepeatSkeleton({ count = 3, renderItem }: CountedSkeletonsProps) {
  return (
    <>
      {Array.from({ length: count }, (_, index) => (
        <View key={index}>{renderItem(index)}</View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  box: {
    backgroundColor: colors.border,
  },
  track: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  visualCard: {
    width: VISUAL_CARD_WIDTH,
    overflow: 'hidden',
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  visualCardBody: {
    flex: 1,
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
    justifyContent: 'space-between',
  },
  visualCardAction: {
    marginTop: 'auto',
  },
  couponCompact: {
    width: 216,
    height: 116,
    gap: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    justifyContent: 'space-between',
  },
  couponFull: {
    width: '100%',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  credential: {
    width: '100%',
    aspectRatio: 1.62,
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'space-between',
  },
  credentialTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  commerce: {
    width: '100%',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  commerceBody: {
    gap: spacing.sm,
  },
  commerceTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  listRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  listRowBody: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 0,
  },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  profileCopy: {
    flex: 1,
    gap: spacing.sm,
    minWidth: 0,
  },
});
