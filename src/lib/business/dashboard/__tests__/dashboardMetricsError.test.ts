import { ApiHttpError } from '@/types/api/api-error';
import {
    DASHBOARD_DATE_MESSAGES,
    parseDashboardMetricsError,
    validateDashboardDateRange,
} from '../dashboardMetricsError';

function problem(status: number, code: string, detail: string): ApiHttpError {
    return new ApiHttpError(detail, status, {
        type: `urn:loopin:error:${code.toLowerCase()}`,
        title: 'Error',
        status,
        code,
        detail,
    } as never);
}

describe('parseDashboardMetricsError', () => {
    it('treats the date codes from the back as fixable in the date picker', () => {
        for (const code of ['DATE_INVALID', 'DATE_RANGE_INVALID', 'DATE_RANGE_TOO_LONG']) {
            const error = parseDashboardMetricsError(problem(422, code, 'Revisá las fechas.'));
            expect(error).toEqual({ code: 'INVALID_DATES', message: 'Revisá las fechas.', status: 422 });
        }
    });

    it('keeps reading a 400 without code from a previous back as a date error', () => {
        const error = parseDashboardMetricsError(
            new ApiHttpError('fecha_desde debe ser anterior a fecha_hasta', 400, {
                detail: 'fecha_desde debe ser anterior a fecha_hasta',
            })
        );
        expect(error.code).toBe('INVALID_DATES');
    });

    it('does not treat other coded 400 errors as date errors', () => {
        const error = parseDashboardMetricsError(problem(400, 'IMAGE_INVALID', 'Imagen.'));
        expect(error.code).toBe('UNKNOWN');
    });

    it('maps auth and server statuses', () => {
        expect(parseDashboardMetricsError(problem(403, 'FORBIDDEN', 'No.')).code).toBe('FORBIDDEN');
        expect(parseDashboardMetricsError(problem(500, 'INTERNAL_ERROR', 'Ups.')).code).toBe('SERVER');
    });
});

describe('validateDashboardDateRange', () => {
    it('accepts a valid range, including a single day', () => {
        expect(
            validateDashboardDateRange({ fecha_desde: '2026-01-01', fecha_hasta: '2026-01-01' })
        ).toBeNull();
    });

    it('explains invalid dates and inverted ranges', () => {
        expect(
            validateDashboardDateRange({ fecha_desde: '2026/01/01', fecha_hasta: '2026-01-02' })
        ).toEqual({ code: 'INVALID_DATES', message: DASHBOARD_DATE_MESSAGES.invalidDate });
        expect(
            validateDashboardDateRange({ fecha_desde: '2026-01-03', fecha_hasta: '2026-01-02' })
        ).toEqual({ code: 'INVALID_DATES', message: DASHBOARD_DATE_MESSAGES.invertedRange });
    });
});
