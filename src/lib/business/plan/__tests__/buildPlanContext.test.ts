import { buildPlanContext } from '../buildPlanContext';
import { FREE_PLAN_CODE } from '../constants';
import type { BillingPlan } from '@/types/domain/billing';
import type { ComplianceResponse } from '@/types/domain/compliance';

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

const paidCompliance: ComplianceResponse = {
    mensaje: 'ok',
    data: {
        neg_id: 1,
        suc_id: 1,
        has_access: true,
        is_compliant: false,
        suc_billing_status: 'suspended',
        plan: {
            pla_id: 2,
            pla_codigo: 'loopin_plan_inicial',
            pla_nombre: 'Inicial',
            source: 'subscription',
            sus_id: 10,
        },
        limites_excedidos: [
            {
                limite_codigo: 'productos_publicados_max',
                limite_valor: 3,
                uso_actual: 5,
                exceso: 2,
            },
        ],
        limites_uso: [
            {
                limite_codigo: 'productos_publicados_max',
                limite_valor: 3,
                uso_actual: 5,
                disponible: 0,
                status: 'exceeded',
            },
        ],
    },
};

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
        limites: { productos_publicados_max: 3 },
    },
    {
        pla_id: 2,
        pla_codigo: 'loopin_plan_inicial',
        pla_nombre: 'Inicial',
        pla_descripcion: null,
        pla_precio: 1000,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: { productos_publicados_max: 10 },
    },
];

describe('buildPlanContext', () => {
    it('builds free plan context with has_access false and is_compliant true', () => {
        const ctx = buildPlanContext({ compliance: freeCompliance, plans });
        expect(ctx.isFreePlan).toBe(true);
        expect(ctx.hasPaidAccess).toBe(false);
        expect(ctx.isCompliant).toBe(true);
        expect(ctx.currentPlanLimits.productos_publicados_max).toBe(3);
    });

    it('separates has_access from is_compliant for paid non-compliant', () => {
        const ctx = buildPlanContext({
            compliance: paidCompliance,
            plans,
            canManageBilling: true,
        });
        expect(ctx.hasPaidAccess).toBe(true);
        expect(ctx.isCompliant).toBe(false);
        expect(ctx.isSuspended).toBe(true);
        expect(ctx.exceededLimits).toHaveLength(1);
        expect(ctx.canManageBilling).toBe(true);
    });
});
