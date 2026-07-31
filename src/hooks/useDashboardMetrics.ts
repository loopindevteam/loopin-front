"use client";

import { useCallback, useEffect, useMemo, useState, type Dispatch, type SetStateAction } from "react";
import { auth } from "@/auth/firebase";
import { DashboardService } from "@/services/dashboard.service";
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

        await auth.authStateReady();
        if (auth.currentUser) {
            await auth.currentUser.getIdToken(true);
            return await fn();
        }
        throw err;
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

export function defaultDashboardDateRange(): DashboardDateRange {
    return dashboardDateRangeForLastDays(30);
}

export function validateDashboardDateRange(range: DashboardDateRange): DashboardMetricsError | null {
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
    initialRange: DashboardDateRange = defaultDashboardDateRange()
): UseDashboardMetricsReturn {
    const dashboardService = useMemo(() => new DashboardService(), []);
    const [range, setRange] = useState<DashboardDateRange>(initialRange);

    const [dateMetrics, setDateMetrics] = useState<DashboardMetricsDateBundle | null>(null);
    const [historical, setHistorical] = useState<DashboardMetricsHistoricalBundle | null>(null);

    const [loadingDates, setLoadingDates] = useState(false);
    const [loadingHistorical, setLoadingHistorical] = useState(false);

    const [errorDates, setErrorDates] = useState<DashboardMetricsError | null>(null);
    const [errorHistorical, setErrorHistorical] = useState<DashboardMetricsError | null>(null);

    const loadHistorical = useCallback(async () => {
        setLoadingHistorical(true);
        setErrorHistorical(null);
        try {
            const [retencion, frecuencia] = await withTokenRetry(() =>
                Promise.all([
                    dashboardService.getTasaRetencion(),
                    dashboardService.getFrecuenciaCompra(),
                ])
            );
            setHistorical({ retencion, frecuencia });
        } catch (err) {
            setHistorical(null);
            setErrorHistorical(parseError(err));
        } finally {
            setLoadingHistorical(false);
        }
    }, [dashboardService]);

    const loadDateMetrics = useCallback(
        async (next: DashboardDateRange) => {
            const validationError = validateDashboardDateRange(next);
            if (validationError) {
                setErrorDates(validationError);
                setDateMetrics(null);
                return;
            }

            setLoadingDates(true);
            setErrorDates(null);
            try {
                const [monto, montoRecurrentes, tasaCanje, topClientes, distribucion] =
                    await withTokenRetry(() =>
                        Promise.all([
                            dashboardService.getMontoGenerado(next),
                            dashboardService.getMontoRecurrentes(next),
                            dashboardService.getTasaCanje(next),
                            dashboardService.getTopClientes(next),
                            dashboardService.getDistribucionVisitas(next),
                        ])
                    );
                setDateMetrics({
                    monto,
                    montoRecurrentes,
                    tasaCanje,
                    topClientes,
                    distribucion,
                });
            } catch (err) {
                setDateMetrics(null);
                setErrorDates(parseError(err));
            } finally {
                setLoadingDates(false);
            }
        },
        [dashboardService]
    );

    useEffect(() => {
        void loadHistorical();
    }, [loadHistorical]);

    useEffect(() => {
        void loadDateMetrics(range);
    }, [range, loadDateMetrics]);

    const recurrentesPct = useMemo(() => {
        const total = dateMetrics?.monto.monto_generado ?? 0;
        const rec = dateMetrics?.montoRecurrentes.monto_recurrentes ?? 0;
        if (total <= 0) return 0;
        return (rec / total) * 100;
    }, [dateMetrics]);

    const refetchDates = useCallback(async () => {
        await loadDateMetrics(range);
    }, [loadDateMetrics, range]);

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
        refetchHistorical: loadHistorical,
        dashboardService,
    };
}
