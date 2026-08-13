import type { ReactNode } from "react";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius, spacing, typography } from "@joapozzo/design-tokens";
import { Inline } from "./Inline";
import { Stack } from "./Stack";

// INTERIM — carcasa RN de cupones para mobile únicamente.
//
// Fuente de verdad visual: `loopin-web-test/src/components/ui/FlipCouponTicket.tsx`
// (gradientes, flip DETALLE, muescas por mask, badges OFERTA/CUMPLEAÑOS/CUPÓN).
// Este componente NO debe usarse en web cliente ni sobrescribir FlipCouponTicket.
// Paridad correcta = portar Flip → mobile / ui-client, nunca mobile → web.
//
// `gradientColors` reproduce los gradientes 135deg de FlipCouponTicket
// (PROMO_GRADIENT/BIRTHDAY_GRADIENT/PUNTOS_GRADIENT) — RN no tiene
// `linear-gradient()` de CSS, así que se usa expo-linear-gradient con
// start/end (0,0)→(1,1), la aproximación más cercana a 135deg. Sin
// `gradientColors`, cae a `background` sólido (estado canjeado, o
// variantes que no definan gradiente).
//
// Íconos como ReactNode (Ionicons en mobile). Clipboard/toast quedan en el
// wrapper de cada plataforma.
export const COUPON_TICKET_COMPACT_WIDTH = 200;
export const COUPON_TICKET_COMPACT_HEIGHT = 148;
export const COUPON_TICKET_OFFER_WIDTH = 220;

export type CouponTicketVariant = "points" | "birthday" | "promo";
export type CouponTicketStatus = "active" | "redeemed";

export type CouponTicketIcons = {
  info?: ReactNode;
  eyeOpen?: ReactNode;
  eyeClosed?: ReactNode;
  copy?: ReactNode;
  /** Ícono dentro del badge, variantes birthday/promo (regalo, oferta, etc.). */
  badge?: ReactNode;
};

export type CouponTicketCardProps = {
  /** points = brand (default); birthday/promo comparten fondo de marca por defecto, ver `background`. */
  variant?: CouponTicketVariant;
  productName: string;
  /**
   * Beneficio grande en promos (ej. "3x2", "20%").
   * Si viene, se muestra arriba y `productName` queda como subtítulo.
   */
  offerLabel?: string | null;
  branchName?: string | null;
  code: string;
  points?: number;
  status?: CouponTicketStatus;
  appliedLabel?: string | null;
  meta?: string | null;
  expiresAt?: string | null;
  usesLabel?: string | null;
  terms?: string | null;
  /** Fondo sólido del ticket cuando `status==='active'` y no hay `gradientColors`. Default: colors.primary. */
  background?: string;
  /** Gradiente 135deg del ticket cuando `status==='active'` (2+ colores). Tiene prioridad sobre `background`. */
  gradientColors?: [string, string, ...string[]];
  /** Label del badge en variantes birthday/promo (ej. "REGALO DE CUMPLEAÑOS", "OFERTA"). */
  badgeLabel?: string;
  copyEnabled?: boolean;
  compact?: boolean;
  icons?: CouponTicketIcons;
  onPress?: () => void;
  onInfoPress?: () => void;
  onCopyPress?: (code: string) => void;
};

