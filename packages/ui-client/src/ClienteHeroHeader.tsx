"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  colors,
  radius,
  resolveBrandColor,
  spacing,
  typography,
} from "@joapozzo/design-tokens";

// Mismo gradiente 135deg que BRAND_HERO_BACKGROUND (web, HeroLayout.tsx
// default): brand.950 0% → brand.800 55% → coral.800 100%. Se usa como
// fondo default del hero (sin `accentColor` de comercio) para converger
// al look de web — ver Fase E del plan de paridad.
const DEFAULT_HERO_GRADIENT: [string, string, string] = ["#211650", "#5534D4", "#A32945"];
const DEFAULT_HERO_GRADIENT_LOCATIONS: [number, number, number] = [0, 0.55, 1];

export type ClienteHeroAction = {
  label: string;
  onPress: () => void;
  icon?: ReactNode;
  danger?: boolean;
};

export type ClienteHeroHeaderProps = {
  scrollY: Animated.Value;
  /** Safe-area / status-bar inset (mobile). Default 0. */
  topInset?: number;
  eyebrow?: string;
  title: string;
  titleCount?: number | null;
  titleCountSuffix?: string;
  subtitle?: string | null;
  identityImage?: string | null;
  /** Shown inside the avatar when there is no image. */
  identityFallback?: ReactNode;
  compactContent?: ReactNode;
  expandedContent?: ReactNode;
  rightLabel?: string;
  rightCount?: number | null;
  rightCountSuffix?: string;
  rightIcon?: ReactNode;
  onRightPress?: () => void;
  onIdentityPress?: () => void;
  primaryAction?: ClienteHeroAction;
  secondaryActions?: ClienteHeroAction[];
  showBack?: boolean;
  onBack?: () => void;
  backIcon?: ReactNode;
  /** Brand / commerce color. */
  accentColor?: string | null;
  offline?: boolean;
  offlineIcon?: ReactNode;
  style?: StyleProp<ViewStyle>;
};

const COLLAPSE_RANGE = 140;
const SUPPORTING_GAP = 1;
const COMPACT_TOP_ROW_MIN = 52;

/**
 * Sticky cliente hero with accordion collapse on scroll.
 * Shared by mobile (RN) and web (RN-web). Platform icons are injected as ReactNode.
 */
