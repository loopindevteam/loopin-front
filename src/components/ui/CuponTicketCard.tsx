import type { CSSProperties, ReactNode } from "react";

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
    onClick?: () => void;
    className?: string;
    /** Contenido extra al final (ej. términos y condiciones). */
    children?: ReactNode;
}

/**
 * Ticket de cupón sobre .lp-coupon-card--ticket (DESIGN.md §10.7): misma
 * silueta que CouponTicketCard en mobile. La muesca lateral se resuelve
 * recortando dos círculos del color de la superficie real detrás del
 * ticket (--lp-coupon-notch-bg) — acá se fija a var(--white), el fondo de
 * página real donde viven CuponCard y BirthdayCuponCard.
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
    onClick,
    className = "",
    children,
}: CuponTicketCardProps) {
    const classes = `lp-coupon-card lp-coupon-card--ticket${
        redeemed ? " lp-coupon-card--redeemed" : ""
    } w-full text-left ${className}`;
    const style = { "--lp-coupon-notch-bg": "var(--white)" } as CSSProperties;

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
