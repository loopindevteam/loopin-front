"use client";

import React from "react";
import { formatFullDate } from "@/utils/formatters";
import EncargadoPageHeader from "@/components/layouts/encargado/EncargadoPageHeader";
import QueryErrorState from "@/components/ui/QueryErrorState";

import { useDashboardMetrics } from "@/hooks/useDashboardMetrics";
import { DashboardDateRange } from "@/components/features/dashboard/DashboardDateRange";
import { DashboardHeroMetrics } from "@/components/features/dashboard/DashboardHeroMetrics";
import { DashboardSecondaryMetrics } from "@/components/features/dashboard/DashboardSecondaryMetrics";
import { DashboardTopClientes } from "@/components/features/dashboard/DashboardTopClientes";
import { DashboardDistribucionVisitas } from "@/components/features/dashboard/DashboardDistribucionVisitas";
import {
    DashboardDateRangeSkeleton,
    DashboardHeroSkeleton,
    DashboardTrioSkeleton,
    DashboardSplitSkeleton,
} from "@/components/features/dashboard/skeletons";

import type { DashboardInitialBundle } from "@/lib/server/queries/dashboard";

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
        refetchHistorical,
    } = useDashboardMetrics(undefined, initialBundle);

    return (
        <div className="flex min-w-0 w-full flex-1 flex-col gap-3 overflow-y-auto py-4 md:gap-4 md:py-6">
            <div className="flex shrink-0 flex-col gap-3 md:flex-row md:items-end md:justify-between">
                <EncargadoPageHeader
                    className="mb-0"
                    title="Dashboard"
                    subtitle={`Resumen general · ${formatFullDate(new Date())}`}
                    suppressHydrationWarning
                />

                <div className="mt-1 flex w-full items-center gap-3 md:mt-0 md:w-auto">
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

            {/* Las fechas inválidas se avisan junto al selector: reintentar no las corrige. */}
            {((errorDates && errorDates.code !== "INVALID_DATES") || errorHistorical) && (
                <QueryErrorState
                    className="shrink-0"
                    title="No pudimos cargar algunas métricas"
                    error={
                        (errorDates && errorDates.code !== "INVALID_DATES" ? errorDates : errorHistorical)
                            ?.message
                    }
                    onRetry={() => {
                        if (errorDates && errorDates.code !== "INVALID_DATES") refetchDates();
                        if (errorHistorical) refetchHistorical();
                    }}
                />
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
                ) : historical && dateMetrics ? (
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
                    <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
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
