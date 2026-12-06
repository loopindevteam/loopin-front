import {
    ADMIN_DATE_RANGE_MESSAGES,
    getAdminDateRangeError,
} from '@/lib/business/adminAnalytics/adminDateRange';

describe('getAdminDateRangeError', () => {
    const now = new Date(2026, 11, 6, 15, 0);

    it('accepts an empty or valid range', () => {
        expect(getAdminDateRangeError(undefined, undefined, now)).toBeNull();
        expect(getAdminDateRangeError('2026-01-01', '2026-01-31', now)).toBeNull();
        expect(getAdminDateRangeError('2026-01-01', '2026-01-01', now)).toBeNull();
    });

    it('rejects a start after the end, also against today when there is no end', () => {
        expect(getAdminDateRangeError('2026-02-01', '2026-01-31', now)).toBe(
            ADMIN_DATE_RANGE_MESSAGES.inverted
        );
        expect(getAdminDateRangeError('2026-12-07', undefined, now)).toBe(
            ADMIN_DATE_RANGE_MESSAGES.inverted
        );
    });

    it('allows up to 366 days, both ends included', () => {
        expect(getAdminDateRangeError('2025-01-01', '2026-01-01', now)).toBeNull();
        expect(getAdminDateRangeError('2025-01-01', '2026-01-02', now)).toBe(
            ADMIN_DATE_RANGE_MESSAGES.tooLong
        );
        expect(getAdminDateRangeError('2020-01-01', undefined, now)).toBe(
            ADMIN_DATE_RANGE_MESSAGES.tooLong
        );
    });

    it('leaves malformed values to the back', () => {
        expect(getAdminDateRangeError('2026-13-45x', '2026-01-01', now)).toBeNull();
    });
});
