import type { ReactNode } from "react";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { colors, radius, spacing, typography } from "@joapozzo/design-tokens";
import { Inline } from "./Inline";

// INTERIM — carcasa RN de cupones para mobile únicamente.
//
// Fuente de verdad visual: `loopin-web-test/src/components/ui/FlipCouponTicket.tsx`
// (gradientes, flip DETALLE, muescas por mask, badges OFERTA/CUMPLEAÑOS/CUPÓN).
// Este componente NO debe usarse en web cliente ni sobrescribir FlipCouponTicket.
// Paridad correcta = portar Flip → mobile / ui-client, nunca mobile → web.
//
// La cara visible SOLO muestra lo que muestra la cara frontal de
// FlipCouponTicket: badge + título + código. Comercio/vencimiento/usos/
// términos son contenido de la cara "DETALLE" (reverso del flip) — acá,
// sin flip, esos datos viven en el InfoSheet del wrapper de cada
// plataforma, nunca en la cara visible del ticket (si se agregan acá se
// vuelve a romper el fit, que es justamente el bug que este archivo arregla).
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
//
// Mismo ancho que FlipCouponTicket (web): `w-[17rem]` = 272. Alto levantado
// respecto al de web (`h-36` = 144) a pedido explícito, para que el título
// de 2 líneas + código nunca se sientan apretados.
export const COUPON_TICKET_COMPACT_WIDTH = 272;
export const COUPON_TICKET_COMPACT_HEIGHT = 168;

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
  code: string;
  status?: CouponTicketStatus;
  /** Fondo sólido del ticket cuando `status==='active'` y no hay `gradientColors`. Default: colors.primary. */
  background?: string;
  /** Gradiente 135deg del ticket cuando `status==='active'` (2+ colores). Tiene prioridad sobre `background`. */
  gradientColors?: [string, string, ...string[]];
  /** Label del badge en variantes birthday/promo (ej. "REGALO DE CUMPLEAÑOS", "OFERTA"). */
  badgeLabel?: string;
  copyEnabled?: boolean;
  compact?: boolean;
  icons?: CouponTicketIcons;
  /**
   * Color de las muescas laterales — simulan un troquelado, "revelando" lo
   * que hay detrás del ticket. RN no tiene mask-image como web
   * (`CouponTicketShell`), así que hay que pasar el color real del fondo
   * inmediato del ticket en cada contexto. Default: colors.background (el
   * fondo blanco estándar de la app — correcto en Home/Cupones/Historial).
   * Sobre un fondo degradé (ej. BirthdayGiftModal) hay que pasar un color
   * que matchee ese degradé, si no queda un círculo blanco feo.
   */
  notchColor?: string;
  onPress?: () => void;
  onInfoPress?: () => void;
  onCopyPress?: (code: string) => void;
};

export function CouponTicketCard({
  productName,
  offerLabel,
  code,
  status = "active",
  background,
  gradientColors,
  badgeLabel,
  copyEnabled,
  compact = false,
  icons = {},
  notchColor = colors.background,
  onPress,
  onInfoPress,
  onCopyPress,
}: CouponTicketCardProps) {
  const [codeVisible, setCodeVisible] = useState(false);
  const isActive = status === "active";
  const canCopy = copyEnabled ?? isActive;
  const useGradient = isActive && Boolean(gradientColors);
  const ticketBg = !isActive
    ? colors.surfaceElevated
    : useGradient
      ? undefined
      : (background ?? colors.primary);
  const trimmedOffer = offerLabel?.trim() || null;
  const hasSubtitle = Boolean(trimmedOffer);

  function handleCopy() {
    if (!canCopy) return;
    onCopyPress?.(code);
  }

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
        compact ? styles.ticketCompact : styles.ticketFull,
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
      {!isActive ? <View pointerEvents="none" style={styles.redeemedOutline} /> : null}
      <View style={styles.body}>
        <View style={styles.topGroup}>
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

          <View style={hasSubtitle ? styles.titleBlockSubtitle : styles.titleBlockPlain}>
            {hasSubtitle ? (
              <>
                <Text
                  style={[styles.offerHeadline, isActive ? styles.whiteText : styles.redeemedText]}
                  numberOfLines={1}
                >
                  {trimmedOffer}
                </Text>
                <Text
                  style={[styles.offerSubtitle, isActive ? styles.softText : styles.redeemedMuted]}
                  numberOfLines={1}
                >
                  {productName}
                </Text>
              </>
            ) : (
              <Text
                style={[styles.plainTitle, isActive ? styles.whiteText : styles.redeemedText]}
                numberOfLines={2}
              >
                {productName}
              </Text>
            )}
          </View>
        </View>

        <View style={styles.codeBlock}>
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
        </View>
      </View>
      <View style={[styles.notchLeft, { backgroundColor: notchColor }]} />
      <View style={[styles.notchRight, { backgroundColor: notchColor }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  ticket: {
    borderRadius: radius.xl,
    overflow: "hidden",
    padding: spacing.md,
    position: "relative",
  },
  ticketCompact: {
    height: COUPON_TICKET_COMPACT_HEIGHT,
    width: COUPON_TICKET_COMPACT_WIDTH,
  },
  ticketFull: {
    height: COUPON_TICKET_COMPACT_HEIGHT + 24,
    width: "100%",
  },
  ticketRedeemed: {
    overflow: "visible",
  },
  // El outline va en un hijo, no en el Pressable: si el borde está en el
  // padre, las muescas no pueden taparlo y se ve que el hueco es falso.
  redeemedOutline: {
    ...StyleSheet.absoluteFillObject,
    borderColor: colors.border,
    borderRadius: radius.xl,
    borderWidth: 1,
  },
  // Header arriba, título debajo, código anclado abajo — mismo
  // `flex flex-col justify-start` + `mt-auto` en el bloque de código que
  // FlipCouponTicket (web).
  body: {
    flex: 1,
    justifyContent: "space-between",
  },
  topGroup: {
    gap: spacing.sm,
  },
  badgeRow: { flex: 1, flexShrink: 1, minWidth: 0 },
  badgeText: {
    color: colors.surface,
    flexShrink: 1,
    letterSpacing: 0.4,
    opacity: 0.92,
  },
  titleBlockPlain: {},
  titleBlockSubtitle: {
    gap: spacing.xs,
  },
  plainTitle: {
    ...typography.subtitle,
    fontSize: 17,
    lineHeight: 22,
  },
  codeBlock: {
    alignItems: "center",
    gap: spacing.xs,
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
    fontSize: 16,
    letterSpacing: 1,
    textAlign: "center",
  },
  codeCopy: {
    marginLeft: spacing.xs,
  },
  notchLeft: {
    borderRadius: 11,
    height: 22,
    left: -11,
    position: "absolute",
    top: "52%",
    width: 22,
    zIndex: 3,
  },
  notchRight: {
    borderRadius: 11,
    height: 22,
    position: "absolute",
    right: -11,
    top: "52%",
    width: 22,
    zIndex: 3,
  },
  whiteText: { color: colors.surface },
  redeemedText: { color: colors.text },
  redeemedMuted: { color: colors.textMuted },
  softText: { color: "#EEEAFE" },
  offerHeadline: {
    ...typography.subtitle,
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.4,
    lineHeight: 30,
  },
  offerSubtitle: {
    ...typography.captionMedium,
    fontSize: 12,
    lineHeight: 16,
  },
  captionMedium: { ...typography.captionMedium },
});
