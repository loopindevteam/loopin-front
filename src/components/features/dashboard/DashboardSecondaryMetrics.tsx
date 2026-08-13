import React from "react";
import { m } from "framer-motion";
import { Activity, Gift, Clock, AlertCircle } from "lucide-react";

const ARS_NUMBER_FORMAT = new Intl.NumberFormat("es-AR");

const RETENTION_RING_PATH =
    "M18 2.08 a 15.92 15.92 0 0 1 0 31.83 a 15.92 15.92 0 0 1 0 -31.83";

function formatMetricNumber(n: number): string {
    return ARS_NUMBER_FORMAT.format(Math.round(n));
}

interface Props {
    retencionPct: number;
    clientesRetenidos: number;
    totalClientes: number;
    tasaCanje: number;
    puntosEmitidos: number;
    puntosCanjeados: number;
    frecuenciaDias: number | null;
}

const METRICS_CONTAINER_VARIANTS = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1, delayChildren: 0.2 }
    }
};
const METRICS_ITEM_VARIANTS = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 280, damping: 24 } }
};

export const DashboardSecondaryMetrics: React.FC<Props> = ({
    retencionPct,
    clientesRetenidos,
    totalClientes,
    tasaCanje,
    puntosEmitidos,
    puntosCanjeados,
    frecuenciaDias
}) => {
    return (
        <m.div 
            variants={METRICS_CONTAINER_VARIANTS} 
            initial="hidden" 
            animate="show" 
            className="grid grid-cols-1 md:grid-cols-3 gap-3 md:gap-4"
        >
            {/* A: Retención */}
            <m.div variants={METRICS_ITEM_VARIANTS} className="relative flex items-center gap-5 overflow-hidden rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-6 shadow-[var(--lp-shadow-sm)] transition-shadow hover:shadow-[var(--lp-shadow-md)]">
                {/* Gauge ligero */}
                <div className="relative w-16 h-16 flex-shrink-0 flex items-center justify-center">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                        <path
                            className="text-[var(--lp-color-surface-subtle)]"
                            strokeWidth="3.5"
                            stroke="currentColor"
                            fill="none"
                            d={RETENTION_RING_PATH}
                        />
                        <path
                            className="text-[var(--lp-color-action-primary)] transition-all duration-1000 ease-out"
                            strokeWidth="3.5"
                            strokeDasharray={`${retencionPct || 0}, 100`}
                            stroke="currentColor"
                            fill="none"
                            strokeLinecap="round"
                            d={RETENTION_RING_PATH}
                        />
                    </svg>
                    <span className="absolute text-sm font-semibold text-[var(--lp-color-action-primary)]">
                        {Math.round(retencionPct || 0)}%
                    </span>
                </div>
                <div>
                    <h3 className="mb-1 flex items-center gap-1.5 text-sm font-medium text-[var(--lp-color-text)]">
                        <Activity size={16} className="text-[var(--lp-color-action-primary)]" /> Retención
                    </h3>
                    <p className="text-xs font-medium leading-snug text-[var(--lp-color-text-secondary)]">
                        <span className="font-bold text-[var(--lp-color-text)]">{formatMetricNumber(clientesRetenidos || 0)}</span> de <span className="font-bold text-[var(--lp-color-text)]">{formatMetricNumber(totalClientes || 0)}</span> clientes<br/>volvieron
                    </p>
                </div>
            </m.div>

            {/* B: Tasa Canje */}
            <m.div variants={METRICS_ITEM_VARIANTS} className="relative flex flex-col justify-center rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-6 shadow-[var(--lp-shadow-sm)] transition-shadow hover:shadow-[var(--lp-shadow-md)]">
                <div className="flex justify-between items-end mb-2.5">
                    <h3 className="flex items-center gap-1.5 text-sm font-medium text-[var(--lp-color-text)]">
                        <Gift size={16} className="text-[var(--lp-color-info)]" />
                        Tasa de canje
                    </h3>
                    <span className="text-xl font-semibold leading-none text-[var(--lp-color-info)]">
                        {tasaCanje?.toFixed(1) || "0.0"}%
                    </span>
                </div>
                <div className="mb-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--lp-color-info)]/10">
                    <div
                        className="h-full rounded-full bg-[var(--lp-color-info)] transition-all duration-1000 ease-out"
                        style={{ width: `${Math.min(tasaCanje || 0, 100)}%` }}
                    />
                </div>
                <p
                    className="flex justify-between text-[11px] font-bold text-[var(--lp-color-text-secondary)]"
                    title="Puntos debitados al emitir cupones en el período (historial de tarjeta), no el costo vigente del producto"
                >
                    <span>{formatMetricNumber(puntosCanjeados || 0)} debitados</span>
                    <span>{formatMetricNumber(puntosEmitidos || 0)} emit.</span>
                </p>
            </m.div>

            {/* C: Frecuencia */}
            <m.div variants={METRICS_ITEM_VARIANTS} className="relative flex items-center justify-between rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-6 shadow-[var(--lp-shadow-sm)] transition-shadow hover:shadow-[var(--lp-shadow-md)]">
                <div>
                    <h3 className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[var(--lp-color-text)]">
                        <Clock size={16} className="text-[var(--lp-color-danger)]" /> Frecuencia de
                        compra
                    </h3>
                    {frecuenciaDias !== null ? (
                        <div className="flex items-baseline gap-1.5">
                            <span className="text-3xl font-semibold leading-none tracking-tight text-[var(--lp-color-text)]">
                                {frecuenciaDias.toFixed(1)}
                            </span>
                            <span className="text-sm font-medium text-[var(--lp-color-text-secondary)]">
                                días prom.
                            </span>
                        </div>
                    ) : (
                        <div className="mt-2 flex w-fit items-center gap-1.5 rounded-lg bg-[var(--lp-color-surface-subtle)] px-2.5 py-1.5 text-xs font-medium text-[var(--lp-color-text-secondary)]">
                            <AlertCircle size={14} /> Sin datos suficientes
                        </div>
                    )}
                </div>
                {frecuenciaDias !== null && (
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--lp-color-danger-surface)] text-[var(--lp-color-danger)]">
                        <Activity size={22} />
                    </div>
                )}
            </m.div>
        </m.div>
    );
};
