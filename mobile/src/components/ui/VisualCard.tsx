import type { PropsWithChildren, ReactNode } from 'react';
import { Image } from 'expo-image';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';
import { colors, radius, resolveBrandColor, spacing } from '@/theme/tokens';
import { AppIcon, type AppIconName } from './AppIcon';
import { AppText } from './AppText';
import { Stack } from './Stack';

export const VISUAL_CARD_WIDTH = 176;
export const VISUAL_CARD_HEIGHT = 300;
export const VISUAL_CARD_IMAGE_HEIGHT = 148;
export const VISUAL_CARD_OFFER_HEIGHT = 228;
export const VISUAL_CARD_OFFER_IMAGE_HEIGHT = 132;

type VisualCardLayout = 'default' | 'offer';

type VisualCardProps = PropsWithChildren<{
  imageUrl?: string | null;
  title: string;
  badge?: string;
  meta?: string | null;
  metaContent?: ReactNode;
  metaLines?: 1 | 2;
  fallbackIcon: AppIconName;
  emphasis?: boolean;
  fullWidth?: boolean;
  layout?: VisualCardLayout;
  onPress?: () => void;
  /** (i) button top-right on image */
  onInfoPress?: () => void;
  /** Full-card overlay (e.g. cupón generado) */
  cardOverlay?: ReactNode;
  cardOverlayVariant?: 'default' | 'success';
  footer?: ReactNode;
  accentColor?: string | null;
}>;

export function VisualCardActionButton({
  label,
  onPress,
  disabled,
  visuallyDisabled,
  loading,
  variant = 'primary',
  light,
  accentColor,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  /** Keeps the button tappable so the caller can explain why the action is unavailable. */
  visuallyDisabled?: boolean;
  loading?: boolean;
  variant?: 'primary' | 'secondary';
  /** Use on success/green overlays */
  light?: boolean;
  accentColor?: string | null;
}) {
  const brandColor = resolveBrandColor(accentColor);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.actionBtn,
        variant === 'secondary' && styles.actionBtnSecondary,
        light && styles.actionBtnLight,
        light && variant === 'secondary' && styles.actionBtnLightSecondary,
        !light && variant === 'primary' && { backgroundColor: brandColor },
        (disabled || visuallyDisabled || loading) && styles.actionBtnDisabled,
        pressed && !disabled && !loading && styles.pressed,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={light ? colors.surface : variant === 'secondary' ? brandColor : colors.surface}
          size="small"
        />
      ) : (
        <AppText
          variant="captionMedium"
          style={[
            variant === 'secondary' ? styles.actionLabelSecondary : styles.actionLabel,
            light && styles.actionLabelLight,
            light && variant === 'secondary' && styles.actionLabelLightSecondary,
            !light && variant === 'secondary' && { color: brandColor },
            light && variant === 'primary' && { color: brandColor },
          ]}
        >
          {label}
        </AppText>
      )}
    </Pressable>
  );
}

