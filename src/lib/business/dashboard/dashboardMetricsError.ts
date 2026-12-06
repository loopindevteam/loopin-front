import { isApiHttpError } from '@/types/api/api-error';
import { hasOwnApiCode } from '@/types/api/domain-error';
import type { DashboardDateRange } from '@/types/dashboardMetrics';

export type DashboardMetricsErrorCode =
    | 'INVALID_DATES'
    | 'UNAUTHORIZED'
    | 'FORBIDDEN'
    | 'SERVER'
    | 'NETWORK'
    | 'UNKNOWN';

export type DashboardMetricsError = {
    code: DashboardMetricsErrorCode;
    message: string;
    status?: number;
};

export const DASHBOARD_DATE_MESSAGES = {
    invalidDate: 'Ingresá una fecha válida.',
    invertedRange: 'La fecha de inicio tiene que ser anterior o igual a la fecha de fin.',
} as const;

/** Códigos del back para fechas que el usuario puede corregir en el selector. */
const DATE_API_CODES = new Set(['DATE_INVALID', 'DATE_RANGE_INVALID', 'DATE_RANGE_TOO_LONG']);

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function isValidYmd(s: string): boolean {
    if (!DATE_REGEX.test(s)) return false;
    const d = new Date(`${s}T12:00:00`);
    return !Number.isNaN(d.getTime());
}

function isDateError(apiCode: string | null, status: number | undefined): boolean {
    if (apiCode && DATE_API_CODES.has(apiCode)) return true;
    // Back anterior: el único 400 del dashboard eran las fechas. Se borra en la Fase 8.
    return status === 400 && !hasOwnApiCode(apiCode);
}

export function parseDashboardMetricsError(err: unknown): DashboardMetricsError {
    const e = err as {
        status?: number;
        message?: string;
        detail?: string;
        data?: { detail?: string };
    };
    const status = e?.status;
    const apiCode = isApiHttpError(err) ? err.apiCode : null;
    const serverDetail =
        typeof e?.data?.detail === 'string' ? e.data.detail : undefined;
    const message =
        (typeof e?.detail === 'string' && e.detail) ||
        serverDetail ||
        (typeof e?.message === 'string' && e.message) ||
        'Error desconocido';

    if (isDateError(apiCode, status)) return { code: 'INVALID_DATES', message, status };
    if (status === 401) return { code: 'UNAUTHORIZED', message, status };
    if (status === 403) return { code: 'FORBIDDEN', message, status };
    if (status === 500) return { code: 'SERVER', message, status };
    if (err instanceof TypeError || (typeof message === 'string' && /network|fetch/i.test(message))) {
        return { code: 'NETWORK', message };
    }
    return { code: 'UNKNOWN', message, status };
}

/** Mismas reglas que el back: fechas `AAAA-MM-DD` y el inicio no posterior al fin. */
export function validateDashboardDateRange(range: DashboardDateRange): DashboardMetricsError | null {
    if (!isValidYmd(range.fecha_desde) || !isValidYmd(range.fecha_hasta)) {
        return { code: 'INVALID_DATES', message: DASHBOARD_DATE_MESSAGES.invalidDate };
    }
    if (range.fecha_desde > range.fecha_hasta) {
        return { code: 'INVALID_DATES', message: DASHBOARD_DATE_MESSAGES.invertedRange };
    }
    return null;
}
