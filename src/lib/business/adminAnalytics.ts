import type { AdminScopeFilters } from '@/types/domain/adminAnalytics';

export const ADMIN_ANALYTICS_COPY = {
    empty: {
        default: 'No hay datos para los filtros seleccionados.',
        series: 'No hay series en el período seleccionado.',
        ranking: 'No hay resultados en el ranking.',
        items: 'No hay elementos para mostrar.',
        alerts: 'Sin alertas en este momento.',
    },
    filterBar: {
        fechaDesde: 'Desde',
        fechaHasta: 'Hasta',
        negocio: 'Negocio',
        sucursal: 'Sucursal',
        allNegocios: 'Todos los negocios',
        allSucursales: 'Todas las sucursales',
        selectNegocioFirst: 'Seleccioná un negocio primero',
        clear: 'Limpiar filtros',
    },
    nav: {
        title: 'Loopin Admin',
        subtitle: 'Panel admin',
        dashboard: 'Dashboard',
        compras: 'Compras',
        canjes: 'Canjes',
        crecimiento: 'Crecimiento',
        operaciones: 'Operaciones',
        billingSucursales: 'Sucursales',
        billingSuscripciones: 'Suscripciones',
        moderacionComercios: 'Comercios',
        moderacionProductos: 'Productos',
        groupDashboard: 'Dashboard',
        groupBilling: 'Billing',
        groupModeracion: 'Moderación',
    },
} as const;

export type AdminAnalyticsUrlFilters = {
    fecha_desde?: string;
    fecha_hasta?: string;
    neg_id?: number;
    suc_id?: number;
};

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parsePositiveInt(value: string | null): number | undefined {
    if (!value) return undefined;
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1) return undefined;
    return n;
}

export function parseAdminFiltersFromSearchParams(
    searchParams: URLSearchParams
): AdminAnalyticsUrlFilters {
    const fecha_desde = searchParams.get('fecha_desde') ?? undefined;
    const fecha_hasta = searchParams.get('fecha_hasta') ?? undefined;
    const neg_id = parsePositiveInt(searchParams.get('neg_id'));
    let suc_id = parsePositiveInt(searchParams.get('suc_id'));

    if (suc_id != null && neg_id == null) {
        suc_id = undefined;
    }

    return {
        fecha_desde: fecha_desde && DATE_RE.test(fecha_desde) ? fecha_desde : undefined,
        fecha_hasta: fecha_hasta && DATE_RE.test(fecha_hasta) ? fecha_hasta : undefined,
        neg_id,
        suc_id,
    };
}

export function adminFiltersToSearchParams(
    filters: AdminAnalyticsUrlFilters,
    base?: URLSearchParams
): URLSearchParams {
    const next = new URLSearchParams(base?.toString() ?? '');
    const keys = ['fecha_desde', 'fecha_hasta', 'neg_id', 'suc_id'] as const;
    for (const key of keys) {
        next.delete(key);
    }

    if (filters.fecha_desde) next.set('fecha_desde', filters.fecha_desde);
    if (filters.fecha_hasta) next.set('fecha_hasta', filters.fecha_hasta);
    if (filters.neg_id != null) next.set('neg_id', String(filters.neg_id));
    if (filters.suc_id != null && filters.neg_id != null) {
        next.set('suc_id', String(filters.suc_id));
    }
    return next;
}

export function toAdminScopeQuery(
    filters: AdminAnalyticsUrlFilters
): AdminScopeFilters {
    return {
        ...(filters.fecha_desde ? { fecha_desde: filters.fecha_desde } : {}),
        ...(filters.fecha_hasta ? { fecha_hasta: filters.fecha_hasta } : {}),
        ...(filters.neg_id != null ? { neg_id: filters.neg_id } : {}),
        ...(filters.suc_id != null && filters.neg_id != null
            ? { suc_id: filters.suc_id }
            : {}),
    };
}

export function formatAdminMetric(
    value: string | number | boolean | null | undefined,
    opts?: { style?: 'number' | 'percent' | 'currency'; currency?: string }
): string {
    if (value == null || value === '') return '—';
    if (typeof value === 'boolean') return value ? 'Sí' : 'No';

    const style = opts?.style ?? 'number';
    const numeric =
        typeof value === 'number' ? value : Number(String(value).replace(',', '.'));

    if (!Number.isFinite(numeric)) return String(value);

    if (style === 'percent') {
        return `${new Intl.NumberFormat('es-AR', {
            maximumFractionDigits: 1,
        }).format(numeric)}%`;
    }

    if (style === 'currency') {
        const currency = opts?.currency ?? 'ARS';
        try {
            return new Intl.NumberFormat('es-AR', {
                style: 'currency',
                currency,
                maximumFractionDigits: 2,
            }).format(numeric);
        } catch {
            return `${numeric} ${currency}`;
        }
    }

    return new Intl.NumberFormat('es-AR', {
        maximumFractionDigits: 2,
    }).format(numeric);
}

export function formatAdminDateTime(value: string | null | undefined): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('es-AR', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: 'America/Argentina/Buenos_Aires',
    }).format(date);
}

export function formatAdminDate(value: string | null | undefined): string {
    if (!value) return '—';
    if (DATE_RE.test(value)) {
        const [y, m, d] = value.split('-');
        return `${d}/${m}/${y}`;
    }
    return formatAdminDateTime(value);
}

export function metricNumber(
    bag: Record<string, string | number | boolean | null> | undefined,
    key: string
): number {
    if (!bag) return 0;
    const raw = bag[key];
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : 0;
    if (typeof raw === 'string') {
        const n = Number(raw);
        return Number.isFinite(n) ? n : 0;
    }
    return 0;
}

export function metricString(
    bag: Record<string, string | number | boolean | null> | undefined,
    key: string
): string {
    if (!bag) return '—';
    const raw = bag[key];
    if (raw == null) return '—';
    return String(raw);
}

export function groupByCurrency<T extends { currency_id?: unknown }>(
    items: T[]
): Map<string, T[]> {
    const map = new Map<string, T[]>();
    for (const item of items) {
        const currency =
            typeof item.currency_id === 'string' && item.currency_id
                ? item.currency_id
                : 'UNKNOWN';
        const list = map.get(currency) ?? [];
        list.push(item);
        map.set(currency, list);
    }
    return map;
}

export const ALERT_LABELS: Record<string, string> = {
    gracia_proxima: 'Gracia por vencer',
    checkout_antiguo: 'Checkout pendiente antiguo',
    proximos_cobros: 'Próximos cobros',
    sucursales_suspendidas: 'Sucursales suspendidas',
};
