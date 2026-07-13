import { buildPlanContext } from '../buildPlanContext';
import { resolvePlanPrompts } from '../resolvePlanPrompts';
import { FREE_PLAN_CODE } from '../constants';
import type { BillingPlan } from '@/types/domain/billing';
import type { ComplianceResponse } from '@/types/domain/compliance';

const plans: BillingPlan[] = [
    {
        pla_id: 1,
        pla_codigo: FREE_PLAN_CODE,
        pla_nombre: 'Gratis',
        pla_descripcion: null,
        pla_precio: 0,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {},
    },
];

const freeCompliance: ComplianceResponse = {
    mensaje: 'ok',
    data: {
        neg_id: 1,
        suc_id: 1,
        has_access: false,
        is_compliant: true,
        suc_billing_status: 'ok',
        plan: {
            pla_id: 1,
            pla_codigo: FREE_PLAN_CODE,
            pla_nombre: 'Gratis',
            source: 'free_plan',
            sus_id: null,
        },
        limites_excedidos: [],
        limites_uso: [],
    },
};

describe('resolvePlanPrompts', () => {
    it('shows free upgrade strip outside plan page', () => {
        const context = buildPlanContext({ compliance: freeCompliance, plans });
        const prompts = resolvePlanPrompts({
            context,
            surface: 'strip',
            pathname: '/res/dashboard',
        });
        const freeStrip = prompts.find((p) => p.id === 'free-upgrade-strip');
        expect(freeStrip).toBeDefined();
        expect(freeStrip?.variant).toBe('basic');
        expect(freeStrip?.dismissible).toBe(false);
        expect(freeStrip?.badge).toBe('PLAN GRATIS');
    });

    it('shows free upgrade strip on plan page too', () => {
        const context = buildPlanContext({ compliance: freeCompliance, plans });
        const prompts = resolvePlanPrompts({
            context,
            surface: 'strip',
            pathname: '/res/plan',
        });
        expect(prompts.some((p) => p.id === 'free-upgrade-strip')).toBe(true);
    });

    it('shows suspended banner', () => {
        const suspended: ComplianceResponse = {
            ...freeCompliance,
            data: {
                ...freeCompliance.data,
                suc_billing_status: 'suspended',
                is_compliant: false,
            },
        };
        const context = buildPlanContext({ compliance: suspended, plans });
        const prompts = resolvePlanPrompts({
            context,
            surface: 'banner',
            pathname: '/res/productos',
        });
        expect(prompts.some((p) => p.id === 'suspended-banner')).toBe(true);
    });
});
