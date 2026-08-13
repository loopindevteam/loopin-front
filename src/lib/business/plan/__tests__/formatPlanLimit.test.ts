import { formatPlanLimit } from '../formatPlanLimit';

describe('formatPlanLimit', () => {
    it('returns Ilimitado for null', () => {
        expect(formatPlanLimit(null)).toBe('Ilimitado');
    });

    it('returns Ilimitado for undefined', () => {
        expect(formatPlanLimit(undefined)).toBe('Ilimitado');
    });

    it('returns No incluido for 0', () => {
        expect(formatPlanLimit(0)).toBe('No incluido');
    });

    it('returns number as string for positive values', () => {
        expect(formatPlanLimit(5)).toBe('5');
    });
});
