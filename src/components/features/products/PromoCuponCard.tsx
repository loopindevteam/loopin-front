"use client";

import { memo } from "react";
import { Copy, Eye, EyeOff, Tag } from "lucide-react";
import toast from "react-hot-toast";
import { CouponTicketCard } from "@joapozzo/ui-client";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoPromocionalStore } from "@/stores/useCodigoPromocionalState";
import type { CodigoPromocional } from "@/types/codigos";

interface PromoCuponCardProps {
    codigoPromocional: CodigoPromocional;
}

async function handleCopy(code: string) {
    try {
        await navigator.clipboard.writeText(code);
        toast.success("Código copiado");
    } catch {
        toast.error("No se pudo copiar el código");
    }
}

function PromoCuponCardInner({ codigoPromocional }: PromoCuponCardProps) {
    const openModal = useModalStore((state) => state.openModal);
    const setCodigoPromocional = useCodigoPromocionalStore((state) => state.setCodigoPromocional);

    const expiresLabel = new Date(codigoPromocional.cod_prom_fecha_expiracion).toLocaleDateString(
        "es-AR"
    );

    return (
        <CouponTicketCard
            compact
            variant="promo"
            productName={codigoPromocional.cod_prom_nom}
            code={codigoPromocional.cod_prom_publico}
            branchName={codigoPromocional.suc_nom}
            expiresAt={expiresLabel}
            usesLabel={String(codigoPromocional.cod_prom_uso_max)}
            terms={codigoPromocional.cod_prom_tyc}
            background="#C62F50"
            badgeLabel="OFERTA"
            icons={{
                badge: <Tag size={12} color="#FFFFFF" />,
                eyeOpen: <Eye size={16} color="#FFFFFF" />,
                eyeClosed: <EyeOff size={16} color="#FFFFFF" />,
                copy: <Copy size={16} color="#FFFFFF" />,
            }}
            onPress={() => {
                setCodigoPromocional(codigoPromocional);
                openModal("codigoPromocional");
            }}
            onCopyPress={(code) => void handleCopy(code)}
        />
    );
}

const PromoCuponCard = memo(PromoCuponCardInner);
PromoCuponCard.displayName = "PromoCuponCard";

export default PromoCuponCard;
