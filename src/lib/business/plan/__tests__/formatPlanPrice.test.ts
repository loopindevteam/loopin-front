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

    it('returns Contactanos for empresa custom plan even at zero price', () => {
        expect(
            formatPlanPrice({
                pla_codigo: PREMIUM_PLAN_CODE,
                pla_precio: 0,
                pla_moneda: 'ARS',
                pla_frecuencia: 1,
                pla_frecuencia_tipo: 'months',
            })
        ).toBe(PLAN_PRICE.custom);
    });

    it('returns Contactanos parts without suffix for empresa', () => {
        expect(
            formatPlanPriceParts({
                pla_codigo: PREMIUM_PLAN_CODE,
                pla_precio: 0,
                pla_moneda: 'ARS',
                pla_frecuencia: 1,
                pla_frecuencia_tipo: 'months',
            })
        ).toEqual({ amount: PLAN_PRICE.custom, suffix: null });
    });
});
