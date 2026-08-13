"use client";

import { useCallback, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { useQuery } from "@tanstack/react-query";
import { auth } from "@/auth/firebase";
import { DashboardService } from "@/services/dashboard.service";
import {
    STALE_DASHBOARD_DATES,
    STALE_STATIC,
} from "@/lib/react-query/queryConfig";
import type {
    DashboardDateRange,
    DashboardMetricsDateBundle,
    DashboardMetricsHistoricalBundle,
} from "@/types/dashboardMetrics";

export type DashboardMetricsErrorCode =
    | "BAD_REQUEST"
    | "UNAUTHORIZED"
    | "FORBIDDEN"
    | "SERVER"
    | "NETWORK"
    | "UNKNOWN";

export type DashboardMetricsError = {
    code: DashboardMetricsErrorCode;
    message: string;
    status?: number;
};

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidYmd(s: string): boolean {
    if (!DATE_REGEX.test(s)) return false;
    const d = new Date(`${s}T12:00:00`);
    return !Number.isNaN(d.getTime());
}

function parseError(err: unknown): DashboardMetricsError {
    const e = err as {
        status?: number;
        message?: string;
        detail?: string;
        data?: { detail?: string };
    };
    const status = e?.status;
    const serverDetail =
        typeof e?.data?.detail === "string" ? e.data.detail : undefined;
    const message =
        (typeof e?.detail === "string" && e.detail) ||
        serverDetail ||
        (typeof e?.message === "string" && e.message) ||
        "Error desconocido";

    if (status === 400) return { code: "BAD_REQUEST", message, status };
    if (status === 401) return { code: "UNAUTHORIZED", message, status };
    if (status === 403) return { code: "FORBIDDEN", message, status };
    if (status === 500) return { code: "SERVER", message, status };
    if (err instanceof TypeError || (typeof message === "string" && /network|fetch/i.test(message))) {
        return { code: "NETWORK", message };
    }
    return { code: "UNKNOWN", message, status };
}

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

function validateDashboardDateRange(range: DashboardDateRange): DashboardMetricsError | null {
    if (!isValidYmd(range.fecha_desde) || !isValidYmd(range.fecha_hasta)) {
        return {
            code: "BAD_REQUEST",
            message: "Formato de fecha invalido. Use YYYY-MM-DD",
        };
    }
    if (range.fecha_desde > range.fecha_hasta) {
        return {
            code: "BAD_REQUEST",
            message: "fecha_desde debe ser anterior a fecha_hasta",
        };
    }
    return null;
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
        (dateMetricsError ? parseError(dateMetricsError) : null);
    const errorHistorical = historicalError
        ? parseError(historicalError)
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
