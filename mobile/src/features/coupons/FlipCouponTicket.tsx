import { useId, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, {
  Circle,
  Defs,
  LinearGradient as SvgLinearGradient,
  Mask,
  Rect,
  Stop,
} from 'react-native-svg';
import { AppIcon, AppText, InfoSheet, InfoSheetRow, Stack } from '@/components/ui';
import { colors, radius, spacing } from '@/theme/tokens';

/**
 * Puerto de `src/components/ui/FlipCouponTicket.tsx` (web) — layout B:
 * bloque centrado (título + ancla comercio/canje + código en pill).
 * Mordidas laterales reales vía máscara SVG (como `CouponTicketShell` en web),
 * no círculos pintados que fallan sobre gradientes.
 */
export type FlipCouponVariant = 'promo' | 'birthday' | 'puntos';

export type FlipCouponTicketProps = {
  variant: FlipCouponVariant;
  title: string;
  /** Product name under the benefit (promos). */
  subtitle?: string | null;
  code: string;
  branchName: string;
  /** Expiry date. Empty / "Sin fecha" / etc. → not used on the face. */
  expiresLabel?: string | null;
  usesLabel: string;
  terms?: string | null;
  /**
   * Soft line under title (e.g. "Canjeado el 11/8/2026").
   * When set, replaces commerce name on the face.
   */
  footerLabel?: string | null;
  /** Same silhouette, grey unused tone (redeemed). Code always visible. */
  muted?: boolean;
  /** Tap when code already visible (e.g. copy). */
  onCodePress?: () => void;
  /**
   * @deprecated Real notches no longer paint a matching circle.
   * Kept optional so call sites compile; ignored.
   */
  notchColor?: string;
};

const VARIANT_STYLE: Record<
  FlipCouponVariant,
  {
    colors: readonly [string, string, string];
    locations: readonly [number, number, number];
  }
> = {
  promo: {
    colors: ['#C62F50', '#A32945', '#4428AA'],
    locations: [0, 0.58, 1],
  },
  birthday: {
    colors: ['#6847F1', '#5534D4', '#A32945'],
    locations: [0, 0.58, 1],
  },
  puntos: {
    colors: ['#6847F1', '#5534D4', '#A32945'],
    locations: [0, 0.58, 1],
  },
};

export const FLIP_COUPON_TICKET_WIDTH = 216;
export const FLIP_COUPON_TICKET_HEIGHT = 116;
/** Same visual weight as web `0.75rem` notch. */
const NOTCH_RADIUS = 12;
const CORNER_RADIUS = radius.xl;

const EMPTY_EXPIRES = new Set(['', 'sin fecha', 'sin venc.', 'sin vencimiento']);

function resolveExpiresMeta(label: string | null | undefined): string | null {
  const trimmed = label?.trim() ?? '';
  if (EMPTY_EXPIRES.has(trimmed.toLowerCase())) return null;
  return trimmed;
}

function maskCouponCode(code: string) {
  // Cap so the pill fits the ticket face without overflowing.
  return '*'.repeat(Math.min(Math.max(code.length, 6), 8));
}

function TicketSilhouette({
  muted,
  theme,
  maskId,
}: {
  muted: boolean;
  theme: (typeof VARIANT_STYLE)[FlipCouponVariant];
  maskId: string;
}) {
  const gradId = `${maskId}-grad`;
  return (
    <Svg
      height={FLIP_COUPON_TICKET_HEIGHT}
      pointerEvents="none"
      style={StyleSheet.absoluteFill}
      width={FLIP_COUPON_TICKET_WIDTH}
    >
      <Defs>
        <SvgLinearGradient id={gradId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={theme.colors[0]} />
          <Stop offset={String(theme.locations[1])} stopColor={theme.colors[1]} />
          <Stop offset="1" stopColor={theme.colors[2]} />
        </SvgLinearGradient>
        <Mask
          height={FLIP_COUPON_TICKET_HEIGHT}
          id={maskId}
          maskUnits="userSpaceOnUse"
          width={FLIP_COUPON_TICKET_WIDTH}
          x={0}
          y={0}
        >
          <Rect
            fill="#FFFFFF"
            height={FLIP_COUPON_TICKET_HEIGHT}
            rx={CORNER_RADIUS}
            ry={CORNER_RADIUS}
            width={FLIP_COUPON_TICKET_WIDTH}
          />
          <Circle
            cx={0}
            cy={FLIP_COUPON_TICKET_HEIGHT / 2}
            fill="#000000"
            r={NOTCH_RADIUS}
          />
          <Circle
            cx={FLIP_COUPON_TICKET_WIDTH}
            cy={FLIP_COUPON_TICKET_HEIGHT / 2}
            fill="#000000"
            r={NOTCH_RADIUS}
          />
        </Mask>
      </Defs>
      <Rect
        fill={muted ? colors.surfaceElevated : `url(#${gradId})`}
        height={FLIP_COUPON_TICKET_HEIGHT}
        mask={`url(#${maskId})`}
        width={FLIP_COUPON_TICKET_WIDTH}
      />
    </Svg>
  );
}

export function FlipCouponTicket({
  variant,
  title,
  subtitle,
  code,
  branchName,
  expiresLabel,
  usesLabel,
  terms,
  footerLabel,
  muted = false,
  onCodePress,
}: FlipCouponTicketProps) {
  const maskId = `coupon-notch-${useId().replace(/:/g, '')}`;
  const [codeVisible, setCodeVisible] = useState(muted);
  const [detailOpen, setDetailOpen] = useState(false);
  const theme = VARIANT_STYLE[variant];
  const displayCode = muted || codeVisible ? code : maskCouponCode(code);
  const hasSubtitle = Boolean(subtitle?.trim());
  const footerTrimmed = footerLabel?.trim() || null;
  const branchTrimmed = branchName?.trim() || null;
  const expiresMeta = resolveExpiresMeta(expiresLabel);
  const anchorLine =
    footerTrimmed ?? (hasSubtitle ? subtitle!.trim() : null) ?? branchTrimmed;
  const detailExpires = expiresMeta ?? footerTrimmed ?? 'Sin vencimiento';
  const termsText = terms?.trim() || 'Sin términos y condiciones';
  const titleColor = muted ? colors.text : colors.surface;
  const anchorColor = muted ? colors.textMuted : 'rgba(255,255,255,0.8)';
  const codeColor = muted ? colors.text : colors.surface;
  const infoColor = muted ? colors.textMuted : 'rgba(255,255,255,0.85)';
  const eyeColor = muted ? colors.textMuted : 'rgba(255,255,255,0.9)';

  function handleTicketPress() {
    if (muted) return;
    if (!codeVisible) {
      setCodeVisible(true);
      return;
    }
    onCodePress?.();
  }

  const face = (
    <>
      <TicketSilhouette maskId={maskId} muted={muted} theme={theme} />

      <Pressable
        accessibilityLabel="Ver detalle del cupón"
        hitSlop={8}
        onPress={() => setDetailOpen(true)}
        style={styles.infoBtn}
      >
        <AppIcon color={infoColor} name="information-circle-outline" size={16} />
      </Pressable>

      <View style={styles.centerStack}>
        <View style={styles.titleBlock}>
          <AppText
            adjustsFontSizeToFit
            minimumFontScale={0.75}
            numberOfLines={1}
            style={[
              hasSubtitle ? styles.titleLarge : styles.titlePlain,
              { color: titleColor },
            ]}
          >
            {title}
          </AppText>
          {anchorLine ? (
            <AppText
              adjustsFontSizeToFit
              minimumFontScale={0.75}
              numberOfLines={1}
              style={[styles.anchor, { color: anchorColor }]}
            >
              {anchorLine}
            </AppText>
          ) : null}
        </View>

        <View style={[styles.codePill, muted && styles.codePillMuted]}>
          <AppText
            adjustsFontSizeToFit
            minimumFontScale={0.7}
            numberOfLines={1}
            style={[
              styles.codeValue,
              !codeVisible && !muted ? styles.codeValueMasked : null,
              { color: codeColor },
            ]}
          >
            {displayCode}
          </AppText>
          {!muted ? (
            <Pressable
              accessibilityLabel={codeVisible ? 'Ocultar código' : 'Mostrar código'}
              hitSlop={8}
              onPress={() => setCodeVisible((current) => !current)}
            >
              <AppIcon
                color={eyeColor}
                name={codeVisible ? 'eye-off-outline' : 'eye-outline'}
                size={12}
              />
            </Pressable>
          ) : null}
        </View>
      </View>
    </>
  );

  return (
    <>
      {muted ? (
        <View
          accessibilityLabel={`Cupón canjeado ${title}, código ${code}`}
          style={[styles.root, styles.rootMuted]}
        >
          {face}
        </View>
      ) : (
        <Pressable
          accessibilityLabel={
            codeVisible
              ? `Cupón ${title}, código ${code}`
              : `Cupón ${title}, código oculto — tocá para mostrar`
          }
          accessibilityRole="button"
          onPress={handleTicketPress}
          style={styles.root}
        >
          {face}
        </Pressable>
      )}

      <InfoSheet
        visible={detailOpen}
        onClose={() => setDetailOpen(false)}
        title={title}
        icon="pricetag-outline"
      >
        <Stack gap="md">
          <InfoSheetRow icon="storefront-outline" label="Comercio" value={branchName} />
          <InfoSheetRow icon="barcode-outline" label="Código" value={code} />
          <InfoSheetRow icon="calendar-outline" label="Detalle" value={detailExpires} />
          <InfoSheetRow
            icon="ticket-outline"
            label={variant === 'puntos' ? 'Puntos' : 'Usos'}
            value={usesLabel}
          />
          {terms?.trim() ? (
            <InfoSheetRow icon="document-text-outline" label="Términos" value={termsText} />
          ) : null}
          {muted ? (
            <InfoSheetRow icon="checkmark-circle-outline" label="Estado" value="Canjeado" />
          ) : null}
        </Stack>
      </InfoSheet>
    </>
  );
}

const styles = StyleSheet.create({
  root: {
    width: FLIP_COUPON_TICKET_WIDTH,
    height: FLIP_COUPON_TICKET_HEIGHT,
    // No overflow:hidden — SVG mask cuts real notches; clipping would square them off.
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  rootMuted: {
    borderColor: colors.border,
    borderWidth: 0,
  },
  infoBtn: {
    position: 'absolute',
    right: spacing.sm,
    top: spacing.sm,
    zIndex: 3,
  },
  centerStack: {
    alignItems: 'center',
    gap: 8,
    maxWidth: '100%',
    width: '100%',
    zIndex: 1,
  },
  titleBlock: {
    alignItems: 'center',
    gap: 2,
    maxWidth: '100%',
    paddingHorizontal: spacing.md,
    width: '100%',
  },
  titlePlain: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 19,
    textAlign: 'center',
    width: '100%',
  },
  titleLarge: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
    lineHeight: 22,
    textAlign: 'center',
    width: '100%',
  },
  anchor: {
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
    width: '100%',
  },
  codePill: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    borderRadius: radius.pill,
    flexDirection: 'row',
    gap: 4,
    maxWidth: '78%',
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  codePillMuted: {
    backgroundColor: 'rgba(0,0,0,0.06)',
  },
  codeValue: {
    flexShrink: 1,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  codeValueMasked: {
    letterSpacing: 0.25,
  },
});
