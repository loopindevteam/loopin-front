import React from "react";
import { m } from "framer-motion";
import { Star } from "lucide-react";
import type { TopClienteItem } from "@/types/dashboardMetrics";

const ARS_CURRENCY_COMPACT = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0,
});

const formatARS = (val: number) => ARS_CURRENCY_COMPACT.format(val);

interface Props {
    clientes: TopClienteItem[];
}

export const DashboardTopClientes: React.FC<Props> = ({ clientes }) => {
    const list = clientes || [];
    const maxMonto = list.length > 0 ? Math.max(...list.map(c => c.monto_total)) : 1;

    return (
        <div className="flex h-full flex-col rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-6 shadow-[var(--lp-shadow-sm)] transition-shadow hover:shadow-[var(--lp-shadow-md)] md:p-8">
            <h3 className="text-lg font-medium text-[var(--violet)] mb-6 flex items-center gap-2">
                <Star className="text-[var(--violet)]" fill="currentColor" size={20} />
                Top clientes
            </h3>

            {list.length === 0 ? (
                <div className="flex min-h-[150px] flex-1 flex-col items-center justify-center text-[var(--lp-color-text-secondary)]">
                    <span className="text-sm font-medium">Sin clientes en este período</span>
                </div>
            ) : (
                <div className="flex flex-col gap-5">
                    {list.map((cliente, idx) => {
                        const wPct = (cliente.monto_total / maxMonto) * 100;
                        const label = cliente.cli_nom && cliente.cli_ape 
                            ? `${cliente.cli_nom} ${cliente.cli_ape}`
                            : `Cliente DNI ${cliente.usu_cli_dni}`;

                        return (
                            <div key={cliente.usu_cli_dni} className="flex flex-col gap-1.5 group">
                                <div className="flex justify-between items-baseline text-sm">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <span className="font-bold text-[var(--violet)] w-4 flex-shrink-0">{idx + 1}.</span>
                                        <span className="font-bold text-gray-900 truncate group-hover:text-[var(--violet-200)] transition-colors">{label}</span>
                                    </div>
                                    <span className="font-bold text-[var(--violet)] whitespace-nowrap ml-3">
                                        {formatARS(cliente.monto_total)}
                                    </span>
                                </div>
                                <div className="h-2 w-full bg-[var(--violet-0)] rounded-full overflow-hidden">
                                    <m.div 
                                        initial={{ width: 0 }}
                                        animate={{ width: `${wPct}%` }}
                                        transition={{ duration: 0.8, delay: 0.3 + (idx * 0.1), ease: "easeOut" }}
                                        className="h-full bg-[var(--violet)] rounded-full group-hover:bg-[var(--violet-200)] transition-colors"
                                    />
                                </div>
                                <div className="text-[11px] text-gray-800 text-right font-bold">
                                    {cliente.cantidad_compras} compras
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};
