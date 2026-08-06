"use client";

import { memo } from "react";
import { CodigoCliente } from "@/types/codigos";
import { Package } from "lucide-react";
import { formatDate } from "@/utils/utils";
import { CuponTicketCard } from "@/components/ui/CuponTicketCard";
import { cn } from "@/utils/utils";

interface CuponCardProps {
    codigo: CodigoCliente;
    onClick?: (codigo: CodigoCliente) => void;
    tipo?: "activos" | "inactivos";
}

function resolveFechaCanje(codigo: CodigoCliente): string | null {
    const raw = codigo.can_fecha_canje ?? codigo.cod_fecha_canje;
    if (raw == null) return null;
    const trimmed = String(raw).trim();
    return trimmed.length > 0 ? trimmed : null;
}

/** Mismo footprint que FlipCouponTicket (promos): h-36 × 17rem. */
const COMPACT_TICKET_CLASS = cn(
    "h-36 w-[17rem] shrink-0 gap-1! p-2.5!",
    "[&_.lp-coupon-card__header]:gap-2",
    "[&_.lp-coupon-card__eyebrow]:text-[10px] [&_.lp-coupon-card__eyebrow]:font-bold",
    "[&_.lp-coupon-card__title]:line-clamp-2 [&_.lp-coupon-card__title]:text-base [&_.lp-coupon-card__title]:leading-snug",
    "[&_.lp-coupon-card__meta]:truncate [&_.lp-coupon-card__meta]:text-[11px]",
    "[&_.lp-coupon-card__content]:gap-0.5",
    "[&_.lp-coupon-card__divider]:my-0.5",
    "[&_.lp-coupon-card__code]:mt-auto [&_.lp-coupon-card__code]:px-2 [&_.lp-coupon-card__code]:py-1.5 [&_.lp-coupon-card__code]:text-xs",
    "[&_.lp-reward-card__footer]:mt-0.5 [&_.lp-reward-card__footer]:text-[10px]"
);

function CuponCardInner({ codigo, onClick, tipo }: CuponCardProps) {
    const isInactive = tipo === "inactivos";
    const fechaCanje = isInactive ? resolveFechaCanje(codigo) : null;

    return (
        <CuponTicketCard
            className={COMPACT_TICKET_CLASS}
            badge={
                <span className={`lp-badge${isInactive ? "" : " lp-badge--success"}`}>
                    {isInactive ? "Canjeado" : "Activo"}
                </span>
            }
            headerIcon={<Package size={16} aria-hidden />}
            eyebrow="CUPÓN DESCUENTO"
            title={codigo.pro_nom}
            meta={codigo.suc_nom}
            code={codigo.cod_publico}
            codeAside={<span>{codigo.pro_puntos_canje} pts</span>}
            footerLeft={
                fechaCanje ? <span>Canjeado el {formatDate(fechaCanje)}</span> : null
            }
            redeemed={isInactive}
            onClick={onClick ? () => onClick(codigo) : undefined}
        />
    );
}

const CuponCard = memo(CuponCardInner);
CuponCard.displayName = "CuponCard";

export default CuponCard;
