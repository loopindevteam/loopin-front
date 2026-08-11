"use client";

import { memo } from "react";
import { Copy, Eye, EyeOff, Info } from "lucide-react";
import toast from "react-hot-toast";
import { CodigoCliente } from "@/types/codigos";
import { formatDate } from "@/utils/utils";
import { CouponTicketCard } from "@joapozzo/ui-client";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigosStore } from "@/stores/useCodigosStore";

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

async function handleCopy(code: string) {
    try {
        await navigator.clipboard.writeText(code);
        toast.success("Código copiado");
    } catch {
        toast.error("No se pudo copiar el código");
    }
}

function CuponCardInner({ codigo, onClick, tipo }: CuponCardProps) {
    const openModal = useModalStore((s) => s.openModal);
    const setCodigoSeleccionado = useCodigosStore((s) => s.setCodigoSeleccionado);
    const isInactive = tipo === "inactivos";
    const fechaCanje = isInactive ? resolveFechaCanje(codigo) : null;

    const expiresLabel = fechaCanje
        ? formatDate(fechaCanje)
        : codigo.cod_fecha_expiracion
          ? formatDate(codigo.cod_fecha_expiracion)
          : "Sin venc.";

    const openCodeModal = () => {
        setCodigoSeleccionado(codigo, null);
        openModal("codigoCliente");
        onClick?.(codigo);
    };

    const iconColor = isInactive ? "#726B7A" : "#FFFFFF";

    return (
        <CouponTicketCard
            compact
            variant="points"
            status={isInactive ? "redeemed" : "active"}
            productName={codigo.pro_nom}
            code={codigo.cod_publico}
            branchName={codigo.suc_nom}
            points={Number(codigo.pro_puntos_canje)}
            expiresAt={expiresLabel}
            icons={{
                info: <Info size={20} color={iconColor} />,
                eyeOpen: <Eye size={16} color={iconColor} />,
                eyeClosed: <EyeOff size={16} color={iconColor} />,
                copy: <Copy size={16} color={iconColor} />,
            }}
            onInfoPress={openCodeModal}
            onCopyPress={(code) => void handleCopy(code)}
        />
    );
}

const CuponCard = memo(CuponCardInner);
CuponCard.displayName = "CuponCard";

export default CuponCard;
