"use client";

import { memo } from "react";
import { CodigoCliente } from "@/types/codigos";
import { Package } from "lucide-react";
import { formatDate } from "@/utils/utils";
import { CuponTicketCard } from "@/components/ui/CuponTicketCard";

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

function CuponCardInner({ codigo, onClick, tipo }: CuponCardProps) {
    const isInactive = tipo === "inactivos";
    const fechaCanje = isInactive ? resolveFechaCanje(codigo) : null;

    return (
        <CuponTicketCard
            className="min-w-55 max-w-75"
            badge={
                <span className={`lp-badge${isInactive ? "" : " lp-badge--success"}`}>
                    {isInactive ? "Canjeado" : "Activo"}
                </span>
            }
            headerIcon={<Package size={20} aria-hidden />}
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