export function VisualCard({
  imageUrl,
  title,
  badge,
  meta,
  metaContent,
  metaLines = 1,
  fallbackIcon,
  emphasis = false,
  fullWidth = false,
  layout = 'default',
  onPress,
  onInfoPress,
  cardOverlay,
  cardOverlayVariant = 'default',
  footer,
  accentColor,
  children,
}: VisualCardProps) {
  const isOfferLayout = layout === 'offer';
  const cardHeight = isOfferLayout ? VISUAL_CARD_OFFER_HEIGHT : VISUAL_CARD_HEIGHT;
  const imageHeight = isOfferLayout ? VISUAL_CARD_OFFER_IMAGE_HEIGHT : VISUAL_CARD_IMAGE_HEIGHT;
  const isSuccessOverlay = cardOverlayVariant === 'success';
  const hasFooter = !cardOverlay && Boolean(footer || children);
  const hasMeta = Boolean(metaContent || meta);
  const brandColor = resolveBrandColor(accentColor);
  const brandColorSoft = `${brandColor}24`;

  const media = (
    <View
      style={[
        styles.imageFrame,
        { height: imageHeight },
        emphasis && styles.imageFrameEmphasis,
        emphasis && { backgroundColor: brandColorSoft },
      ]}
    >
      {imageUrl ? (
        <Image
          accessibilityLabel={`Imagen de ${title}`}
          contentFit="cover"
          source={{ uri: imageUrl }}
          style={styles.image}
          transition={140}
        />
      ) : (
        <AppIcon color={brandColor} name={fallbackIcon} size={36} />
      )}
      {badge ? (
        <View
          style={[
            styles.badge,
            emphasis && styles.badgeEmphasis,
            emphasis && { backgroundColor: brandColor },
          ]}
        >
          <AppText variant="captionMedium" style={styles.badgeText} numberOfLines={1}>
            {badge}
          </AppText>
        </View>
      ) : null}
      {onInfoPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Más información"
          hitSlop={8}
          onPress={onInfoPress}
          style={styles.infoBtn}
        >
          <AppIcon color={colors.surface} name="information-circle" size={22} />
        </Pressable>
      ) : null}
    </View>
  );

  const copyBlock = (
    <Stack
      gap="xs"
      style={[
        styles.copyPressable,
        isOfferLayout && styles.copyPressableOffer,
      ]}
    >
      <AppText numberOfLines={2} variant="bodyMedium" style={styles.title}>
        {title}
      </AppText>
      {metaContent ? metaContent : null}
      {!metaContent && meta ? (
        <AppText numberOfLines={metaLines} variant="caption" muted>
          {meta}
        </AppText>
      ) : null}
    </Stack>
  );

  return (
    <View
      style={[
        styles.card,
        hasFooter ? styles.cardWithFooter : null,
        { height: cardHeight },
        fullWidth ? styles.fullWidth : styles.fixedWidth,
        emphasis && styles.emphasis,
        emphasis && { borderColor: brandColor, shadowColor: brandColor },
      ]}
    >
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={title}
          onPress={onPress}
          style={({ pressed }) => [styles.mainContent, pressed && styles.pressed]}
        >
          {media}
          {copyBlock}
        </Pressable>
      ) : (
        <View style={styles.mainContent}>
          {media}
          {copyBlock}
        </View>
      )}

      {!cardOverlay && (footer || children) ? (
        <Stack gap="sm" style={[styles.footer, !hasMeta && styles.footerPushDown]}>
          {footer}
          {children}
        </Stack>
      ) : null}

      {cardOverlay ? (
        <View style={styles.cardOverlay} pointerEvents="box-none">
          <View
            style={[
              styles.cardOverlayFrost,
              isSuccessOverlay && styles.cardOverlaySuccess,
            ]}
          />
          <View style={styles.cardOverlayContent}>{cardOverlay}</View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
  },
  cardWithFooter: {
    justifyContent: 'flex-start',
  },
  fixedWidth: {
    width: VISUAL_CARD_WIDTH,
  },
  fullWidth: {
    width: '100%',
  },
  emphasis: {
    borderColor: colors.primary,
    borderWidth: 1.5,
    elevation: 3,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  imageFrame: {
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    justifyContent: 'center',
    position: 'relative',
    width: '100%',
  },
  imageFrameEmphasis: {
    backgroundColor: colors.primarySoft,
  },
  image: {
    ...StyleSheet.absoluteFillObject,
  },
  badge: {
    backgroundColor: colors.text,
    borderRadius: radius.lg,
    bottom: spacing.sm,
    left: spacing.sm,
    maxWidth: 140,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    position: 'absolute',
    zIndex: 2,
  },
  badgeEmphasis: {
    backgroundColor: colors.primary,
  },
  badgeText: { color: colors.surface },
  infoBtn: {
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.42)',
    borderRadius: 14,
    height: 28,
    justifyContent: 'center',
    position: 'absolute',
    right: spacing.sm,
    top: spacing.sm,
    width: 28,
    zIndex: 3,
  },
  copyPressable: {
    flex: 1,
    minHeight: 56,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
  },
  copyPressableOffer: {
    minHeight: 48,
    paddingBottom: spacing.sm,
  },
  mainContent: {
    flex: 1,
  },
  footer: {
    alignItems: 'stretch',
    paddingBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.xs,
  },
  footerPushDown: {
    marginTop: 'auto',
  },
  cardOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
  },
  cardOverlayFrost: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255,255,255,0.72)',
  },
  cardOverlaySuccess: {
    backgroundColor: 'rgba(27, 122, 62, 0.88)',
  },
  cardOverlayContent: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.md,
  },
  actionBtn: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    justifyContent: 'center',
    minHeight: 32,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
    width: '100%',
  },
  actionBtnSecondary: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
  },
  actionBtnLight: {
    backgroundColor: colors.surface,
  },
  actionBtnLightSecondary: {
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderColor: 'rgba(255,255,255,0.45)',
  },
  actionBtnDisabled: {
    opacity: 0.55,
  },
  actionLabel: { color: colors.surface },
  actionLabelSecondary: { color: colors.primary },
  actionLabelLight: { color: colors.primary },
  actionLabelLightSecondary: { color: colors.surface },
  title: { flexShrink: 1 },
  pressed: { opacity: 0.85 },
});
