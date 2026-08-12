"use client";

import { useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { ArrowLeft, Calendar, Eye, EyeOff, Gift, Info, Package, Star, Tag } from "lucide-react";

/**
 * Fuente de verdad visual de cupones en Loopin (web cliente).
 *
 * Mobile / `@joapozzo/ui-client` CouponTicketCard deben CONVERGER hacia este
 * diseño — nunca al revés. No reemplazar call-sites web por CouponTicketCard.
 */
export type FlipCouponVariant = "promo" | "birthday" | "puntos";

export type FlipCouponTicketProps = {
    variant: FlipCouponVariant;
    title: string;
    /** Nombre de producto debajo del beneficio (promos). */
    subtitle?: string | null;
    code: string;
    branchName: string;
    expiresLabel: string;
    usesLabel: string;
    terms?: string | null;
    /** Tap on the front code when visible (e.g. open promo modal / copy). */
    onCodePress?: () => void;
    className?: string;
};

/** Gradiente de ticket promocional — única fuente de verdad para reusar en otras superficies (ej. accesos rápidos) y mantener coherencia visual. */
export const PROMO_GRADIENT =
    "linear-gradient(135deg, var(--lp-coral-700, #C62F50) 0%, var(--lp-coral-800, #A32945) 58%, var(--lp-brand-900, #4428AA) 140%)";

/** Gradiente de ticket de cumpleaños — misma idea que PROMO_GRADIENT. */
export const BIRTHDAY_GRADIENT =
    "linear-gradient(135deg, var(--lp-brand-600, #6847F1) 0%, var(--lp-brand-800, #5534D4) 58%, var(--lp-coral-800, #A32945) 140%)";

/** Cupón por puntos — misma silueta que promo; color brand Loopin. */
export const PUNTOS_GRADIENT = BIRTHDAY_GRADIENT;

const VARIANT_STYLE: Record<
    FlipCouponVariant,
    { background: string; badge: string; badgeIcon: ReactNode }
> = {
    promo: {
        background: PROMO_GRADIENT,
        badge: "OFERTA",
        badgeIcon: <Tag size={12} aria-hidden className="shrink-0" />,
    },
    birthday: {
        background: BIRTHDAY_GRADIENT,
        badge: "CUMPLEAÑOS",
        badgeIcon: <Gift size={12} aria-hidden className="shrink-0" />,
    },
    puntos: {
        background: PUNTOS_GRADIENT,
        badge: "CUPÓN",
        badgeIcon: <Package size={12} aria-hidden className="shrink-0" />,
    },
};

/**
 * Recorta dos "mordidas" circulares reales en los costados (no un círculo
 * pintado imitando el color de fondo — eso solo funciona sobre una
 * superficie plana y falla contra el gradiente del modal/página detrás).
 * `mask-composite: intersect` deja transparente donde CUALQUIERA de los
 * dos círculos es transparente, sea cual sea lo que haya detrás.
 */
const NOTCH_MASK =
    "radial-gradient(circle 0.75rem at 0% 50%, transparent 96%, #000 100%), " +
    "radial-gradient(circle 0.75rem at 100% 50%, transparent 96%, #000 100%)";

const notchMaskStyle: CSSProperties = {
    maskImage: NOTCH_MASK,
    WebkitMaskImage: NOTCH_MASK,
    maskComposite: "intersect",
    WebkitMaskComposite: "source-in",
    maskRepeat: "no-repeat",
    maskSize: "100% 100%",
};

function FaceShell({
    isVisible,
    hiddenRotation,
    background,
    children,
}: {
    isVisible: boolean;
    hiddenRotation: "-180deg" | "180deg";
    background: string;
    children: ReactNode;
}) {
    return (
        <div
            className={`absolute inset-0 flex flex-col justify-start gap-1 rounded-2xl px-4 py-3 text-white shadow-lg transition-all duration-500 ${
                isVisible ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
            }`}
            style={{
                background,
                transform: isVisible ? "rotateY(0deg)" : `rotateY(${hiddenRotation})`,
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                ...notchMaskStyle,
            }}
        >
            {children}
        </div>
    );
}

function maskCouponCode(code: string) {
    return "*".repeat(Math.max(code.length, 6));
}

/** Compact flip ticket — same shell for promo & birthday (color/badge only differ). */
export function FlipCouponTicket({
    variant,
    title,
    subtitle,
    code,
    branchName,
    expiresLabel,
    usesLabel,
    terms,
    onCodePress,
    className = "",
}: FlipCouponTicketProps) {
    const [flipped, setFlipped] = useState(false);
    const [codeVisible, setCodeVisible] = useState(false);
    const theme = VARIANT_STYLE[variant];
    const displayCode = codeVisible ? code : maskCouponCode(code);
    const hasSubtitle = Boolean(subtitle?.trim());

    const toggleFlip = (event: MouseEvent) => {
        event.stopPropagation();
        setFlipped((current) => !current);
    };

    const toggleCodeVisibility = (event: MouseEvent) => {
        event.stopPropagation();
        setCodeVisible((current) => !current);
    };

    const handleCodePress = (event: MouseEvent) => {
        event.stopPropagation();
        if (!codeVisible) {
            setCodeVisible(true);
            return;
        }
        onCodePress?.();
    };

    return (
        <div className={`relative h-36 w-[17rem] perspective-[1000px] ${className}`}>
            <FaceShell isVisible={!flipped} hiddenRotation="-180deg" background={theme.background}>
                <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex min-w-0 items-center gap-1 text-[10px] font-bold text-white/90">
                        {theme.badgeIcon}
                        <span className="truncate">{theme.badge}</span>
                    </span>
                    <button
                        type="button"
                        onClick={toggleFlip}
                        aria-label="Ver detalle del cupón"
                        className="shrink-0 rounded-full p-0.5 text-white/80 transition-colors hover:bg-white/15"
                    >
                        <Info size={14} aria-hidden />
                    </button>
                </div>

                <div className={hasSubtitle ? "min-h-0 flex-1" : "h-11"}>
                    <h3
                        className={
                            hasSubtitle
                                ? "line-clamp-1 text-2xl font-extrabold leading-none tracking-tight"
                                : "line-clamp-2 text-base font-bold leading-snug"
                        }
                    >
                        {title}
                    </h3>
                    {hasSubtitle ? (
                        <p className="mt-1 line-clamp-1 text-xs font-medium text-white/85">
                            {subtitle}
                        </p>
                    ) : null}
                </div>

                <div className="mt-auto w-full">
                    <div className="mb-0.5 flex items-center justify-center gap-1.5">
                        <p className="text-[10px] font-semibold tracking-wider text-white/75">
                            CODIGO
                        </p>
                        <button
                            type="button"
                            onClick={toggleCodeVisibility}
                            aria-label={codeVisible ? "Ocultar código" : "Mostrar código"}
                            className="rounded-full p-0.5 text-white/90 transition-colors hover:bg-white/15"
                        >
                            {codeVisible ? (
                                <EyeOff size={12} aria-hidden />
                            ) : (
                                <Eye size={12} aria-hidden />
                            )}
                        </button>
                    </div>
                    <button
                        type="button"
                        onClick={handleCodePress}
                        className="mx-auto block max-w-[90%] truncate text-center font-mono text-base font-bold tracking-wider transition-colors hover:text-white/90"
                        aria-label={
                            codeVisible
                                ? `Código ${code}`
                                : "Código oculto — tocá para mostrar"
                        }
                    >
                        {displayCode}
                    </button>
                </div>
            </FaceShell>

            <FaceShell isVisible={flipped} hiddenRotation="180deg" background={theme.background}>
                <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold text-white/90">DETALLE</span>
                    <button
                        type="button"
                        onClick={toggleFlip}
                        aria-label="Volver al frente"
                        className="shrink-0 rounded-full p-0.5 text-white/90 transition-colors hover:bg-white/15"
                    >
                        <ArrowLeft size={14} aria-hidden />
                    </button>
                </div>

                <div className="mt-1 flex min-h-0 flex-1 flex-col justify-between gap-2">
                    <div className="space-y-1.5">
                        <p className="flex items-center gap-1 text-[11px] leading-snug text-white/90">
                            <Star size={11} className="shrink-0" aria-hidden />
                            <span className="truncate">Válido en {branchName}</span>
                        </p>

                        <div className="flex items-center justify-between gap-2 text-[10px] leading-snug text-white/85">
                            <span className="inline-flex min-w-0 items-center gap-1">
                                <Calendar size={11} className="shrink-0" aria-hidden />
                                <span className="truncate">Hasta: {expiresLabel}</span>
                            </span>
                            <span className="shrink-0">
                                {variant === "puntos" ? usesLabel : `Usos: ${usesLabel}`}
                            </span>
                        </div>
                    </div>

                    <p className="line-clamp-2 text-center text-[9px] leading-snug text-white/70">
                        {terms?.trim() || "Sin términos y condiciones"}
                    </p>
                </div>
            </FaceShell>
        </div>
    );
}