export function ClienteHeroHeader({
  scrollY,
  topInset = 0,
  eyebrow,
  title,
  titleCount,
  titleCountSuffix = " pts",
  subtitle,
  identityImage,
  identityFallback,
  compactContent,
  expandedContent,
  rightLabel,
  rightCount,
  rightCountSuffix = " pts",
  rightIcon,
  onRightPress,
  onIdentityPress,
  primaryAction,
  secondaryActions = [],
  showBack = false,
  onBack,
  backIcon,
  accentColor,
  offline = false,
  offlineIcon,
  style,
}: ClienteHeroHeaderProps) {
  const actions = primaryAction ? [primaryAction, ...secondaryActions] : secondaryActions;
  const hasExpanded = Boolean(expandedContent || actions.length);
  const hasEyebrow = Boolean(eyebrow);
  const hasSubtitle = Boolean(subtitle);
  const hasRightCount = typeof rightCount === "number";
  const showRightPill = Boolean(
    compactContent || rightIcon || rightLabel || hasRightCount || onRightPress
  );
  const heroColor = resolveBrandColor(accentColor);
  const useDefaultGradient = !accentColor;

  const [topRowHeight, setTopRowHeight] = useState(COMPACT_TOP_ROW_MIN);
  const [eyebrowHeight, setEyebrowHeight] = useState(hasEyebrow ? 17 : 0);
  const [subtitleHeight, setSubtitleHeight] = useState(hasSubtitle ? 17 : 0);
  const [expandedBlockHeight, setExpandedBlockHeight] = useState(hasExpanded ? 108 : 0);
  const topRowLocked = useRef(false);
  const eyebrowLocked = useRef(false);
  const subtitleLocked = useRef(false);
  const expandedPeakHeight = useRef(0);
  const [expandedInteractive, setExpandedInteractive] = useState(true);

  const supportingCollapse =
    (hasEyebrow ? eyebrowHeight + SUPPORTING_GAP : 0) +
    (hasSubtitle ? subtitleHeight + SUPPORTING_GAP : 0);
  const expandedTopRow = topRowHeight;
  const compactTopRow = Math.max(COMPACT_TOP_ROW_MIN, topRowHeight - supportingCollapse);
  const compactHeight = compactTopRow + spacing.sm;
  const expandedHeight =
    expandedTopRow + (hasExpanded ? expandedBlockHeight + spacing.lg : 0);

  const height = scrollY.interpolate({
    inputRange: [0, COLLAPSE_RANGE],
    outputRange: [expandedHeight + topInset, compactHeight + topInset],
    extrapolate: "clamp",
  });
  const bodyMaxHeight = scrollY.interpolate({
    inputRange: [0, COLLAPSE_RANGE],
    outputRange: [expandedHeight, compactHeight],
    extrapolate: "clamp",
  });
  const bodyPaddingBottom = scrollY.interpolate({
    inputRange: [0, COLLAPSE_RANGE],
    outputRange: [spacing.lg, spacing.sm],
    extrapolate: "clamp",
  });
  const expandedOpacity = scrollY.interpolate({
    inputRange: [0, 110],
    outputRange: [1, 0],
    extrapolate: "clamp",
  });
  const expandedTranslate = scrollY.interpolate({
    inputRange: [0, COLLAPSE_RANGE],
    outputRange: [0, -8],
    extrapolate: "clamp",
  });
  const eyebrowMaxHeight = scrollY.interpolate({
    inputRange: [0, 110],
    outputRange: [Math.max(eyebrowHeight, 1), 0],
    extrapolate: "clamp",
  });
  const subtitleMaxHeight = scrollY.interpolate({
    inputRange: [0, 110],
    outputRange: [Math.max(subtitleHeight, 1), 0],
    extrapolate: "clamp",
  });
  const avatarSize = scrollY.interpolate({
    inputRange: [0, COLLAPSE_RANGE],
    outputRange: [44, 36],
    extrapolate: "clamp",
  });

  useEffect(() => {
    let wasInteractive = true;
    const listenerId = scrollY.addListener(({ value }) => {
      const next = value < 90;
      if (next === wasInteractive) return;
      wasInteractive = next;
      setExpandedInteractive(next);
    });
    return () => {
      scrollY.removeListener(listenerId);
    };
  }, [scrollY]);

  return (
    <Animated.View
      style={[
        styles.hero,
        { backgroundColor: useDefaultGradient ? undefined : heroColor, height, paddingTop: topInset },
        style,
      ]}
    >
      {useDefaultGradient ? (
        <LinearGradient
          colors={DEFAULT_HERO_GRADIENT}
          locations={DEFAULT_HERO_GRADIENT_LOCATIONS}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <Animated.View
        style={[styles.bodyClip, { maxHeight: bodyMaxHeight, paddingBottom: bodyPaddingBottom }]}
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
              onPress={onBack}
              style={styles.back}
            >
              {backIcon ?? <Text style={styles.backGlyph}>←</Text>}
            </Pressable>
          ) : null}

          <Pressable disabled={!onIdentityPress} onPress={onIdentityPress} style={styles.identity}>
            <Animated.View
              style={[
                styles.avatar,
                { borderRadius: avatarSize, height: avatarSize, width: avatarSize },
              ]}
            >
              {identityImage ? (
                <Image
                  source={{ uri: identityImage }}
                  accessibilityIgnoresInvertColors
                  style={styles.avatarImage}
                />
              ) : (
                identityFallback ?? <Text style={[styles.fallbackGlyph, { color: heroColor }]}>◆</Text>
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
                  <Text numberOfLines={1} style={styles.softText}>
                    {eyebrow}
                  </Text>
                </Animated.View>
              ) : null}
              {typeof titleCount === "number" ? (
                <Text numberOfLines={1} style={styles.whiteTitle}>
                  {titleCount.toLocaleString("es-AR")}
                  {titleCountSuffix}
                </Text>
              ) : (
                <Text numberOfLines={1} style={styles.whiteTitle}>
                  {title}
                </Text>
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
                  <Text numberOfLines={1} style={styles.softText}>
                    {subtitle}
                  </Text>
                </Animated.View>
              ) : null}
            </View>
          </Pressable>

          <View style={styles.trailing}>
            {offline ? (
              <View
                accessibilityLabel="Sin conexión"
                accessibilityRole="text"
                style={styles.offlineBadge}
              >
                {offlineIcon}
                <Text numberOfLines={1} style={styles.offlineLabel}>
                  Sin conexión
                </Text>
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
                      ? `${rightCount.toLocaleString("es-AR")}${rightCountSuffix}`
                      : (rightLabel ?? "Acción")
                  }
                >
                  {rightIcon}
                  {hasRightCount ? (
                    <Text numberOfLines={1} style={styles.rightLabel}>
                      {rightCount.toLocaleString("es-AR")}
                      {rightCountSuffix}
                    </Text>
                  ) : rightLabel ? (
                    <Text numberOfLines={1} style={styles.rightLabel}>
                      {rightLabel}
                    </Text>
                  ) : null}
                </Pressable>
              ) : null)}
          </View>
        </View>

        {hasExpanded ? (
          <Animated.View
            pointerEvents={expandedInteractive ? "auto" : "none"}
            onLayout={(event) => {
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
                    {action.icon}
                    <Text numberOfLines={1} style={styles.actionText}>
                      {action.label}
                    </Text>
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
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    overflow: "hidden",
    paddingHorizontal: spacing.lg,
    width: "100%",
  },
  bodyClip: {
    overflow: "hidden",
  },
  topRow: {
    alignItems: "center",
    flexDirection: "row",
    minHeight: COMPACT_TOP_ROW_MIN,
    paddingBottom: spacing.sm,
  },
  back: {
    alignItems: "center",
    height: 40,
    justifyContent: "center",
    marginLeft: -spacing.sm,
    width: 36,
  },
  backGlyph: {
    color: colors.surface,
    fontSize: 22,
    fontWeight: "600",
    lineHeight: 24,
  },
  identity: {
    alignItems: "center",
    flex: 1,
    flexDirection: "row",
    gap: spacing.sm,
    minWidth: 0,
  },
  avatar: {
    alignItems: "center",
    backgroundColor: colors.surface,
    justifyContent: "center",
    overflow: "hidden",
  },
  avatarImage: { height: "100%", width: "100%" },
  fallbackGlyph: {
    fontSize: 16,
    fontWeight: "700",
  },
  identityCopy: {
    flex: 1,
    gap: SUPPORTING_GAP,
    minWidth: 0,
  },
  supportingTextClip: { overflow: "hidden" },
  whiteTitle: {
    ...typography.subtitle,
    color: colors.surface,
  },
  softText: {
    ...typography.caption,
    color: "#EEEAFE",
  },
  trailing: {
    alignItems: "center",
    flexDirection: "row",
    flexShrink: 1,
    gap: spacing.xs,
    maxWidth: "48%",
  },
  offlineBadge: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.22)",
    borderRadius: radius.pill,
    flexDirection: "row",
    flexShrink: 1,
    gap: spacing.xs,
    maxWidth: 128,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  offlineLabel: {
    ...typography.captionMedium,
    color: "#FFCF5C",
    flexShrink: 1,
  },
  rightPill: {
    alignItems: "center",
    backgroundColor: "#6A50E8",
    borderRadius: radius.pill,
    flexDirection: "row",
    flexShrink: 1,
    gap: spacing.xs,
    maxWidth: 148,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  brandedControl: {
    backgroundColor: "rgba(0, 0, 0, 0.14)",
  },
  rightLabel: {
    ...typography.captionMedium,
    color: colors.surface,
  },
  expanded: { gap: spacing.sm, paddingTop: spacing.sm },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  action: {
    alignItems: "center",
    backgroundColor: "#6A50E8",
    borderRadius: radius.md,
    flexDirection: "row",
    flexGrow: 1,
    gap: spacing.xs,
    justifyContent: "center",
    minHeight: 36,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  dangerAction: { backgroundColor: colors.danger },
  actionText: {
    ...typography.captionMedium,
    color: colors.surface,
  },
});
