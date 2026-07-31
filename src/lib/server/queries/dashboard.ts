import type {
    DashboardDateRange,
    DashboardMetricsDateBundle,
    DashboardMetricsHistoricalBundle,
} from '@/types/dashboardMetrics';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_DASHBOARD,
    REVALIDATE_STATIC,
} from '@/lib/server/cache/tags';

const BASE = '/dashboard';

function withDateQuery(path: string, range: DashboardDateRange): string {
    const q = new URLSearchParams({
        fecha_desde: range.fecha_desde,
        fecha_hasta: range.fecha_hasta,
    });
    return `${path}?${q.toString()}`;
}

function toLocalYmd(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}

/** Rango inclusivo de los últimos `days` días (hoy cuenta como día 1). */
function dashboardDateRangeForLastDays(days: number): DashboardDateRange {
    const today = new Date();
    const start = new Date(today);
    start.setDate(today.getDate() - (days - 1));
    return { fecha_desde: toLocalYmd(start), fecha_hasta: toLocalYmd(today) };
}

function defaultDashboardDateRange(): DashboardDateRange {
    return dashboardDateRangeForLastDays(30);
}

async function getDashboardHistorical(
    token: string
): Promise<DashboardMetricsHistoricalBundle> {
    const [retencion, frecuencia] = await Promise.all([
        serverFetch(`${BASE}/tasa_retencion`, {
            token,
            tags: [CACHE_TAGS.dashboard],
            revalidate: REVALIDATE_STATIC,
        }),
        serverFetch(`${BASE}/frecuencia_compra`, {
            token,
            tags: [CACHE_TAGS.dashboard],
            revalidate: REVALIDATE_STATIC,
        }),
    ]);

    return {
        retencion: retencion as DashboardMetricsHistoricalBundle['retencion'],
        frecuencia: frecuencia as DashboardMetricsHistoricalBundle['frecuencia'],
    };
}

async function getDashboardDateMetrics(
    token: string,
    range: DashboardDateRange
): Promise<DashboardMetricsDateBundle> {
    const dateTag = CACHE_TAGS.dashboardDates(range.fecha_desde, range.fecha_hasta);

    const [monto, montoRecurrentes, tasaCanje, topClientes, distribucion] =
        await Promise.all([
            serverFetch(withDateQuery(`${BASE}/monto_generado`, range), {
                token,
                tags: [CACHE_TAGS.dashboard, dateTag],
                revalidate: REVALIDATE_DASHBOARD,
            }),
            serverFetch(withDateQuery(`${BASE}/monto_recurrentes`, range), {
                token,
                tags: [CACHE_TAGS.dashboard, dateTag],
                revalidate: REVALIDATE_DASHBOARD,
            }),
            serverFetch(withDateQuery(`${BASE}/tasa_canje`, range), {
                token,
                tags: [CACHE_TAGS.dashboard, dateTag],
                revalidate: REVALIDATE_DASHBOARD,
            }),
            serverFetch(withDateQuery(`${BASE}/top_clientes`, range), {
                token,
                tags: [CACHE_TAGS.dashboard, dateTag],
                revalidate: REVALIDATE_DASHBOARD,
            }),
            serverFetch(withDateQuery(`${BASE}/distribucion_visitas`, range), {
                token,
                tags: [CACHE_TAGS.dashboard, dateTag],
                revalidate: REVALIDATE_DASHBOARD,
            }),
        ]);

    return {
        monto: monto as DashboardMetricsDateBundle['monto'],
        montoRecurrentes: montoRecurrentes as DashboardMetricsDateBundle['montoRecurrentes'],
        tasaCanje: tasaCanje as DashboardMetricsDateBundle['tasaCanje'],
        topClientes: topClientes as DashboardMetricsDateBundle['topClientes'],
        distribucion: distribucion as DashboardMetricsDateBundle['distribucion'],
    };
}

export async function getDashboardInitialBundle(token: string) {
    const range = defaultDashboardDateRange();
    const [historical, dateMetrics] = await Promise.all([
        getDashboardHistorical(token),
        getDashboardDateMetrics(token, range),
    ]);
    return { range, historical, dateMetrics };
}

export type DashboardInitialBundle = Awaited<ReturnType<typeof getDashboardInitialBundle>>;
