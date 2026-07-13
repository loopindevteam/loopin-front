"use client";

import React from 'react';
import { RefreshCcw } from 'lucide-react';
import { formatFullDate } from '@/utils/formatters';

import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import { DashboardDateRange } from '@/components/features/dashboard/DashboardDateRange';
import { DashboardHeroMetrics } from '@/components/features/dashboard/DashboardHeroMetrics';
import { DashboardSecondaryMetrics } from '@/components/features/dashboard/DashboardSecondaryMetrics';
import { DashboardTopClientes } from '@/components/features/dashboard/DashboardTopClientes';
import { DashboardDistribucionVisitas } from '@/components/features/dashboard/DashboardDistribucionVisitas';
import {
    DashboardDateRangeSkeleton,
    DashboardHeroSkeleton,
    DashboardTrioSkeleton,
    DashboardSplitSkeleton
} from '@/components/features/dashboard/skeletons';

import type { DashboardInitialBundle } from '@/lib/server/queries/dashboard';

const Dashboard: React.FC<{ initialBundle?: DashboardInitialBundle }> = ({
    initialBundle,
}) => {
    const {
        range,
        setRange,
        dateMetrics,
        historical,
        recurrentesPct,
        loadingDates,
        loadingHistorical,
        errorDates,
        errorHistorical,
        refetchDates,
        refetchHistorical
    } = useDashboardMetrics(undefined, initialBundle);

    return (
        <div className="flex flex-col gap-3 md:gap-4 w-full min-w-0 flex-1 overflow-y-auto px-4 md:px-6 py-4 md:py-6">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3 flex-shrink-0">
                <div>
                    <h1 className="text-3xl lg:text-3xl font-bold text-[var(--violet)] tracking-tight">
                        Dashboard
                    </h1>
                    <p className="text-sm font-medium text-[var(--gray-600)] mt-1" suppressHydrationWarning>
                        {`Resumen general - ${formatFullDate(new Date())}`}
                    </p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto mt-2 md:mt-0">
                    {loadingDates ? (
                        <DashboardDateRangeSkeleton />
                    ) : (
                        <DashboardDateRange
                            range={range}
                            setRange={setRange}
                            errorDates={errorDates}
                        />
                    )}
                </div>
            </div>

            {(errorDates || errorHistorical) && (
                <div className="bg-[var(--error-50)] border border-[var(--error-100)] rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 flex-shrink-0">
                    <p className="text-sm text-[var(--error)] font-medium">
                        Hubo un problema al cargar algunos datos recientes o históricos.
                    </p>
                    <button type="button"
                        onClick={() => {
                            if (errorDates) refetchDates();
                            if (errorHistorical) refetchHistorical();
                        }}
                        className="bg-[var(--error)] hover:bg-[var(--error-400)] text-white px-5 py-2 rounded-xl text-sm font-bold transition-colors flex items-center gap-2 flex-shrink-0"
                    >
                        <RefreshCcw size={16} /> Reintentar
                    </button>
                </div>
            )}

            <div className="min-w-0">
                {loadingDates ? (
                    <DashboardHeroSkeleton />
                ) : dateMetrics ? (
                    <DashboardHeroMetrics
                        montoGenerado={dateMetrics.monto.monto_generado}
                        montoRecurrentes={dateMetrics.montoRecurrentes.monto_recurrentes}
                        recurrentesPct={recurrentesPct}
                    />
                ) : null}
            </div>

            <div className="min-w-0">
                {loadingHistorical || loadingDates ? (
                    <DashboardTrioSkeleton />
                ) : (historical && dateMetrics) ? (
                    <DashboardSecondaryMetrics
                        retencionPct={historical.retencion.tasa_retencion}
                        clientesRetenidos={historical.retencion.clientes_recurrentes}
                        totalClientes={historical.retencion.total_clientes}
                        tasaCanje={dateMetrics.tasaCanje.tasa_canje}
                        puntosEmitidos={dateMetrics.tasaCanje.puntos_emitidos}
                        puntosCanjeados={dateMetrics.tasaCanje.puntos_canjeados}
                        frecuenciaDias={historical.frecuencia.frecuencia_compra_dias}
                    />
                ) : null}
             </div>

            <div className="min-w-0">
                {loadingDates ? (
                    <DashboardSplitSkeleton />
                ) : dateMetrics ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 min-w-0">
                        <DashboardTopClientes
                            clientes={dateMetrics.topClientes.top_clientes}
                        />
                        <DashboardDistribucionVisitas
                            distribucion={dateMetrics.distribucion.distribucion_visitas}
                        />
                    </div>
                ) : null}
            </div>
        </div>
    );
};

export default Dashboard;
