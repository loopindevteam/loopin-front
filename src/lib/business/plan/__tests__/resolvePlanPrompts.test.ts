import { buildPlanContext } from '../buildPlanContext';
import { resolvePlanPrompts } from '../resolvePlanPrompts';
import { FREE_PLAN_CODE } from '../constants';
import type { BillingPlan } from '@/types/domain/billing';
import type { ComplianceResponse } from '@/types/domain/compliance';
import type { PlanContext } from '../buildPlanContext';

const plans: BillingPlan[] = [
    {
        pla_id: 1,
        pla_codigo: FREE_PLAN_CODE,
        pla_nombre: 'Plan Gratis',
        pla_descripcion: null,
        pla_precio: 0,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {},
    },
    {
        pla_id: 2,
        pla_codigo: 'loopin_plan_inicial',
        pla_nombre: 'Plan Inicial',
        pla_descripcion: null,
        pla_precio: 30,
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
            pla_nombre: 'Plan Gratis',
            source: 'free_plan',
            sus_id: null,
        },
        limites_excedidos: [],
        limites_uso: [],
    },
};

function paidContext(): PlanContext {
    return {
        planCode: 'loopin_plan_inicial',
        planName: 'Plan Inicial',
        source: 'subscription',
        isFreePlan: false,
        hasPaidAccess: true,
        isCompliant: true,
        isSuspended: false,
        exceededLimits: [],
        currentPlanLimits: {},
        canManageBilling: true,
    };
}

describe('resolvePlanPrompts', () => {
    it('shows current plan strip for free plan', () => {
        const context = buildPlanContext({ compliance: freeCompliance, plans });
        const prompts = resolvePlanPrompts({
            context,
            surface: 'strip',
            pathname: '/res/dashboard',
        });
        const strip = prompts.find((p) => p.id === 'current-plan-strip');
        expect(strip).toBeDefined();
        expect(strip?.variant).toBe('basic');
        expect(strip?.dismissible).toBe(false);
        expect(strip?.badge).toBe('PLAN GRATIS');
    });

    it('shows current plan strip for paid plan with same navbar banner', () => {
        const prompts = resolvePlanPrompts({
            context: paidContext(),
            surface: 'strip',
            pathname: '/res/dashboard',
        });
        const strip = prompts.find((p) => p.id === 'current-plan-strip');
        expect(strip).toBeDefined();
        expect(strip?.badge).toBe('PLAN INICIAL');
        expect(strip?.body).toMatch(/Plan Inicial/);
        expect(strip?.cta?.href).toBe('/res/plan');
    });

    it('shows strip on plan page too', () => {
        const context = buildPlanContext({ compliance: freeCompliance, plans });
        const prompts = resolvePlanPrompts({
            context,
            surface: 'strip',
            pathname: '/res/plan',
        });
        expect(prompts.some((p) => p.id === 'current-plan-strip')).toBe(true);
    });

    it('hides dismissible inline warnings that were dismissed', () => {
        const prompts = resolvePlanPrompts({
            context: paidContext(),
            surface: 'inline',
            pathname: '/res/dashboard',
            limitUsage: [
                {
                    code: 'cupones_promocion_activos_max',
                    label: 'Cupones promocionales',
                    usage: 9,
                    max: 10,
                    status: 'warning',
                },
            ],
            dismissedIds: new Set(['limit-warning-cupones_promocion_activos_max']),
        });
        expect(
            prompts.some((p) => p.id === 'limit-warning-cupones_promocion_activos_max')
        ).toBe(false);
    });

    it('shows límite alcanzado for at_limit (not casi al límite)', () => {
        const prompts = resolvePlanPrompts({
            context: paidContext(),
            surface: 'inline',
            pathname: '/res/codigos',
            limitUsage: [
                {
                    code: 'cupones_promocion_activos_max',
                    label: 'Cupones promocionales',
                    usage: 10,
                    max: 10,
                    status: 'at_limit',
                },
            ],
        });
        const prompt = prompts.find((p) => p.id === 'limit-at-limit-cupones_promocion_activos_max');
        expect(prompt).toBeDefined();
        expect(prompt?.title).toBe('Límite alcanzado: Cupones promocionales');
        expect(prompt?.body).toBe('Usás 10 de 10.');
        expect(
            prompts.some((p) => p.title.startsWith('Casi al límite:'))
        ).toBe(false);
    });

    it('does not alert when producto de cumpleaños is at_limit (máx. 1 esperado)', () => {
        const prompts = resolvePlanPrompts({
            context: paidContext(),
            surface: 'inline',
            pathname: '/res/codigos',
            limitUsage: [
                {
                    code: 'productos_cumpleanios_max',
                    label: 'Producto de cumpleaños',
                    usage: 1,
                    max: 1,
                    status: 'at_limit',
                },
            ],
        });
        expect(
            prompts.some((p) => p.id === 'limit-at-limit-productos_cumpleanios_max')
        ).toBe(false);
        expect(
            prompts.some((p) => p.id === 'limit-missing-productos_cumpleanios_max')
        ).toBe(false);
    });

    it('alerts when producto de cumpleaños is missing (incluido y usage 0)', () => {
        const prompts = resolvePlanPrompts({
            context: paidContext(),
            surface: 'inline',
            pathname: '/res/codigos',
            limitUsage: [
                {
                    code: 'productos_cumpleanios_max',
                    label: 'Producto de cumpleaños',
                    usage: 0,
                    max: 1,
                    status: 'ok',
                },
            ],
        });
        const prompt = prompts.find(
            (p) => p.id === 'limit-missing-productos_cumpleanios_max'
        );
        expect(prompt).toBeDefined();
        expect(prompt?.title).toBe('Falta el producto de cumpleaños');
        expect(prompt?.cta?.href).toBe('/res/codigos');
        expect(prompt?.cta?.label).toBe('Configurar');
    });

    it('does not alert missing cumpleaños when not included in plan', () => {
        const prompts = resolvePlanPrompts({
            context: paidContext(),
            surface: 'inline',
            pathname: '/res/codigos',
            limitUsage: [
                {
                    code: 'productos_cumpleanios_max',
                    label: 'Producto de cumpleaños',
                    usage: 0,
                    max: 0,
                    status: 'not_included',
                },
            ],
        });
        expect(
            prompts.some((p) => p.id === 'limit-missing-productos_cumpleanios_max')
        ).toBe(false);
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
