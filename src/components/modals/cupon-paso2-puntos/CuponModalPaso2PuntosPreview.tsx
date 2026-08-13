"use client";

import React from "react";
import { Coins } from "lucide-react";
import { CuponTicketCard } from "@/components/ui/CuponTicketCard";
import { formatDate } from "@/utils/utils";

interface CuponModalPaso2PuntosPreviewProps {
    isMounted: boolean;
    effectiveIsClosing: boolean;
    codigoValue: string;
    puntosValue: number | undefined;
    fechaValue: string;
    usosValue: number | undefined;
}

export const CuponModalPaso2PuntosPreview: React.FC<CuponModalPaso2PuntosPreviewProps> = ({
    isMounted,
    effectiveIsClosing,
    codigoValue,
    puntosValue,
    fechaValue,
    usosValue,
}) => {
    const displayCode = codigoValue.trim() || "TUCODIGO";
    const displayPoints =
        puntosValue != null && !Number.isNaN(puntosValue)
            ? puntosValue.toLocaleString("es-AR")
            : "—";
    const titlePoints =
        puntosValue != null && !Number.isNaN(puntosValue)
            ? `+${puntosValue.toLocaleString("es-AR")} puntos`
            : "Sin puntos aún";

    return (
        <div
            className={`flex shrink-0 flex-col gap-2.5 transition-opacity duration-300 ${
                isMounted && !effectiveIsClosing ? "opacity-100" : "opacity-0"
            }`}
        >
            <div>
                <p className="cupon-modal-section-label mb-1.5">Así se verá el cupón</p>
                <div
                    className="w-full
                        [&_.lp-coupon-card]:!gap-1.5
                        [&_.lp-coupon-card]:!p-3
                        [&_.lp-coupon-card__title]:!text-base
                        [&_.lp-coupon-card__title]:!leading-tight
                        [&_.lp-coupon-card__eyebrow]:!text-[9px]
                        [&_.lp-coupon-card__meta]:!text-[11px]
                        [&_.lp-coupon-card__code]:!py-1.5
                        [&_.lp-coupon-card__code]:!text-xs
                        [&_.lp-coupon-card__header]:!mb-0
                        [&_.lp-reward-card__footer]:!mt-0
                        [&_.lp-reward-card__footer]:!text-[10px]
                        [&_.lp-coupon-card__divider]:!my-0.5"
                >
                    <CuponTicketCard
                        className="min-w-0 max-w-none"
                        notchBg="var(--lp-color-surface-raised)"
                        headerIcon={<Coins size={16} aria-hidden />}
                        eyebrow="CUPÓN DE PUNTOS"
                        title={titlePoints}
                        code={displayCode}
                        codeAside={<span>{displayPoints} pts</span>}
                        footerLeft={
                            fechaValue ? (
                                <span>Hasta {formatDate(fechaValue)}</span>
                            ) : (
                                <span>Sin fecha</span>
                            )
                        }
                        footerRight={
                            usosValue != null && !Number.isNaN(usosValue) ? (
                                <span>{usosValue} usos</span>
                            ) : null
                        }
                    />
                </div>
            </div>

            <p className="rounded-[var(--lp-radius-md)] border border-[var(--lp-color-success-border)] bg-[var(--lp-color-success-surface)] px-3 py-2 text-[11px] leading-snug text-[var(--lp-color-text-secondary)]">
                Los puntos se acreditan en la tarjeta del cliente al canjear el código, hasta
                agotar los usos.
            </p>
        </div>
    );
};
