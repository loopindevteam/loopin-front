import { sortPlans } from '../sortPlans';
import { FREE_PLAN_CODE } from '../constants';
import type { BillingPlan } from '@/types/domain/billing';

function makePlan(overrides: Partial<BillingPlan> & Pick<BillingPlan, 'pla_codigo' | 'pla_precio'>): BillingPlan {
    return {
        pla_id: 1,
        pla_nombre: 'Plan',
        pla_descripcion: null,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {},
        ...overrides,
    };
}

describe('sortPlans', () => {
    it('puts free plan first then sorts by price', () => {
        const plans = [
            makePlan({ pla_id: 2, pla_codigo: 'loopin_plan_inicial', pla_precio: 1000 }),
            makePlan({ pla_id: 1, pla_codigo: FREE_PLAN_CODE, pla_precio: 0 }),
            makePlan({ pla_id: 3, pla_codigo: 'loopin_plan_pro', pla_precio: 500 }),
        ];

        const sorted = sortPlans(plans);
        expect(sorted[0].pla_codigo).toBe(FREE_PLAN_CODE);
        expect(sorted[1].pla_precio).toBe(500);
        expect(sorted[2].pla_precio).toBe(1000);
    });
});
