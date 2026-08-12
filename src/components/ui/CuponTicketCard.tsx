import type { CSSProperties, ReactNode } from "react";

export type CuponTicketVariant = "default" | "promo";

export interface CuponTicketCardProps {
    /** Texto corto sobre el título (ej. "CUPÓN DESCUENTO"). */
    eyebrow?: ReactNode;
    title: string;
    /** Comercio o texto secundario bajo el título. */
    meta?: ReactNode;
    /** Ícono a la derecha del header. */
    headerIcon?: ReactNode;
    /** Badge de estado / etiqueta, a la izquierda del header. */
    badge?: ReactNode;
    /** Código del cupón (texto plano, no escaneable — no usar para QR/barcode). */
    code: string;
    /** Contenido junto al código (ej. puntos). */
    codeAside?: ReactNode;
    /** Pie: vigencia / fecha de canje. */
    footerLeft?: ReactNode;
    /** Pie: dato o acción adicional. */
    footerRight?: ReactNode;
    /** DESIGN.md §10.7: redeemed cambia a superficie neutral, no gradiente. */
    redeemed?: boolean;
    /** Color theme. `promo` = coral ticket; default = brand (cumple / puntos). */
    variant?: CuponTicketVariant;
    onClick?: () => void;
    className?: string;
    /** Contenido extra al final (ej. términos y condiciones). */
    children?: ReactNode;
    /**
     * Color de la muesca lateral (debe coincidir con el fondo detrás del ticket).
     * Default: blanco de página (listados cliente).
     */
    notchBg?: string;
}

/**
 * Ticket estático (sin flip) sobre .lp-coupon-card--ticket — p.ej. preview
 * en modales de encargado. La silueta/muescas deben alinearse con
 * FlipCouponTicket (fuente de verdad cliente), no con el ticket flat de mobile.
 * La muesca lateral recorta dos círculos del color de la superficie detrás
 * (--lp-coupon-notch-bg); default var(--white).
 */
export function CuponTicketCard({
    eyebrow,
    title,
    meta,
    headerIcon,
    badge,
    code,
    codeAside,
    footerLeft,
    footerRight,
    redeemed = false,
    variant = "default",
    onClick,
    className = "",
    children,
    notchBg = "var(--white)",
}: CuponTicketCardProps) {
    const classes = [
        "lp-coupon-card",
        "lp-coupon-card--ticket",
        variant === "promo" ? "lp-coupon-card--promo" : "",
        redeemed ? "lp-coupon-card--redeemed" : "",
        "w-full text-left",
        className,
    ]
        .filter(Boolean)
        .join(" ");
    const style = { "--lp-coupon-notch-bg": notchBg } as CSSProperties;

    const content = (
        <>
            {(badge || headerIcon) && (
                <div className="lp-coupon-card__header">
                    {badge}
                    {headerIcon}
                </div>
            )}
            <div className="lp-coupon-card__content">
                {eyebrow ? <span className="lp-coupon-card__eyebrow">{eyebrow}</span> : null}
                <h3 className="lp-coupon-card__title">{title}</h3>
                {meta ? <p className="lp-coupon-card__meta">{meta}</p> : null}
            </div>
            <div className="lp-coupon-card__divider" />
            <div className="lp-coupon-card__code">
                <span>{code}</span>
                {codeAside}
            </div>
            {footerLeft || footerRight ? (
                <div className="lp-reward-card__footer">
                    {footerLeft}
                    {footerRight}
                </div>
            ) : null}
            {children}
        </>
    );

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className={classes} style={style}>
                {content}
            </button>
        );
    }

    return (
        <div className={classes} style={style}>
            {content}
        </div>
    );
}
