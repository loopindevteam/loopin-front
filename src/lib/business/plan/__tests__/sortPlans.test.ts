import { sortPlans } from '../sortPlans';
import { FREE_PLAN_CODE, PREMIUM_PLAN_CODE } from '../constants';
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
    it('puts free first and the rest by price, empresa included', () => {
        const plans = [
            makePlan({ pla_id: 5, pla_codigo: PREMIUM_PLAN_CODE, pla_precio: 1500 }),
            makePlan({ pla_id: 4, pla_codigo: 'loopin_plan_experto', pla_precio: 3000 }),
            makePlan({ pla_id: 2, pla_codigo: 'loopin_plan_inicial', pla_precio: 1000 }),
            makePlan({ pla_id: 1, pla_codigo: FREE_PLAN_CODE, pla_precio: 0 }),
            makePlan({ pla_id: 3, pla_codigo: 'loopin_plan_crecimiento', pla_precio: 500 }),
        ];

        const sorted = sortPlans(plans);
        expect(sorted.map((p) => p.pla_codigo)).toEqual([
            FREE_PLAN_CODE,
            'loopin_plan_crecimiento',
            'loopin_plan_inicial',
            PREMIUM_PLAN_CODE,
            'loopin_plan_experto',
        ]);
    });
});
