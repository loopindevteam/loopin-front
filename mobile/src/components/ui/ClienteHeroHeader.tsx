import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNetworkStatus } from '@/network';
import { duration, easing, motionDuration } from '@/theme/motion';
import { colors, gradients, radius, resolveBrandColor, spacing } from '@/theme/tokens';
import { AnimatedCountText } from './AnimatedCountText';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';
import { EntityAvatar, type EntityAvatarShape } from './EntityAvatar';

type HeroAction = {
  icon: AppIconName;
  label: string;
  onPress: () => void;
  danger?: boolean;
};

type ClienteHeroHeaderProps = {
  scrollY: Animated.Value;
  eyebrow?: string;
  title: string;
  /** When set, title renders as animated count + suffix (overrides title text). */
  titleCount?: number | null;
  titleCountSuffix?: string;
  subtitle?: string | null;
  identityImage?: string | null;
  fallbackIcon?: AppIconName;
  /** Iniciales (máx. 2). Preferidas sobre el ícono de fallback. */
  initials?: string;
  /** `circle` usuario · `rounded` comercio. */
  identityShape?: EntityAvatarShape;
  compactContent?: ReactNode;
  expandedContent?: ReactNode;
  rightLabel?: string;
  /** When set, right pill shows animated count (+ suffix) instead of rightLabel. */
  rightCount?: number | null;
  rightCountSuffix?: string;
  rightIcon?: AppIconName;
  onRightPress?: () => void;
  onIdentityPress?: () => void;
  primaryAction?: HeroAction;
  secondaryActions?: HeroAction[];
  showBack?: boolean;
  onBack?: () => void;
  /** Optional brand color for this surface (e.g. commerce page). */
  accentColor?: string | null;
};

const SUPPORTING_GAP = 1;
const COMPACT_TOP_ROW_MIN = 52;

/**
 * Unified sticky hero with accordion collapse on scroll (all cliente screens).
 * The outer slot keeps the expanded height so the scroll content size stays fixed.
 * Only the inner hero height animates; shrinking the layout box mid-gesture makes
 * iOS clamp the offset and the list stops moving.
 */
