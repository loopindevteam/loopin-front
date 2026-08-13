import type { CSSProperties, ReactNode } from "react";

/**
 * Carcasa compartida del ticket cliente (mordidas laterales reales).
 * Fuente de verdad de forma: usada por FlipCouponTicket y superficies
 * hermanas (ej. historial de canjes). El color va por `background`.
 *
 * Recorta dos "mordidas" circulares reales en los costados (no un círculo
 * pintado imitando el color de fondo — eso solo funciona sobre una
 * superficie plana y falla contra el gradiente del modal/página detrás).
 * `mask-composite: intersect` deja transparente donde CUALQUIERA de los
 * dos círculos es transparente, sea cual sea lo que haya detrás.
 */
const NOTCH_MASK =
    "radial-gradient(circle 0.75rem at 0% 50%, transparent 96%, #000 100%), " +
    "radial-gradient(circle 0.75rem at 100% 50%, transparent 96%, #000 100%)";

export const couponTicketNotchStyle: CSSProperties = {
    maskImage: NOTCH_MASK,
    WebkitMaskImage: NOTCH_MASK,
    maskComposite: "intersect",
    WebkitMaskComposite: "source-in",
    maskRepeat: "no-repeat",
    maskSize: "100% 100%",
};

export type CouponTicketShellProps = {
    background: string;
    children: ReactNode;
    className?: string;
    style?: CSSProperties;
};

export function CouponTicketShell({
    background,
    children,
    className = "",
    style,
}: CouponTicketShellProps) {
    return (
        <div
            className={`rounded-2xl text-white ${className}`}
            style={{
                background,
                ...couponTicketNotchStyle,
                ...style,
            }}
        >
            {children}
        </div>
    );
}
