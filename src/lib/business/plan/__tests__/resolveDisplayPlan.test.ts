import {
    applyDisplayPlanToContext,
    resolveDisplayPlan,
} from '../resolveDisplayPlan';
import type { PlanContext } from '../buildPlanContext';
import type { Subscription } from '@/types/domain/billing';
import { FREE_PLAN_CODE } from '../constants';

function makeContext(overrides: Partial<PlanContext> = {}): PlanContext {
    return {
        planCode: FREE_PLAN_CODE,
        planName: 'Plan Gratis',
        source: 'free_plan',
        isFreePlan: true,
        hasPaidAccess: false,
        isCompliant: true,
        isSuspended: false,
        exceededLimits: [],
        currentPlanLimits: {},
        canManageBilling: true,
        ...overrides,
    };
}

function makeSubscription(overrides: Partial<Subscription> = {}): Subscription {
    return {
        sus_id: 1,
        neg_id: 1,
        suc_id: 1,
        status: 'active',
        mp_status: 'authorized',
        plan: 'Plan Inicial',
        pla_codigo: 'loopin_plan_inicial',
        amount: 30,
        currency: 'ARS',
        init_point: null,
        next_payment_date: null,
        last_payment_date: null,
        current_period_start: null,
        current_period_end: null,
        grace_until: null,
        cancelled_at: null,
        cancel_reason: null,
        has_access: true,
        ...overrides,
    };
}

describe('resolveDisplayPlan', () => {
    it('prefers paid subscription over stale free compliance', () => {
        const display = resolveDisplayPlan(makeContext(), makeSubscription());
        expect(display).toEqual({
            planCode: 'loopin_plan_inicial',
            planName: 'Plan Inicial',
            fromSubscription: true,
        });
    });

    it('falls back to compliance when subscription has no access', () => {
        const display = resolveDisplayPlan(
            makeContext(),
            makeSubscription({ has_access: false, status: 'pending_checkout' })
        );
        expect(display).toEqual({
            planCode: FREE_PLAN_CODE,
            planName: 'Plan Gratis',
            fromSubscription: false,
        });
    });

    it('shows the paid origin plan of a paused subscription with an uncharged upgrade', () => {
        const display = resolveDisplayPlan(
            makeContext(),
            makeSubscription({
                status: 'paused',
                has_access: true,
                pla_codigo: 'loopin_plan_experto',
                plan: 'Plan Experto',
                cambio_plan_pendiente: {
                    tipo: 'upgrade',
                    pla_codigo_desde: 'loopin_plan_inicial',
                    plan_desde: 'Plan Inicial',
                    pla_codigo: 'loopin_plan_experto',
                    plan: 'Plan Experto',
                    monto: 35000,
                    currency: 'ARS',
                    efectivo_desde: null,
                    solicitado_at: null,
                    limites_excedidos: [],
                },
            })
        );
        expect(display).toEqual({
            planCode: 'loopin_plan_inicial',
            planName: 'Plan Inicial',
            fromSubscription: true,
        });
    });

    it('keeps showing the paid plan of a paused subscription with paid days left', () => {
        const display = resolveDisplayPlan(
            makeContext(),
            makeSubscription({ status: 'paused', has_access: true })
        );
        expect(display?.planCode).toBe('loopin_plan_inicial');
    });

    it('keeps showing the paid plan of a cancelled subscription with paid days left', () => {
        const display = resolveDisplayPlan(
            makeContext(),
            makeSubscription({ status: 'cancelled', has_access: true })
        );
        expect(display?.planCode).toBe('loopin_plan_inicial');
        expect(display?.fromSubscription).toBe(true);
    });

    it('falls back to compliance when a cancelled subscription has no paid days left', () => {
        const display = resolveDisplayPlan(
            makeContext(),
            makeSubscription({ status: 'cancelled', has_access: false })
        );
        expect(display?.planCode).toBe(FREE_PLAN_CODE);
        expect(display?.fromSubscription).toBe(false);
    });

    it('applies display plan onto context for UI', () => {
        const context = makeContext();
        const display = resolveDisplayPlan(context, makeSubscription());
        const next = applyDisplayPlanToContext(context, display);
        expect(next.planCode).toBe('loopin_plan_inicial');
        expect(next.planName).toBe('Plan Inicial');
        expect(next.isFreePlan).toBe(false);
        expect(next.hasPaidAccess).toBe(true);
        expect(next.source).toBe('subscription');
    });
});
