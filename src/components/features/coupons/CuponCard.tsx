"use client";

import { memo } from "react";
import { CodigoCliente } from "@/types/codigos";
import { Hand, Package, MapPin } from "lucide-react";
import { formatDate } from "@/utils/utils";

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
    const handleClick = () => {
        onClick?.(codigo);
    };

    const isInactive = tipo === "inactivos";
    const fechaCanje = isInactive ? resolveFechaCanje(codigo) : null;

    const cardBg = isInactive ? "bg-[var(--gray-400)]" : "bg-[var(--violet-200)]";
    const cardText = isInactive ? "text-[var(--gray-100)]" : "text-[var(--white)]";
    const accentText = isInactive ? "text-[var(--gray-200)]" : "text-[var(--violet-100)]";
    const iconColor = isInactive ? "text-[var(--gray-100)]" : "text-[var(--violet-100)]";

    return (
        <button
            type="button"
            className={`flex-1 flex flex-col items-start justify-between h-55 min-w-[220px] ${cardText} ${cardBg} p-4 rounded-[var(--lp-radius-lg)] transition-all duration-300 ease-in-out hover:bg-opacity-90 hover:shadow-xl hover:-translate-y-1 cursor-pointer group max-w-[300px] w-full text-left border-0`}
            onClick={handleClick}
        >
            <div className="flex w-full flex-col gap-3">
                <div className="flex items-start gap-2 w-full justify-between">
                    <div className="flex items-center gap-2">
                        <Package size={18} className={accentText} />
                        <h3 className={`text-sm font-semibold ${accentText}`}>
                            CUPÓN DESCUENTO
                        </h3>
                    </div>
                    <Hand
                        size={20}
                        className={`${iconColor} group-hover:rotate-12 transition-transform duration-300`}
                    />
                </div>

                <div className="flex flex-col gap-1">
                    <h4 className="text-lg font-bold leading-tight">
                        {codigo?.pro_nom}
                    </h4>
                    <p className={`text-sm ${accentText}`}>
                        {codigo.pro_puntos_canje} puntos de canje
                    </p>
                    {fechaCanje ? (
                        <p className={`text-xs ${accentText}`}>
                            Canjeado el {formatDate(fechaCanje)}
                        </p>
                    ) : null}
                </div>

                <div className="rounded py-1 w-fit">
                    <p className="text-sm font-mono font-medium tracking-wider">
                        Código
                    </p>
                    <p className="text-sm font-mono font-bold tracking-wider">
                        {codigo.cod_publico}
                    </p>
                </div>
            </div>

            <div className="flex items-center gap-1 w-full mt-2">
                <MapPin size={14} className={iconColor} />
                <span className={`text-sm ${accentText} truncate`}>
                    {codigo.suc_nom}
                </span>
            </div>
        </button>
    );
}

const CuponCard = memo(CuponCardInner);
CuponCard.displayName = "CuponCard";

export default CuponCard;
