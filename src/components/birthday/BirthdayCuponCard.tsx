import { memo } from "react";
import { CuponCumpleanos } from "@/types/codigos";
import { m } from "framer-motion";
import { Gift, Calendar, Sparkles, Star } from "lucide-react";
import { CuponTicketCard } from "@/components/ui/CuponTicketCard";

interface BirthdayCuponCardProps {
    cupon: CuponCumpleanos;
    index: number;
}

function BirthdayCuponCardInner({ cupon, index }: BirthdayCuponCardProps) {
    return (
        <m.div
            className="w-full max-w-full min-w-0"
            initial={{ opacity: 0, scale: 0.8, y: 50, rotateY: -90 }}
            animate={{ opacity: 1, scale: 1, y: 0, rotateY: 0 }}
            transition={{
                duration: 0.8,
                delay: index * 0.15,
                type: "spring",
                damping: 15,
            }}
            whileHover={{
                scale: 1.03,
                y: -5,
                rotateY: 5,
                transition: { duration: 0.2 },
            }}
        >
            <CuponTicketCard
                title={cupon.pro_nom}
                badge={
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-white/90">
                        <Gift size={18} aria-hidden />
                        REGALO DE CUMPLEAÑOS
                    </span>
                }
                headerIcon={
                    <m.div
                        animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                    >
                        <Sparkles className="text-yellow-300" size={22} />
                    </m.div>
                }
                meta={
                    <span className="inline-flex items-start gap-1">
                        <Star size={14} className="shrink-0 mt-0.5" aria-hidden />
                        <span className="min-w-0 break-words">Válido en {cupon.suc_nom}</span>
                    </span>
                }
                code={cupon.cod_prom_publico}
                footerLeft={
                    <span className="inline-flex items-center gap-1">
                        <Calendar size={14} className="shrink-0" aria-hidden />
                        Hasta: {new Date(cupon.cod_prom_fecha_expiracion).toLocaleDateString()}
                    </span>
                }
                footerRight={<span>Usos: {cupon.cod_prom_uso_max}</span>}
            >
                {cupon.cod_prom_tyc && (
                    <p className="lp-coupon-card__meta text-center">{cupon.cod_prom_tyc}</p>
                )}
            </CuponTicketCard>
        </m.div>
    );
}

const BirthdayCuponCard = memo(BirthdayCuponCardInner);
BirthdayCuponCard.displayName = "BirthdayCuponCard";

export default BirthdayCuponCard;
