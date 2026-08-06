"use client";

import { memo } from "react";
import { FlipCouponTicket } from "@/components/ui/FlipCouponTicket";
import { useModalStore } from "@/stores/useModalStore";
import { useCodigoPromocionalStore } from "@/stores/useCodigoPromocionalState";
import type { CodigoPromocional } from "@/types/codigos";

interface PromoCuponCardProps {
    codigoPromocional: CodigoPromocional;
}

function PromoCuponCardInner({ codigoPromocional }: PromoCuponCardProps) {
    const openModal = useModalStore((state) => state.openModal);
    const setCodigoPromocional = useCodigoPromocionalStore((state) => state.setCodigoPromocional);

    const expiresLabel = new Date(codigoPromocional.cod_prom_fecha_expiracion).toLocaleDateString(
        "es-AR"
    );
    const terms = codigoPromocional.cod_prom_tyc || codigoPromocional.pro_tyc;

    return (
        <FlipCouponTicket
            variant="promo"
            title={codigoPromocional.pro_nom}
            code={codigoPromocional.cod_prom_publico}
            branchName={codigoPromocional.suc_nom}
            expiresLabel={expiresLabel}
            usesLabel={String(codigoPromocional.cod_prom_uso_max)}
            terms={terms}
            onCodePress={() => {
                setCodigoPromocional(codigoPromocional);
                openModal("codigoPromocional");
            }}
        />
    );
}

const PromoCuponCard = memo(PromoCuponCardInner);
PromoCuponCard.displayName = "PromoCuponCard";

export default PromoCuponCard;
