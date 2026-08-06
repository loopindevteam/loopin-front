import React from "react";
import { m } from "framer-motion";
import { PieChart } from "lucide-react";
import type { DistribucionVisitaItem } from "@/types/dashboardMetrics";

interface Props {
    distribucion: DistribucionVisitaItem[];
}

const COLORS = [
    "var(--lp-color-action-primary)",
    "var(--lp-color-danger)",
    "var(--lp-color-info)",
    "var(--lp-color-success)",
];

const VISIT_RANGE_ORDER = ["1 vez", "2-5 veces", "6-10 veces", "mas de 10 veces"] as const;
const VISIT_RANGE_INDEX = new Map<string, number>(
    VISIT_RANGE_ORDER.map((label, index) => [label, index])
);

export const DashboardDistribucionVisitas: React.FC<Props> = ({ distribucion }) => {
    const list = distribucion || [];
    
    const sorted = list.toSorted(
        (a, b) => (VISIT_RANGE_INDEX.get(a.rango_visitas) ?? 0) - (VISIT_RANGE_INDEX.get(b.rango_visitas) ?? 0)
    );

    const total = sorted.reduce((acc, curr) => acc + curr.cantidad_clientes, 0);

    return (
        <div className="flex h-full flex-col rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-6 shadow-[var(--lp-shadow-sm)] transition-shadow hover:shadow-[var(--lp-shadow-md)] md:p-8">
            <h3 className="mb-6 flex items-center gap-2 text-lg font-medium text-[var(--lp-color-text)]">
                <PieChart size={20} className="text-[var(--lp-color-action-primary)]" />
                Distribución de visitas
            </h3>

            {total === 0 ? (
                <div className="flex min-h-[150px] flex-1 flex-col items-center justify-center text-[var(--lp-color-text-secondary)]">
                    <span className="text-sm font-medium">Sin visitas reportadas</span>
                </div>
            ) : (
                <div className="flex flex-col w-full flex-1 justify-center gap-8">
                    {/* Barras Horizontales Apiladas (100% stack) */}
                    <div className="group flex h-10 w-full overflow-hidden rounded-[var(--lp-radius-md)] bg-[var(--lp-color-surface-subtle)] shadow-inner">
                        {sorted.map((item, idx) => {
                            if (item.cantidad_clientes === 0) return null;
                            const pct = (item.cantidad_clientes / total) * 100;
                            return (
                                <m.div
                                    key={item.rango_visitas}
                                    initial={{ width: 0 }}
                                    animate={{ width: `${pct}%` }}
                                    transition={{ duration: 0.6, delay: 0.4 + (idx * 0.1), ease: "easeOut" }}
                                    style={{ backgroundColor: COLORS[idx] }}
                                    className="h-full border-r-2 border-white last:border-0 relative flex items-center justify-center overflow-hidden transition-all hover:brightness-110 cursor-default"
                                    title={`${item.rango_visitas}: ${item.cantidad_clientes} c. (${pct.toFixed(1)}%)`}
                                >
                                    {pct > 15 && (
                                        <span className="text-white text-xs font-bold leading-none select-none px-1 mix-blend-overlay">
                                            {pct.toFixed(0)}%
                                        </span>
                                    )}
                                </m.div>
                            );
                        })}
                    </div>

                    {/* Leyenda */}
                    <div className="grid grid-cols-2 gap-y-4 gap-x-3 w-full">
                        {sorted.map((item, idx) => (
                            <div key={item.rango_visitas} className="flex items-start gap-2.5">
                                <div 
                                    className="w-3.5 h-3.5 rounded-full flex-shrink-0 mt-0.5" 
                                    style={{ backgroundColor: COLORS[idx] }} 
                                />
                                <div className="flex flex-col">
                                    <span className="mb-0.5 text-xs font-semibold capitalize leading-tight text-[var(--lp-color-text)]">
                                        {item.rango_visitas}
                                    </span>
                                    <span className="text-sm font-semibold leading-none text-[var(--lp-color-text)]">
                                        {item.cantidad_clientes}{" "}
                                        <span className="text-xs font-medium text-[var(--lp-color-action-primary)]">
                                            clts
                                        </span>
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};
