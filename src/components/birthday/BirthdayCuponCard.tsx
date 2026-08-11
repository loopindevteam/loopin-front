"use client";

import { memo } from "react";
import { m } from "framer-motion";
import { Copy, Eye, EyeOff, Gift } from "lucide-react";
import toast from "react-hot-toast";
import { CouponTicketCard } from "@joapozzo/ui-client";
import type { CuponCumpleanos } from "@/types/codigos";

interface BirthdayCuponCardProps {
    cupon: CuponCumpleanos;
    index: number;
}

async function handleCopy(code: string) {
    try {
        await navigator.clipboard.writeText(code);
        toast.success("Código copiado");
    } catch {
        toast.error("No se pudo copiar el código");
    }
}

function BirthdayCuponCardInner({ cupon, index }: BirthdayCuponCardProps) {
    const expiresLabel = new Date(cupon.cod_prom_fecha_expiracion).toLocaleDateString("es-AR");
    const terms = cupon.cod_prom_tyc || null;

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
            <CouponTicketCard
                variant="birthday"
                productName={cupon.cod_prom_nom}
                code={cupon.cod_prom_publico}
                branchName={cupon.suc_nom}
                expiresAt={expiresLabel}
                usesLabel={String(cupon.cod_prom_uso_max)}
                terms={terms}
                badgeLabel="REGALO DE CUMPLEAÑOS"
                icons={{
                    badge: <Gift size={14} color="#FFFFFF" />,
                    eyeOpen: <Eye size={16} color="#FFFFFF" />,
                    eyeClosed: <EyeOff size={16} color="#FFFFFF" />,
                    copy: <Copy size={16} color="#FFFFFF" />,
                }}
                onCopyPress={(code) => void handleCopy(code)}
            />
        </m.div>
    );
}

const BirthdayCuponCard = memo(BirthdayCuponCardInner);
BirthdayCuponCard.displayName = "BirthdayCuponCard";

export default BirthdayCuponCard;