export function CouponTicketCard({
  variant = "points",
  productName,
  offerLabel,
  branchName,
  code,
  points = 0,
  status = "active",
  appliedLabel,
  meta,
  expiresAt,
  usesLabel,
  terms,
  background,
  gradientColors,
  badgeLabel,
  copyEnabled,
  compact = false,
  icons = {},
  onPress,
  onInfoPress,
  onCopyPress,
}: CouponTicketCardProps) {
  const [codeVisible, setCodeVisible] = useState(false);
  const isActive = status === "active";
  const canCopy = copyEnabled ?? isActive;
  const isOffer = variant === "birthday" || variant === "promo";
  const pointsLabel = `${points.toLocaleString("es-AR")} pts`;
  const branchMeta = meta ?? (branchName ? `Válido en ${branchName}` : null);
  const useGradient = isActive && Boolean(gradientColors);
  const ticketBg = !isActive
    ? colors.surfaceElevated
    : useGradient
      ? undefined
      : (background ?? colors.primary);
  const trimmedOffer = offerLabel?.trim() || null;

  function handleCopy() {
    if (!canCopy) return;
    onCopyPress?.(code);
  }

  // Badge siempre visible (OFERTA/CUMPLEAÑOS/CUPÓN) para las 3 variantes,
  // sin indicador de estado Activo/Canjeado separado — igual que
  // FlipCouponTicket (web): el estado se transmite atenuando toda la
  // tarjeta (`ticketRedeemed`), no con un badge de texto aparte.
  const header = (
    <Inline justify="space-between" align="center" gap="sm">
      <Inline gap="xs" style={styles.badgeRow}>
        {icons.badge}
        {badgeLabel ? (
          <Text
            style={[styles.captionMedium, isActive ? styles.badgeText : styles.redeemedMuted]}
            numberOfLines={1}
          >
            {badgeLabel}
          </Text>
        ) : null}
      </Inline>
      {onInfoPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Más información"
          hitSlop={8}
          onPress={onInfoPress}
        >
          {icons.info}
        </Pressable>
      ) : null}
    </Inline>
  );

  function handleTicketPress() {
    if (onPress) {
      onPress();
      return;
    }
    onInfoPress?.();
  }

  return (
    <Pressable
      accessibilityRole={onPress || onInfoPress ? "button" : undefined}
      accessibilityLabel={`Cupón ${productName}`}
      disabled={!onPress && !onInfoPress}
      onPress={handleTicketPress}
      style={[
        styles.ticket,
        ticketBg ? { backgroundColor: ticketBg } : null,
        compact && (isOffer ? styles.ticketOfferCompact : styles.ticketCompact),
        !isActive && styles.ticketRedeemed,
      ]}
    >
      {useGradient && gradientColors ? (
        <LinearGradient
          colors={gradientColors}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      ) : null}
      <View style={[styles.notchLeft, { backgroundColor: colors.background }]} />
      <View style={[styles.notchRight, { backgroundColor: colors.background }]} />

      <Stack gap={compact ? "sm" : "md"} style={compact ? styles.compactBody : undefined}>
        {header}

        {!compact && !isOffer && isActive ? (
          <Text style={styles.valeLabel}>VALE</Text>
        ) : null}

        {trimmedOffer ? (
          <Stack gap="xs">
            <Text
              style={[
                styles.offerHeadline,
                isActive ? styles.whiteText : styles.redeemedText,
              ]}
              numberOfLines={1}
            >
              {trimmedOffer}
            </Text>
            <Text
              style={[
                styles.offerSubtitle,
                isActive ? styles.softText : styles.redeemedMuted,
              ]}
              numberOfLines={compact ? 1 : 2}
            >
              {productName}
            </Text>
          </Stack>
        ) : (
          <Text
            style={[
              compact ? styles.bodyMedium : styles.subtitle,
              isActive ? styles.whiteText : styles.redeemedText,
            ]}
            numberOfLines={compact ? 2 : 3}
          >
            {productName}
          </Text>
        )}

        {branchMeta ? (
          <Text
            style={[styles.caption, isActive ? styles.softText : styles.redeemedMuted]}
            numberOfLines={compact ? 1 : 2}
          >
            {branchMeta}
          </Text>
        ) : null}

        <View style={[styles.divider, !isActive && styles.dividerRedeemed]} />

        <Stack gap="xs" style={styles.codeBlock}>
          <View style={styles.codeLabelRow}>
            <Text
              style={[
                styles.captionMedium,
                styles.codeLabel,
                isActive ? styles.softText : styles.redeemedMuted,
              ]}
            >
              CODIGO
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={codeVisible ? "Ocultar código" : "Mostrar código"}
              hitSlop={8}
              onPress={() => setCodeVisible((current) => !current)}
            >
              {codeVisible ? icons.eyeClosed : icons.eyeOpen}
            </Pressable>
          </View>
          <View style={styles.codeRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={
                codeVisible ? (canCopy ? `Copiar código ${code}` : `Código ${code}`) : "Código oculto"
              }
              disabled={!canCopy || !codeVisible}
              onPress={handleCopy}
              style={styles.codeTextHit}
            >
              <Text
                style={[
                  styles.captionMedium,
                  styles.codeValue,
                  isActive ? styles.whiteText : styles.redeemedText,
                ]}
                numberOfLines={1}
              >
                {codeVisible ? code : "*".repeat(Math.max(code.length, 6))}
              </Text>
            </Pressable>
            {canCopy && codeVisible ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Copiar código ${code}`}
                hitSlop={8}
                onPress={handleCopy}
                style={styles.codeCopy}
              >
                {icons.copy}
              </Pressable>
            ) : null}
          </View>
        </Stack>

        {isOffer ? (
          <Inline justify="space-between" gap="sm">
            {expiresAt ? (
              <Text
                style={[styles.caption, isActive ? styles.softText : styles.redeemedMuted]}
                numberOfLines={1}
              >
                Hasta: {expiresAt}
              </Text>
            ) : (
              <View />
            )}
            {usesLabel ? (
              <Text
                style={[styles.caption, isActive ? styles.softText : styles.redeemedMuted]}
                numberOfLines={1}
              >
                Usos: {usesLabel}
              </Text>
            ) : null}
          </Inline>
        ) : (
          <Text style={[styles.caption, isActive ? styles.softText : styles.redeemedMuted]}>
            {isActive ? pointsLabel : (appliedLabel ?? pointsLabel)}
          </Text>
        )}

        {!compact && terms ? (
          <Text
            style={[styles.caption, styles.terms, isActive ? styles.softText : styles.redeemedMuted]}
            numberOfLines={2}
          >
            {terms}
          </Text>
        ) : null}
      </Stack>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ticket: {
    borderRadius: radius.xl,
    overflow: "hidden",
    padding: spacing.lg,
    position: "relative",
  },
  ticketCompact: {
    height: COUPON_TICKET_COMPACT_HEIGHT,
    padding: spacing.md,
    width: COUPON_TICKET_COMPACT_WIDTH,
  },
  ticketOfferCompact: {
    minHeight: 168,
    padding: spacing.md,
    width: COUPON_TICKET_OFFER_WIDTH,
  },
  ticketRedeemed: {
    borderColor: colors.border,
    borderWidth: 1,
  },
  compactBody: {
    flex: 1,
    justifyContent: "flex-start",
    gap: spacing.xs,
  },
  badgeRow: { flex: 1, flexShrink: 1, minWidth: 0 },
  badgeText: {
    color: colors.surface,
    flexShrink: 1,
    letterSpacing: 0.4,
    opacity: 0.92,
  },
  divider: {
    borderBottomColor: "rgba(255,255,255,0.35)",
    borderBottomWidth: 1,
    borderStyle: "dashed",
    marginVertical: spacing.xs,
  },
  dividerRedeemed: {
    borderBottomColor: colors.border,
  },
  codeBlock: {
    alignItems: "center",
    width: "100%",
  },
  codeLabelRow: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs,
    justifyContent: "center",
  },
  codeLabel: {
    letterSpacing: 0.8,
    textAlign: "center",
  },
  codeRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
    minHeight: 20,
    position: "relative",
    width: "100%",
  },
  codeTextHit: {
    maxWidth: "80%",
  },
  codeValue: {
    textAlign: "center",
  },
  codeCopy: {
    marginLeft: spacing.xs,
  },
  notchLeft: {
    borderRadius: 10,
    height: 20,
    left: -10,
    position: "absolute",
    top: "52%",
    width: 20,
    zIndex: 2,
  },
  notchRight: {
    borderRadius: 10,
    height: 20,
    position: "absolute",
    right: -10,
    top: "52%",
    width: 20,
    zIndex: 2,
  },
  whiteText: { color: colors.surface },
  redeemedText: { color: colors.text },
  redeemedMuted: { color: colors.textMuted },
  valeLabel: { ...typography.captionMedium, color: "#FFCF5C", letterSpacing: 1 },
  softText: { color: "#EEEAFE" },
  terms: { textAlign: "center", textTransform: "uppercase" },
  subtitle: { ...typography.subtitle },
  bodyMedium: { ...typography.bodyMedium },
  offerHeadline: {
    ...typography.subtitle,
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.4,
    lineHeight: 32,
  },
  offerSubtitle: {
    ...typography.captionMedium,
    fontSize: 12,
    lineHeight: 16,
  },
  caption: { ...typography.caption },
  captionMedium: { ...typography.captionMedium },
});
