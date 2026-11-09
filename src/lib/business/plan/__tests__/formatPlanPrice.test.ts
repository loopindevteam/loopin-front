import { formatPlanPrice, formatPlanPriceParts } from '../formatPlanPrice';
import { FREE_PLAN_CODE, PREMIUM_PLAN_CODE } from '../constants';
import { PLAN_PRICE } from '../planCopy';

describe('formatPlanPrice', () => {
    it('formats ARS monthly price', () => {
        const result = formatPlanPrice({
            pla_codigo: 'loopin_plan_inicial',
            pla_precio: 1000,
            pla_moneda: 'ARS',
            pla_frecuencia: 1,
            pla_frecuencia_tipo: 'months',
        });
        expect(result).toContain('1.000');
        expect(result).toContain('/ mes');
    });

    it('returns Gratis for free plan zero price', () => {
        expect(
            formatPlanPrice({
                pla_codigo: FREE_PLAN_CODE,
                pla_precio: 0,
                pla_moneda: 'ARS',
                pla_frecuencia: 1,
                pla_frecuencia_tipo: 'months',
            })
        ).toBe(PLAN_PRICE.free);
    });

    it('formats empresa like any paid plan', () => {
        const empresa = {
            pla_codigo: PREMIUM_PLAN_CODE,
            pla_precio: 50000,
            pla_moneda: 'ARS',
            pla_frecuencia: 1,
            pla_frecuencia_tipo: 'months' as const,
        };
        expect(formatPlanPrice(empresa)).toContain('50.000');
        expect(formatPlanPrice(empresa)).toContain('/ mes');

        const parts = formatPlanPriceParts(empresa);
        expect(parts.amount).toContain('50.000');
        expect(parts.suffix).toBe('por mes');
    });
});
