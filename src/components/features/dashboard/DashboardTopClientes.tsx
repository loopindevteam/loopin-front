import React from "react";
import { m } from "framer-motion";
import { Star } from "lucide-react";
import type { TopClienteItem } from "@/types/dashboardMetrics";
import { formatDashboardMoney } from "@/lib/business/dashboard/formatDashboardMoney";

interface Props {
    clientes: TopClienteItem[];
}

export const DashboardTopClientes: React.FC<Props> = ({ clientes }) => {
    const list = clientes || [];
    const maxMonto = list.length > 0 ? Math.max(...list.map((c) => c.monto_total)) : 1;

    return (
        <div className="flex h-full flex-col rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-6 shadow-[var(--lp-shadow-sm)] transition-shadow hover:shadow-[var(--lp-shadow-md)] md:p-8">
            <h3 className="mb-6 flex items-center gap-2 text-lg font-medium text-[var(--lp-color-text)]">
                <Star
                    className="text-[var(--lp-color-action-primary)]"
                    fill="currentColor"
                    size={20}
                    aria-hidden
                />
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
                        const label =
                            cliente.cli_nom && cliente.cli_ape
                                ? `${cliente.cli_nom} ${cliente.cli_ape}`
                                : `Cliente DNI ${cliente.usu_cli_dni}`;

                        return (
                            <div
                                key={cliente.usu_cli_dni}
                                className="group flex flex-col gap-1.5"
                            >
                                <div className="flex items-baseline justify-between text-sm">
                                    <div className="flex items-center gap-2 overflow-hidden">
                                        <span className="w-4 shrink-0 font-semibold text-[var(--lp-color-action-primary)]">
                                            {idx + 1}.
                                        </span>
                                        <span className="truncate font-semibold text-[var(--lp-color-text)] transition-colors group-hover:text-[var(--lp-color-action-primary)]">
                                            {label}
                                        </span>
                                    </div>
                                    <span className="ml-3 whitespace-nowrap font-semibold text-[var(--lp-color-action-primary)]">
                                        {formatDashboardMoney(cliente.monto_total)}
                                    </span>
                                </div>
                                <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--lp-color-surface-subtle)]">
                                    <m.div
                                        initial={{ width: 0 }}
                                        animate={{ width: `${wPct}%` }}
                                        transition={{
                                            duration: 0.8,
                                            delay: 0.3 + idx * 0.1,
                                            ease: "easeOut",
                                        }}
                                        className="h-full rounded-full bg-[var(--lp-color-action-primary)] transition-colors group-hover:bg-[var(--lp-color-action-primary-hover)]"
                                    />
                                </div>
                                <div className="text-right text-[11px] font-medium text-[var(--lp-color-text-secondary)]">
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
