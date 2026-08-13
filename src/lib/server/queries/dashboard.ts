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
import { logger } from '@/utils/logger';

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
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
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

const EMPTY_HISTORICAL: DashboardMetricsHistoricalBundle = {
    retencion: {
        tasa_retencion: 0,
        clientes_recurrentes: 0,
        total_clientes: 0,
        mensaje: '',
    },
    frecuencia: {
        frecuencia_compra_dias: null,
        mensaje: '',
    },
};

function emptyDateMetrics(): DashboardMetricsDateBundle {
    return {
        monto: { monto_generado: 0, mensaje: '' },
        montoRecurrentes: { monto_recurrentes: 0, mensaje: '' },
        tasaCanje: {
            tasa_canje: 0,
            puntos_emitidos: 0,
            puntos_canjeados: 0,
            mensaje: '',
        },
        topClientes: { top_clientes: [], mensaje: '' },
        distribucion: { distribucion_visitas: [], mensaje: '' },
    };
}

async function softFetch<T>(
    label: string,
    path: string,
    options: Parameters<typeof serverFetch>[1],
    fallback: T
): Promise<T> {
    try {
        return await serverFetch<T>(path, options);
    } catch (error) {
        logger.error(`Dashboard soft-fail: ${label}`, error);
        return fallback;
    }
}

async function getDashboardHistorical(
    token: string
): Promise<DashboardMetricsHistoricalBundle> {
    const [retencion, frecuencia] = await Promise.all([
        softFetch(
            'tasa_retencion',
            `${BASE}/tasa_retencion`,
            { token, tags: [CACHE_TAGS.dashboard], revalidate: REVALIDATE_STATIC },
            EMPTY_HISTORICAL.retencion
        ),
        softFetch(
            'frecuencia_compra',
            `${BASE}/frecuencia_compra`,
            { token, tags: [CACHE_TAGS.dashboard], revalidate: REVALIDATE_STATIC },
            EMPTY_HISTORICAL.frecuencia
        ),
    ]);

    return { retencion, frecuencia };
}

async function getDashboardDateMetrics(
    token: string,
    range: DashboardDateRange
): Promise<DashboardMetricsDateBundle> {
    const dateTag = CACHE_TAGS.dashboardDates(range.fecha_desde, range.fecha_hasta);
    const empty = emptyDateMetrics();
    const opts = {
        token,
        tags: [CACHE_TAGS.dashboard, dateTag],
        revalidate: REVALIDATE_DASHBOARD,
    };

    const [monto, montoRecurrentes, tasaCanje, topClientes, distribucion] =
        await Promise.all([
            softFetch(
                'monto_generado',
                withDateQuery(`${BASE}/monto_generado`, range),
                opts,
                empty.monto
            ),
            softFetch(
                'monto_recurrentes',
                withDateQuery(`${BASE}/monto_recurrentes`, range),
                opts,
                empty.montoRecurrentes
            ),
            softFetch(
                'tasa_canje',
                withDateQuery(`${BASE}/tasa_canje`, range),
                opts,
                empty.tasaCanje
            ),
            softFetch(
                'top_clientes',
                withDateQuery(`${BASE}/top_clientes`, range),
                opts,
                empty.topClientes
            ),
            softFetch(
                'distribucion_visitas',
                withDateQuery(`${BASE}/distribucion_visitas`, range),
                opts,
                empty.distribucion
            ),
        ]);

    return { monto, montoRecurrentes, tasaCanje, topClientes, distribucion };
}

export async function getDashboardInitialBundle(token: string) {
    const range = defaultDashboardDateRange();
    const [historical, dateMetrics] = await Promise.all([
        getDashboardHistorical(token),
        getDashboardDateMetrics(token, range),
    ]);
    return { range, historical, dateMetrics };
}

export type DashboardInitialBundle = Awaited<
    ReturnType<typeof getDashboardInitialBundle>
>;
