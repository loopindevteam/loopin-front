/**
 * Mismas reglas que `normalize_date_range` del back (`admin/common/filters.py`):
 * sin fin se usa hoy, sin inicio se usan 30 días antes del fin, el inicio no
 * puede ser posterior al fin y el rango tiene hasta 366 días (inclusive).
 */
export const ADMIN_DATE_RANGE = {
    defaultDays: 30,
    maxDays: 366,
} as const;

export const ADMIN_DATE_RANGE_MESSAGES = {
    inverted: 'La fecha de inicio tiene que ser anterior o igual a la fecha de fin.',
    tooLong: `Elegí un rango de hasta ${ADMIN_DATE_RANGE.maxDays} días.`,
} as const;

const DAY_MS = 24 * 60 * 60 * 1000;

function toUtcDay(ymd: string): number | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(ymd);
    if (!match) return null;
    const [, y, m, d] = match.map(Number);
    const time = Date.UTC(y, m - 1, d);
    return Number.isNaN(time) ? null : time;
}

function todayYmd(now: Date): string {
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Mensaje para el filtro de fechas o `null` si el back lo va a aceptar. */
export function getAdminDateRangeError(
    fechaDesde: string | undefined,
    fechaHasta: string | undefined,
    now: Date = new Date()
): string | null {
    const hasta = toUtcDay(fechaHasta || todayYmd(now));
    if (hasta == null) return null;
    const desde = fechaDesde ? toUtcDay(fechaDesde) : hasta - ADMIN_DATE_RANGE.defaultDays * DAY_MS;
    if (desde == null) return null;

    if (desde > hasta) return ADMIN_DATE_RANGE_MESSAGES.inverted;
    if (Math.round((hasta - desde) / DAY_MS) + 1 > ADMIN_DATE_RANGE.maxDays) {
        return ADMIN_DATE_RANGE_MESSAGES.tooLong;
    }
    return null;
}
