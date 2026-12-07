"use client";

import { useCallback, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { useQuery } from "@tanstack/react-query";
import { auth } from "@/auth/firebase";
import { DashboardService } from "@/services/dashboard.service";
import {
    STALE_DASHBOARD_DATES,
    STALE_STATIC,
} from "@/lib/react-query/queryConfig";
import {
    parseDashboardMetricsError,
    validateDashboardDateRange,
    type DashboardMetricsError,
} from "@/lib/business/dashboard/dashboardMetricsError";
import type {
    DashboardDateRange,
    DashboardMetricsDateBundle,
    DashboardMetricsHistoricalBundle,
} from "@/types/dashboardMetrics";

export type {
    DashboardMetricsError,
    DashboardMetricsErrorCode,
} from "@/lib/business/dashboard/dashboardMetricsError";

async function withTokenRetry<T>(fn: () => Promise<T>): Promise<T> {
    try {
        return await fn();
    } catch (err) {
        const status = (err as { status?: number })?.status;
        if (status !== 401) throw err;

        if (!auth.currentUser) {
            await auth.authStateReady();
        }
        if (!auth.currentUser) throw err;

        await auth.currentUser.getIdToken(true);
        return await fn();
    }
}

function toLocalYmd(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

/** Rango inclusivo de los últimos `days` días (hoy cuenta como día 1). */
export function dashboardDateRangeForLastDays(days: number): DashboardDateRange {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - (days - 1));
    return { fecha_desde: toLocalYmd(start), fecha_hasta: toLocalYmd(today) };
}

function defaultDashboardDateRange(): DashboardDateRange {
    return dashboardDateRangeForLastDays(30);
}

export interface UseDashboardMetricsReturn {
    range: DashboardDateRange;
    setRange: Dispatch<SetStateAction<DashboardDateRange>>;

    dateMetrics: DashboardMetricsDateBundle | null;
    historical: DashboardMetricsHistoricalBundle | null;

    /** monto_recurrentes / monto_generado * 100; 0 si monto_generado es 0 */
    recurrentesPct: number;

    loadingDates: boolean;
    loadingHistorical: boolean;
    loading: boolean;

    errorDates: DashboardMetricsError | null;
    errorHistorical: DashboardMetricsError | null;

    refetchDates: () => Promise<void>;
    refetchHistorical: () => Promise<void>;

    dashboardService: DashboardService;
}

export function useDashboardMetrics(
    initialRange: DashboardDateRange = defaultDashboardDateRange(),
    initialBundle?: {
        range: DashboardDateRange;
        historical: DashboardMetricsHistoricalBundle;
        dateMetrics: DashboardMetricsDateBundle;
    }
): UseDashboardMetricsReturn {
    const dashboardService = useMemo(() => new DashboardService(), []);
    const [range, setRange] = useState<DashboardDateRange>(
        initialBundle?.range ?? initialRange
    );

    const rangeValidation = useMemo(
        () => validateDashboardDateRange(range),
        [range]
    );

    const {
        data: historicalData,
        isFetching: loadingHistorical,
        error: historicalError,
        refetch: refetchHistoricalQuery,
    } = useQuery({
        queryKey: ["dashboard-metrics", "historical"],
        queryFn: async (): Promise<DashboardMetricsHistoricalBundle> => {
            const [retencion, frecuencia] = await withTokenRetry(() =>
                Promise.all([
                    dashboardService.getTasaRetencion(),
                    dashboardService.getFrecuenciaCompra(),
                ])
            );
            return { retencion, frecuencia };
        },
        staleTime: STALE_STATIC,
        initialData: initialBundle?.historical,
    });

    const {
        data: dateMetricsData,
        isFetching: loadingDatesQuery,
        error: dateMetricsError,
        refetch: refetchDatesQuery,
    } = useQuery({
        queryKey: [
            "dashboard-metrics",
            "dates",
            range.fecha_desde,
            range.fecha_hasta,
        ],
        queryFn: async (): Promise<DashboardMetricsDateBundle> => {
            const [monto, montoRecurrentes, tasaCanje, topClientes, distribucion] =
                await withTokenRetry(() =>
                    Promise.all([
                        dashboardService.getMontoGenerado(range),
                        dashboardService.getMontoRecurrentes(range),
                        dashboardService.getTasaCanje(range),
                        dashboardService.getTopClientes(range),
                        dashboardService.getDistribucionVisitas(range),
                    ])
                );
            return {
                monto,
                montoRecurrentes,
                tasaCanje,
                topClientes,
                distribucion,
            };
        },
        enabled: rangeValidation === null,
        staleTime: STALE_DASHBOARD_DATES,
        initialData:
            initialBundle &&
            range.fecha_desde === initialBundle.range.fecha_desde &&
            range.fecha_hasta === initialBundle.range.fecha_hasta
                ? initialBundle.dateMetrics
                : undefined,
    });

    const dateMetrics = rangeValidation ? null : dateMetricsData ?? null;
    const historical = historicalData ?? null;

    const errorDates =
        rangeValidation ??
        (dateMetricsError ? parseDashboardMetricsError(dateMetricsError) : null);
    const errorHistorical = historicalError
        ? parseDashboardMetricsError(historicalError)
        : null;

    const loadingDates = !rangeValidation && loadingDatesQuery;

    const recurrentesPct = useMemo(() => {
        const total = dateMetrics?.monto.monto_generado ?? 0;
        const rec = dateMetrics?.montoRecurrentes.monto_recurrentes ?? 0;
        if (total <= 0) return 0;
        return (rec / total) * 100;
    }, [dateMetrics]);

    const refetchDates = useCallback(async () => {
        await refetchDatesQuery();
    }, [refetchDatesQuery]);

    const refetchHistorical = useCallback(async () => {
        await refetchHistoricalQuery();
    }, [refetchHistoricalQuery]);

    return {
        range,
        setRange,
        dateMetrics,
        historical,
        recurrentesPct,
        loadingDates,
        loadingHistorical,
        loading: loadingDates || loadingHistorical,
        errorDates,
        errorHistorical,
        refetchDates,
        refetchHistorical,
        dashboardService,
    };
}
