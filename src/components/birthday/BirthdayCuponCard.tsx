"use client";

import { memo } from "react";
import { m } from "framer-motion";
import { FlipCouponTicket } from "@/components/ui/FlipCouponTicket";
import type { CuponCumpleanos } from "@/types/codigos";

interface BirthdayCuponCardProps {
    cupon: CuponCumpleanos;
    index: number;
}

function BirthdayCuponCardInner({ cupon, index }: BirthdayCuponCardProps) {
    const expiresLabel = new Date(cupon.cod_prom_fecha_expiracion).toLocaleDateString("es-AR");
    const terms = cupon.cod_prom_tyc || cupon.pro_tyc || null;

    return (
        <m.div
            className="w-[17rem] max-w-full"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
                duration: 0.35,
                delay: index * 0.08,
            }}
        >
            <FlipCouponTicket
                variant="birthday"
                title={cupon.pro_nom}
                code={cupon.cod_prom_publico}
                branchName={cupon.suc_nom}
                expiresLabel={expiresLabel}
                usesLabel={String(cupon.cod_prom_uso_max)}
                terms={terms}
            />
        </m.div>
    );
}

const BirthdayCuponCard = memo(BirthdayCuponCardInner);
BirthdayCuponCard.displayName = "BirthdayCuponCard";

export default BirthdayCuponCard;
