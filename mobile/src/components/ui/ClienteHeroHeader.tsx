import { Image } from 'expo-image';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, radius, spacing } from '@/theme/tokens';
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
  subtitle?: string | null;
  identityImage?: string | null;
  fallbackIcon?: AppIconName;
  initials?: string;
  compactContent?: ReactNode;
  expandedContent?: ReactNode;
  rightLabel?: string;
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
  subtitle,
  identityImage,
  fallbackIcon = 'person',
  compactContent,
  expandedContent,
  rightLabel,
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
  const [expandedHeight, setExpandedHeight] = useState(expandedContent || primaryAction ? 210 : 112);
  const compactHeight = 68;
  const topInset = insets.top + 4;
  const height = scrollY.interpolate({
    inputRange: [0, 120],
    outputRange: [
      Math.max(expandedHeight, compactHeight) + topInset,
      compactHeight + topInset,
    ],
    extrapolate: 'clamp',
  });
  const expandedOpacity = scrollY.interpolate({ inputRange: [0, 58], outputRange: [1, 0], extrapolate: 'clamp' });
  const expandedTranslate = scrollY.interpolate({ inputRange: [0, 100], outputRange: [0, -14], extrapolate: 'clamp' });
  const avatarSize = scrollY.interpolate({ inputRange: [0, 100], outputRange: [48, 36], extrapolate: 'clamp' });

  const actions = primaryAction ? [primaryAction, ...secondaryActions] : secondaryActions;

  return (
    <Animated.View style={[styles.hero, { height, paddingTop: topInset }]}>
      <View
        onLayout={(event) => setExpandedHeight(Math.ceil(event.nativeEvent.layout.height))}
        style={styles.measure}
      >
        <View style={styles.topRow}>
          {showBack ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Volver"
              hitSlop={8}
              onPress={onBack ?? (() => router.back())}
              style={styles.back}
            >
              <AppIcon color={colors.surface} name="arrow-back" size={23} />
            </Pressable>
          ) : null}

          <Pressable disabled={!onIdentityPress} onPress={onIdentityPress} style={styles.identity}>
            <Animated.View style={[styles.avatar, { height: avatarSize, width: avatarSize, borderRadius: avatarSize }]}>
              {identityImage ? (
                <Image source={{ uri: identityImage }} contentFit="cover" style={styles.avatarImage} transition={120} />
              ) : (
                <AppIcon color={colors.primary} name={fallbackIcon} size={23} />
              )}
            </Animated.View>
            <View style={styles.identityCopy}>
              {eyebrow ? (
                <AppText variant="caption" numberOfLines={1} style={styles.softText}>
                  {eyebrow}
                </AppText>
              ) : null}
              <AppText variant="subtitle" numberOfLines={1} style={styles.whiteText}>
                {title}
              </AppText>
              {subtitle ? (
                <Animated.View style={{ opacity: expandedOpacity }}>
                  <AppText variant="caption" numberOfLines={1} style={styles.softText}>
                    {subtitle}
                  </AppText>
                </Animated.View>
              ) : null}
            </View>
          </Pressable>

          {compactContent ?? (rightLabel ? (
            <Pressable disabled={!onRightPress} onPress={onRightPress} style={styles.rightPill}>
              {rightIcon ? <AppIcon color="#FFCF5C" name={rightIcon} size={16} /> : null}
              <AppText variant="captionMedium" numberOfLines={1} style={styles.rightLabel}>
                {rightLabel}
              </AppText>
            </Pressable>
          ) : null)}
        </View>

        {expandedContent || actions.length ? (
          <Animated.View
            style={[styles.expanded, { opacity: expandedOpacity, transform: [{ translateY: expandedTranslate }] }]}
          >
            {expandedContent}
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
          </Animated.View>
        ) : null}
      </View>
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
    zIndex: 20,
  },
  measure: { paddingBottom: spacing.lg },
  topRow: { alignItems: 'center', flexDirection: 'row', minHeight: 68 },
  back: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    marginLeft: -spacing.sm,
    width: 40,
  },
  identity: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: spacing.md,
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
    gap: 2,
    minWidth: 0,
  },
  whiteText: { color: colors.surface },
  softText: { color: '#EEEAFE' },
  rightPill: {
    alignItems: 'center',
    backgroundColor: '#6A50E8',
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: spacing.xs,
    maxWidth: 132,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rightLabel: { color: colors.surface },
  expanded: { gap: spacing.md, paddingTop: spacing.sm },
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
