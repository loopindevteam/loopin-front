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
