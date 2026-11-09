import { resolvePlanCtaState } from '../resolvePlanCtaState';
import { FREE_PLAN_CODE, PREMIUM_PLAN_CODE } from '../constants';
import { PLAN_CTA } from '../planCopy';
import type { BillingPlan } from '@/types/domain/billing';

function makePlan(codigo: string, precio = 1000): BillingPlan {
    return {
        pla_id: 1,
        pla_codigo: codigo,
        pla_nombre: codigo,
        pla_descripcion: null,
        pla_precio: precio,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {},
    };
}

describe('resolvePlanCtaState', () => {
    it('labels the plan of a paused subscription whose paid period ended as paused', () => {
        const result = resolvePlanCtaState({
            plan: makePlan('loopin_plan_inicial'),
            currentPlanCode: FREE_PLAN_CODE,
            subscriptionStatus: 'paused',
            subscriptionPlanCode: 'loopin_plan_inicial',
        });
        expect(result.label).toBe(PLAN_CTA.paused);
        expect(result.disabled).toBe(true);
    });

    it('keeps a paused subscription with paid days as the current plan', () => {
        const result = resolvePlanCtaState({
            plan: makePlan('loopin_plan_inicial'),
            currentPlanCode: 'loopin_plan_inicial',
            subscriptionStatus: 'paused',
            subscriptionPlanCode: 'loopin_plan_inicial',
        });
        expect(result.label).toBe(PLAN_CTA.current);
    });

    it('marks current free plan as included', () => {
        const result = resolvePlanCtaState({
            plan: makePlan(FREE_PLAN_CODE, 0),
            currentPlanCode: FREE_PLAN_CODE,
        });
        expect(result.label).toBe(PLAN_CTA.included);
        expect(result.disabled).toBe(true);
    });

    it('marks current paid plan', () => {
        const result = resolvePlanCtaState({
            plan: makePlan('loopin_plan_inicial'),
            currentPlanCode: 'loopin_plan_inicial',
        });
        expect(result.label).toBe(PLAN_CTA.current);
        expect(result.disabled).toBe(true);
    });

    it('disables free plan when not current without claiming included', () => {
        const result = resolvePlanCtaState({
            plan: makePlan(FREE_PLAN_CODE, 0),
            currentPlanCode: 'loopin_plan_inicial',
        });
        expect(result.label).toBe(PLAN_CTA.unavailable);
        expect(result.disabled).toBe(true);
    });

    it('shows subscribe for paid non-current plan', () => {
        const result = resolvePlanCtaState({
            plan: makePlan('loopin_plan_pro'),
            currentPlanCode: FREE_PLAN_CODE,
        });
        expect(result.label).toBe(PLAN_CTA.subscribe);
        expect(result.disabled).toBe(false);
    });

    it('treats empresa as a regular paid plan', () => {
        const result = resolvePlanCtaState({
            plan: makePlan(PREMIUM_PLAN_CODE, 50000),
            currentPlanCode: FREE_PLAN_CODE,
        });
        expect(result.state).toBe('subscribe');
        expect(result.label).toBe(PLAN_CTA.subscribe);
        expect(result.disabled).toBe(false);
    });

    it('lets a cancelled subscription with paid days resubscribe to its plan', () => {
        const result = resolvePlanCtaState({
            plan: makePlan(PREMIUM_PLAN_CODE, 50000),
            currentPlanCode: PREMIUM_PLAN_CODE,
            subscriptionStatus: 'cancelled',
            subscriptionPlanCode: PREMIUM_PLAN_CODE,
            hasPaidAccess: true,
        });
        expect(result.state).toBe('subscribe');
        expect(result.label).toBe(PLAN_CTA.resubscribe);
        expect(result.disabled).toBe(false);
    });

    it('keeps resubscribe after a failed checkout leaves the latest subscription in error', () => {
        // El acceso efectivo sigue siendo el de la cancelada con días pagados.
        const result = resolvePlanCtaState({
            plan: makePlan(PREMIUM_PLAN_CODE, 50000),
            currentPlanCode: PREMIUM_PLAN_CODE,
            subscriptionStatus: 'error',
            subscriptionPlanCode: PREMIUM_PLAN_CODE,
            hasPaidAccess: true,
        });
        expect(result.label).toBe(PLAN_CTA.resubscribe);
        expect(result.disabled).toBe(false);
    });

    it('keeps the current plan locked when it cannot be resubscribed', () => {
        const cancelled = {
            plan: makePlan('loopin_plan_inicial'),
            currentPlanCode: 'loopin_plan_inicial',
            subscriptionStatus: 'cancelled' as const,
            subscriptionPlanCode: 'loopin_plan_inicial',
            hasPaidAccess: true,
        };
        // Sin acceso pagado, sin permiso de billing, con una suscripción que bloquea o con
        // la suscripción todavía sin cargar.
        for (const input of [
            { ...cancelled, hasPaidAccess: false },
            { ...cancelled, canManageBilling: false },
            { ...cancelled, subscriptionStatus: 'active' as const },
            { ...cancelled, subscriptionStatus: 'pending_checkout' as const },
            { ...cancelled, subscriptionStatus: 'paused' as const },
            { ...cancelled, subscriptionStatus: 'none' as const },
            { ...cancelled, subscriptionStatus: null },
        ]) {
            const result = resolvePlanCtaState(input);
            expect(result.label).toBe(PLAN_CTA.current);
            expect(result.disabled).toBe(true);
        }
    });

    it('shows proximamente when checkout coming soon', () => {
        const result = resolvePlanCtaState({
            plan: makePlan('loopin_plan_pro'),
            currentPlanCode: FREE_PLAN_CODE,
            checkoutComingSoon: true,
        });
        expect(result.label).toBe(PLAN_CTA.comingSoon);
        expect(result.disabled).toBe(true);
    });

    it('enables upgrade CTA for other plans when subscription active', () => {
        const result = resolvePlanCtaState({
            plan: makePlan('loopin_plan_pro'),
            currentPlanCode: 'loopin_plan_inicial',
            subscriptionStatus: 'active',
            subscriptionPlanCode: 'loopin_plan_inicial',
        });
        expect(result.disabled).toBe(false);
        expect(result.label).toBe(PLAN_CTA.upgrade);
        expect(result.state).toBe('subscribe');
    });

    it('marks subscription plan as pending payment', () => {
        const result = resolvePlanCtaState({
            plan: makePlan('loopin_plan_pro'),
            currentPlanCode: FREE_PLAN_CODE,
            subscriptionStatus: 'pending_checkout',
            subscriptionPlanCode: 'loopin_plan_pro',
        });
        expect(result.label).toBe(PLAN_CTA.pendingPayment);
        expect(result.disabled).toBe(true);
    });

    it('marks subscription plan as current when active and matches compliance', () => {
        const result = resolvePlanCtaState({
            plan: makePlan('loopin_plan_inicial'),
            currentPlanCode: 'loopin_plan_inicial',
            subscriptionStatus: 'active',
            subscriptionPlanCode: 'loopin_plan_inicial',
        });
        expect(result.label).toBe(PLAN_CTA.current);
        expect(result.disabled).toBe(true);
    });
});