export function ClienteHeroHeader({
  scrollY,
  eyebrow,
  title,
  titleCount,
  titleCountSuffix = ' pts',
  subtitle,
  identityImage,
  fallbackIcon = 'person',
  initials,
  identityShape = 'circle',
  compactContent,
  expandedContent,
  rightLabel,
  rightCount,
  rightCountSuffix = ' pts',
  rightIcon,
  onRightPress,
  onIdentityPress,
  primaryAction,
  secondaryActions = [],
  showBack = false,
  onBack,
  accentColor,
}: ClienteHeroHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isOffline } = useNetworkStatus();
  const actions = primaryAction ? [primaryAction, ...secondaryActions] : secondaryActions;
  const hasExpanded = Boolean(expandedContent || actions.length);
  const hasEyebrow = Boolean(eyebrow);
  const hasSubtitle = Boolean(subtitle);
  const hasRightCount = typeof rightCount === 'number';
  const showRightPill = Boolean(
    compactContent || rightIcon || rightLabel || hasRightCount || onRightPress
  );
  const heroColor = resolveBrandColor(accentColor);
  const topInset = insets.top + spacing.xs;

  const [topRowHeight, setTopRowHeight] = useState(COMPACT_TOP_ROW_MIN);
  const [eyebrowHeight, setEyebrowHeight] = useState(hasEyebrow ? 17 : 0);
  const [subtitleHeight, setSubtitleHeight] = useState(hasSubtitle ? 17 : 0);
  const [expandedBlockHeight, setExpandedBlockHeight] = useState(hasExpanded ? 108 : 0);
  const topRowLocked = useRef(false);
  const eyebrowLocked = useRef(false);
  const subtitleLocked = useRef(false);
  const expandedPeakHeight = useRef(0);
  const [expandedInteractive, setExpandedInteractive] = useState(true);
  const mountReveal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(mountReveal, {
      toValue: 1,
      duration: motionDuration(duration.slow),
      easing: easing.enter,
      useNativeDriver: true,
    }).start();
  }, [mountReveal]);

  const supportingCollapse =
    (hasEyebrow ? eyebrowHeight + SUPPORTING_GAP : 0) +
    (hasSubtitle ? subtitleHeight + SUPPORTING_GAP : 0);
  const expandedTopRow = topRowHeight;
  const compactTopRow = Math.max(COMPACT_TOP_ROW_MIN, topRowHeight - supportingCollapse);
  // Padding must be included in height / maxHeight or content sits flush to the hero edge.
  const bottomPadExpanded = spacing.md;
  const bottomPadCompact = spacing.md;
  const compactHeight = compactTopRow + bottomPadCompact;
  const expandedHeight =
    expandedTopRow +
    (hasExpanded ? expandedBlockHeight + spacing.md : 0) +
    bottomPadExpanded;
  // Collapse distance must match the real height delta. A fixed range lets the
  // sticky header shrink the scroll content mid-gesture and iOS clamps the offset,
  // which fights the finger and stops the list from moving.
  const collapseRange = Math.max(1, expandedHeight - compactHeight);

  const height = scrollY.interpolate({
    inputRange: [0, collapseRange],
    outputRange: [expandedHeight + topInset, compactHeight + topInset],
    extrapolate: 'clamp',
  });
  const bodyMaxHeight = scrollY.interpolate({
    inputRange: [0, collapseRange],
    outputRange: [expandedHeight, compactHeight],
    extrapolate: 'clamp',
  });
  const bodyPaddingBottom = scrollY.interpolate({
    inputRange: [0, collapseRange],
    outputRange: [bottomPadExpanded, bottomPadCompact],
    extrapolate: 'clamp',
  });
  const fadeRange = Math.max(1, collapseRange * 0.75);
  const expandedOpacity = scrollY.interpolate({
    inputRange: [0, fadeRange],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const expandedTranslate = scrollY.interpolate({
    inputRange: [0, collapseRange],
    outputRange: [0, -8],
    extrapolate: 'clamp',
  });
  const eyebrowMaxHeight = scrollY.interpolate({
    inputRange: [0, fadeRange],
    outputRange: [Math.max(eyebrowHeight, 1), 0],
    extrapolate: 'clamp',
  });
  const subtitleMaxHeight = scrollY.interpolate({
    inputRange: [0, fadeRange],
    outputRange: [Math.max(subtitleHeight, 1), 0],
    extrapolate: 'clamp',
  });
  const avatarScale = scrollY.interpolate({
    inputRange: [0, collapseRange],
    outputRange: [1, 36 / 44],
    extrapolate: 'clamp',
  });
  const avatarPx = 44;

  useEffect(() => {
    let wasInteractive = true;
    const listenerId = scrollY.addListener(({ value }) => {
      const next = value < collapseRange * 0.65;
      if (next === wasInteractive) return;
      wasInteractive = next;
      setExpandedInteractive(next);
    });

    return () => {
      scrollY.removeListener(listenerId);
    };
  }, [collapseRange, scrollY]);

  return (
    <View pointerEvents="box-none" style={[styles.slot, { height: expandedHeight + topInset }]}>
    <Animated.View
      style={[
        styles.hero,
        accentColor ? { backgroundColor: heroColor } : null,
        { height, paddingTop: topInset },
      ]}
    >
      {!accentColor ? (
        <LinearGradient
          colors={gradients.brand.colors}
          end={{ x: 1, y: 1 }}
          locations={gradients.brand.locations}
          start={{ x: 0, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <Animated.View
        style={[
          styles.bodyClip,
          { maxHeight: bodyMaxHeight, paddingBottom: bodyPaddingBottom },
        ]}
      >
       <Animated.View
        style={{
          opacity: mountReveal,
          transform: [
            {
              translateY: mountReveal.interpolate({
                inputRange: [0, 1],
                outputRange: [16, 0],
              }),
            },
          ],
        }}
       >
        <View
          onLayout={(event) => {
            if (topRowLocked.current) return;
            const next = Math.ceil(event.nativeEvent.layout.height);
            if (next <= 0) return;
            topRowLocked.current = true;
            setTopRowHeight(next);
          }}
          style={styles.topRow}
        >
          {showBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver"
              hitSlop={8}
              onPress={onBack ?? (() => router.back())}
              style={styles.back}
            >
              <AppIcon color={colors.surface} name="arrow-back" size={22} />
            </Pressable>
          ) : null}

          <Pressable disabled={!onIdentityPress} onPress={onIdentityPress} style={styles.identity}>
            <Animated.View
              style={[
                styles.avatar,
                {
                  borderRadius: identityShape === 'circle' ? radius.pill : radius.md,
                  height: avatarPx,
                  width: avatarPx,
                  backgroundColor: initials && !identityImage ? 'transparent' : colors.surface,
                  transform: [{ scale: avatarScale }],
                },
              ]}
            >
              {identityImage ? (
                <Image
                  source={{ uri: identityImage }}
                  contentFit={identityShape === 'rounded' ? 'contain' : 'cover'}
                  style={styles.avatarImage}
                  transition={120}
                />
              ) : initials ? (
                <EntityAvatar
                  name={title}
                  initials={initials}
                  shape={identityShape}
                  size={avatarPx}
                  tone="plain"
                />
              ) : (
                <AppIcon color={heroColor} name={fallbackIcon} size={22} />
              )}
            </Animated.View>
            <View style={styles.identityCopy}>
              {hasEyebrow ? (
                <Animated.View
                  onLayout={(event) => {
                    if (eyebrowLocked.current) return;
                    const next = Math.ceil(event.nativeEvent.layout.height);
                    if (next <= 0) return;
                    eyebrowLocked.current = true;
                    setEyebrowHeight(next);
                  }}
                  style={[
                    styles.supportingTextClip,
                    { maxHeight: eyebrowMaxHeight, opacity: expandedOpacity },
                  ]}
                >
                  <AppText variant="caption" numberOfLines={1} style={styles.softText}>
                    {eyebrow}
                  </AppText>
                </Animated.View>
              ) : null}
              {typeof titleCount === 'number' ? (
                <AnimatedCountText
                  value={titleCount}
                  suffix={titleCountSuffix}
                  variant="subtitle"
                  style={styles.whiteText}
                />
              ) : (
                <AppText variant="subtitle" numberOfLines={1} style={styles.whiteText}>
                  {title}
                </AppText>
              )}
              {hasSubtitle ? (
                <Animated.View
                  onLayout={(event) => {
                    if (subtitleLocked.current) return;
                    const next = Math.ceil(event.nativeEvent.layout.height);
                    if (next <= 0) return;
                    subtitleLocked.current = true;
                    setSubtitleHeight(next);
                  }}
                  style={[
                    styles.supportingTextClip,
                    { maxHeight: subtitleMaxHeight, opacity: expandedOpacity },
                  ]}
                >
                  <AppText variant="caption" numberOfLines={1} style={styles.softText}>
                    {subtitle}
                  </AppText>
                </Animated.View>
              ) : null}
            </View>
          </Pressable>

          <View style={styles.trailing}>
            {isOffline ? (
              <View
                accessibilityLabel="Sin conexión"
                accessibilityRole="text"
                style={styles.offlineBadge}
              >
                <AppIcon color="#FFCF5C" name="cloud-offline-outline" size={14} />
                <AppText variant="captionMedium" numberOfLines={1} style={styles.offlineLabel}>
                  Sin conexión
                </AppText>
              </View>
            ) : null}

            {compactContent ??
              (showRightPill ? (
                <Pressable
                  disabled={!onRightPress}
                  onPress={onRightPress}
                  style={[styles.rightPill, accentColor ? styles.brandedControl : null]}
                  accessibilityRole="button"
                  accessibilityLabel={
                    hasRightCount
                      ? `${rightCount.toLocaleString('es-AR')}${rightCountSuffix}`
                      : (rightLabel ?? 'Acción')
                  }
                >
                  {rightIcon ? <AppIcon color="#FFCF5C" name={rightIcon} size={16} /> : null}
                  {hasRightCount ? (
                    <AnimatedCountText
                      value={rightCount}
                      suffix={rightCountSuffix}
                      variant="captionMedium"
                      style={styles.rightLabel}
                    />
                  ) : rightLabel ? (
                    <AppText variant="captionMedium" numberOfLines={1} style={styles.rightLabel}>
                      {rightLabel}
                    </AppText>
                  ) : null}
                </Pressable>
              ) : null)}
          </View>
        </View>

        {hasExpanded ? (
          <Animated.View
            pointerEvents={expandedInteractive ? 'auto' : 'none'}
            onLayout={(event) => {
              // Allow growth (e.g. home commerce logos loading async); ignore shrink to avoid scroll churn.
              const next = Math.ceil(event.nativeEvent.layout.height);
              if (next <= 0 || next <= expandedPeakHeight.current) return;
              expandedPeakHeight.current = next;
              setExpandedBlockHeight(next);
            }}
            style={[
              styles.expanded,
              { opacity: expandedOpacity, transform: [{ translateY: expandedTranslate }] },
            ]}
          >
            {actions.length ? (
              <View style={styles.actions}>
                {actions.map((action) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    key={action.label}
                    onPress={action.onPress}
                    style={[
                      styles.action,
                      accentColor ? styles.brandedControl : null,
                      action.danger && styles.dangerAction,
                    ]}
                  >
                    <AppIcon color={colors.surface} name={action.icon} size={18} />
                    <AppText variant="captionMedium" numberOfLines={1} style={styles.actionText}>
                      {action.label}
                    </AppText>
                  </Pressable>
                ))}
              </View>
            ) : null}
            {expandedContent}
          </Animated.View>
        ) : null}
       </Animated.View>
       </Animated.View>
    </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    marginHorizontal: -spacing.lg,
  },
  hero: {
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
  },
  bodyClip: {
    overflow: 'hidden',
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: COMPACT_TOP_ROW_MIN,
    paddingBottom: spacing.md,
  },
  back: {
    alignItems: 'center',
    height: 40,
    justifyContent: 'center',
    marginLeft: -spacing.sm,
    width: 36,
  },
  identity: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    minWidth: 0,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  avatarImage: { height: '100%', width: '100%' },
  identityCopy: {
    flex: 1,
    gap: SUPPORTING_GAP,
    minWidth: 0,
  },
  supportingTextClip: { overflow: 'hidden' },
  whiteText: { color: colors.surface },
  softText: { color: '#EEEAFE' },
  trailing: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.xs,
    maxWidth: '48%',
  },
  offlineBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.22)',
    borderRadius: radius.pill,
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.xs,
    maxWidth: 128,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  offlineLabel: { color: '#FFCF5C', flexShrink: 1 },
  rightPill: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderRadius: radius.pill,
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.xs,
    maxWidth: 148,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  brandedControl: {
    backgroundColor: 'rgba(0, 0, 0, 0.14)',
  },
  rightLabel: { color: colors.surface },
  expanded: { gap: spacing.sm, paddingTop: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderColor: 'rgba(255,255,255,0.22)',
    borderWidth: 1,
    borderRadius: radius.md,
    flexDirection: 'row',
    flexGrow: 1,
    gap: spacing.xs,
    justifyContent: 'center',
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  dangerAction: { backgroundColor: colors.danger },
  actionText: { color: colors.surface },
});
