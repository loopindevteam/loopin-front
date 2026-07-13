import { formatPlanPrice } from '../formatPlanPrice';

describe('formatPlanPrice', () => {
    it('formats ARS monthly price', () => {
        const result = formatPlanPrice({
            pla_precio: 1000,
            pla_moneda: 'ARS',
            pla_frecuencia: 1,
            pla_frecuencia_tipo: 'months',
        });
        expect(result).toContain('1.000');
        expect(result).toContain('/ mes');
    });

    it('returns Gratis for zero price', () => {
        expect(
            formatPlanPrice({
                pla_precio: 0,
                pla_moneda: 'ARS',
                pla_frecuencia: 1,
                pla_frecuencia_tipo: 'months',
            })
        ).toBe('Gratis');
    });
});
