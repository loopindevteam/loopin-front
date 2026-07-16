import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNetworkStatus } from '@/network';
import { colors, radius, spacing } from '@/theme/tokens';
import { AnimatedCountText } from './AnimatedCountText';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';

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
  initials?: string;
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
};

export function ClienteHeroHeader({
  scrollY,
  eyebrow,
  title,
  titleCount,
  titleCountSuffix = ' pts',
  subtitle,
  identityImage,
  fallbackIcon = 'person',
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
}: ClienteHeroHeaderProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { isOffline } = useNetworkStatus();
  const hasExpanded = Boolean(expandedContent || primaryAction || secondaryActions.length);
  const [expandedBlockHeight, setExpandedBlockHeight] = useState(hasExpanded ? 88 : 0);
  const [topRowHeight, setTopRowHeight] = useState(52);
  const compactHeight = topRowHeight;
  const expandedHeight = topRowHeight + expandedBlockHeight + spacing.md;
  const topInset = insets.top + spacing.xs;
  const height = scrollY.interpolate({
    inputRange: [0, 140],
    outputRange: [Math.max(expandedHeight, compactHeight) + topInset, compactHeight + topInset],
    extrapolate: 'clamp',
  });
  const bodyMaxHeight = scrollY.interpolate({
    inputRange: [0, 140],
    outputRange: [expandedHeight, compactHeight],
    extrapolate: 'clamp',
  });
  const expandedOpacity = scrollY.interpolate({
    inputRange: [0, 110],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });
  const expandedTranslate = scrollY.interpolate({
    inputRange: [0, 140],
    outputRange: [0, -6],
    extrapolate: 'clamp',
  });
  const avatarSize = scrollY.interpolate({
    inputRange: [0, 140],
    outputRange: [44, 36],
    extrapolate: 'clamp',
  });

  const actions = primaryAction ? [primaryAction, ...secondaryActions] : secondaryActions;
  const hasRightCount = typeof rightCount === 'number';
  const showRightPill = Boolean(
    compactContent || rightIcon || rightLabel || hasRightCount || onRightPress
  );
  const [expandedInteractive, setExpandedInteractive] = useState(true);

  useEffect(() => {
    const listenerId = scrollY.addListener(({ value }) => {
      setExpandedInteractive(value < 90);
    });

    return () => {
      scrollY.removeListener(listenerId);
    };
  }, [scrollY]);

  return (
    <Animated.View style={[styles.hero, { height, paddingTop: topInset }]}>
      <Animated.View style={[styles.bodyClip, { maxHeight: bodyMaxHeight }]}>
        <View
          onLayout={(event) => setTopRowHeight(Math.ceil(event.nativeEvent.layout.height))}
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
              style={[styles.avatar, { height: avatarSize, width: avatarSize, borderRadius: avatarSize }]}
            >
              {identityImage ? (
                <Image
                  source={{ uri: identityImage }}
                  contentFit="cover"
                  style={styles.avatarImage}
                  transition={120}
                />
              ) : (
                <AppIcon color={colors.primary} name={fallbackIcon} size={22} />
              )}
            </Animated.View>
            <View style={styles.identityCopy}>
              {eyebrow ? (
                <AppText variant="caption" numberOfLines={1} style={styles.softText}>
                  {eyebrow}
                </AppText>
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
              {subtitle ? (
                <Animated.View style={{ opacity: expandedOpacity }}>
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
                  style={styles.rightPill}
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

        {expandedContent || actions.length ? (
          <Animated.View
            pointerEvents={expandedInteractive ? 'auto' : 'none'}
            onLayout={(event) => setExpandedBlockHeight(Math.ceil(event.nativeEvent.layout.height))}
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
                    style={[styles.action, action.danger && styles.dangerAction]}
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
  );
}

const styles = StyleSheet.create({
  hero: {
    backgroundColor: colors.primary,
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    marginHorizontal: -spacing.lg,
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
  },
  bodyClip: {
    overflow: 'hidden',
    paddingBottom: spacing.lg,
  },
  topRow: { alignItems: 'center', flexDirection: 'row', minHeight: 52, paddingBottom: spacing.sm },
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
    gap: 1,
    minWidth: 0,
  },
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
    backgroundColor: '#6A50E8',
    borderRadius: radius.pill,
    flexDirection: 'row',
    flexShrink: 1,
    gap: spacing.xs,
    maxWidth: 148,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rightLabel: { color: colors.surface },
  expanded: { gap: spacing.sm, paddingTop: spacing.sm },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  action: {
    alignItems: 'center',
    backgroundColor: '#6A50E8',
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
