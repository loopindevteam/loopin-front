import { useEffect, useRef, type PropsWithChildren, type ReactNode } from "react";
import { Animated, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, radius, spacing } from "@joapozzo/design-tokens";

// Puerto PARCIAL de mobile/src/components/ui/Skeleton.tsx (loopin-front):
// solo los primitivos genéricos, sin las variantes con forma específica a
// una card (VisualCardSkeleton, CouponTicketSkeleton, CredentialCardSkeleton,
// CommerceCardSkeleton) — esas dependen de las dimensiones de sus cards
// reales, que todavía no están portadas a este paquete. Se portan junto
// con esas cards en el próximo lote, no antes.
type SkeletonBoxProps = {
  width?: number | `${number}%`;
  height?: number;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
};

export function SkeletonBox({ width = "100%", height = 16, borderRadius = radius.md, style }: SkeletonBoxProps) {
  const opacity = useRef(new Animated.Value(0.55)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.55, duration: 700, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return <Animated.View style={[styles.box, { width, height, borderRadius, opacity }, style]} />;
}

export function SkeletonLine({
  width = "100%",
  height = 14,
  style,
}: Omit<SkeletonBoxProps, "borderRadius"> & { style?: StyleProp<ViewStyle> }) {
  return <SkeletonBox width={width} height={height} borderRadius={radius.sm} style={style} />;
}

type HorizontalSkeletonTrackProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;

export function HorizontalSkeletonTrack({ children, style }: HorizontalSkeletonTrackProps) {
  return <View style={[styles.track, style]}>{children}</View>;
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
    flexDirection: "row",
    gap: spacing.md,
    paddingRight: spacing.lg,
  },
  listRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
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
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  profileCopy: {
    flex: 1,
    gap: spacing.sm,
    minWidth: 0,
  },
});
