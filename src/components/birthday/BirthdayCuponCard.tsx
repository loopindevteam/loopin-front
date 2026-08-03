import { memo } from "react";
import { CuponCumpleanos } from "@/types/codigos";
import { m } from "framer-motion";
import { Gift, Calendar, Sparkles, Star } from "lucide-react";

interface BirthdayCuponCardProps {
    cupon: CuponCumpleanos;
    index: number;
}

function BirthdayCuponCardInner({ cupon, index }: BirthdayCuponCardProps) {
    return (
        <m.div
            className="w-full max-w-full min-w-0 bg-gradient-to-br from-violet-500 via-rose to-violet-600 text-white rounded-[var(--lp-radius-lg)] p-4 sm:p-5 shadow-xl border border-white/20"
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
            style={{
                background:
                    "linear-gradient(135deg, var(--violet) 0%, var(--rose) 50%, var(--violet-200) 100%)",
                boxShadow:
                    "0 20px 40px rgba(123,97,255,0.3), 0 0 20px rgba(255,107,129,0.2)",
            }}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                    <Gift size={20} className="text-white/80" />
                    <h3 className="text-xs sm:text-sm font-bold text-white/90">REGALO DE CUMPLEAÑOS</h3>
                </div>
                <m.div
                    animate={{
                        rotate: [0, 15, -15, 0],
                        scale: [1, 1.1, 1],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                >
                    <Sparkles className="text-yellow-300" size={22} />
                </m.div>
            </div>

            <div className="mb-4">
                <h4 className="text-xl font-bold leading-tight mb-2">{cupon.pro_nom}</h4>
                <p className="text-white/80 text-sm flex items-start gap-1">
                    <Star size={14} className="shrink-0 mt-0.5" />
                    <span className="min-w-0 break-words">Válido en {cupon.suc_nom}</span>
                </p>
            </div>

            <div className="bg-white/15 backdrop-blur-sm rounded-xl p-3 mb-4 border border-white/20">
                <p className="text-xs font-medium text-white/80 mb-2">Código del regalo:</p>
                <m.p
                    className="text-base sm:text-lg font-mono font-bold tracking-wider text-center bg-white/20 rounded-lg py-2 px-3 break-all"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.2 }}
                >
                    {cupon.cod_prom_publico}
                </m.p>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-sm text-white/80">
                <div className="flex items-center gap-1 min-w-0">
                    <Calendar size={14} className="shrink-0" />
                    <span className="break-words">
                        Hasta: {new Date(cupon.cod_prom_fecha_expiracion).toLocaleDateString()}
                    </span>
                </div>
                <div className="bg-white/20 rounded-full px-3 py-1 w-fit shrink-0">
                    Usos: {cupon.cod_prom_uso_max}
                </div>
            </div>
            {cupon.cod_prom_tyc && (
                <div className="mt-4">
                    <p className="text-xs text-white/80 text-center">{cupon.cod_prom_tyc}</p>
                </div>
            )}
        </m.div>
    );
}

const BirthdayCuponCard = memo(BirthdayCuponCardInner);
BirthdayCuponCard.displayName = "BirthdayCuponCard";

export default BirthdayCuponCard;
