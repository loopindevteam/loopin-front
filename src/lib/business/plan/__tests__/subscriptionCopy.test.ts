import {
    SUBSCRIPTION_DETAILS,
    SUBSCRIPTION_RESUBSCRIBE,
    SUBSCRIPTION_STATUS_DESCRIPTIONS,
    SUBSCRIPTION_STATUS_LABELS,
    cancelledWithAccessDescription,
    pausedWithAccessDescription,
    pendingPlanChangeMessage,
    subscriptionStatusDescription,
} from '../subscriptionCopy';
import { subscriptionStatusSchema, type PendingPlanChange } from '@/types/domain/billing';

const change = (tipo: PendingPlanChange['tipo']): PendingPlanChange => ({
    tipo,
    pla_codigo_desde: 'loopin_plan_inicial',
    plan_desde: 'Inicial',
    pla_codigo: 'loopin_plan_experto',
    plan: 'Experto',
    monto: 20,
    currency: 'ARS',
    efectivo_desde: '2026-12-14T00:00:00Z',
    solicitado_at: '2026-11-01T00:00:00Z',
    limites_excedidos: [],
});

describe('subscriptionCopy', () => {
    it('defines label and description for every subscription status', () => {
        for (const status of subscriptionStatusSchema.options) {
            expect(SUBSCRIPTION_STATUS_LABELS[status]).toBeTruthy();
            expect(SUBSCRIPTION_STATUS_DESCRIPTIONS[status]).toBeTruthy();
        }
    });

    it('distinguishes operating plan from subscription plan in detail labels', () => {
        expect(SUBSCRIPTION_DETAILS.operatingPlan).toMatch(/operás/i);
        expect(SUBSCRIPTION_DETAILS.subscriptionPlan).toMatch(/suscripción/i);
        expect(SUBSCRIPTION_DETAILS.panelTitle).toMatch(/Mercado Pago/i);
    });

    it('warns that resubscribing charges today and keeps no paid days', () => {
        expect(SUBSCRIPTION_RESUBSCRIBE.message('Plan Empresa', '22/11/2026')).toBe(
            'Cancelaste Plan Empresa y lo seguís teniendo hasta el 22/11/2026. Si lo volvés a contratar ahora, Mercado Pago te cobra hoy y los días que te quedan no se descuentan. ¿Continuamos?'
        );
        expect(SUBSCRIPTION_RESUBSCRIBE.message('Plan Empresa', null)).toMatch(
            /hasta el fin del período que ya pagaste/
        );
    });

    it('shows the date of a pending change on an active subscription', () => {
        const active = { isPaused: false, hasAccess: true };
        expect(pendingPlanChangeMessage(change('upgrade'), '14/12/2026', active)).toBe(
            'El monto de Experto (20 ARS) se cobra desde el 14/12/2026.'
        );
        expect(pendingPlanChangeMessage(change('downgrade'), '14/12/2026', active)).toBe(
            'Cambio programado: pasás a Experto el 14/12/2026.'
        );
    });

    it('drops the date on a paused subscription, which does not renew', () => {
        const paused = { isPaused: true, hasAccess: true };
        const upgrade = pendingPlanChangeMessage(change('upgrade'), '14/12/2026', paused);
        expect(upgrade).toMatch(/en suspenso/);
        expect(upgrade).toMatch(/operás con Inicial/);
        expect(upgrade).not.toMatch(/14\/12\/2026/);

        const downgrade = pendingPlanChangeMessage(change('downgrade'), '14/12/2026', paused);
        expect(downgrade).toMatch(/en suspenso/);
        expect(downgrade).not.toMatch(/operás con/);
        expect(downgrade).not.toMatch(/14\/12\/2026/);
    });

    it('names no operating plan on a paused upgrade whose paid period expired', () => {
        // Sin acceso opera con el gratis: nombrar el plan de origen contradice el panel.
        const expired = pendingPlanChangeMessage(change('upgrade'), '14/12/2026', {
            isPaused: true,
            hasAccess: false,
        });
        expect(expired).toMatch(/en suspenso/);
        expect(expired).not.toMatch(/operás con/);
    });

    it('announces until when a paused or cancelled subscription with paid days keeps the plan', () => {
        const withAccess = { hasAccess: true, periodEnd: '14/12/2026' };
        expect(subscriptionStatusDescription('cancelled', withAccess)).toBe(
            cancelledWithAccessDescription('14/12/2026')
        );
        expect(subscriptionStatusDescription('paused', withAccess)).toBe(
            pausedWithAccessDescription('14/12/2026')
        );
        expect(subscriptionStatusDescription('active', withAccess)).toBe(
            SUBSCRIPTION_STATUS_DESCRIPTIONS.active
        );
    });

    it('uses the generic description of a paused or cancelled subscription without access', () => {
        const withoutAccess = { hasAccess: false, periodEnd: '14/12/2026' };
        expect(subscriptionStatusDescription('cancelled', withoutAccess)).toBe(
            SUBSCRIPTION_STATUS_DESCRIPTIONS.cancelled
        );
        expect(subscriptionStatusDescription('paused', withoutAccess)).toBe(
            SUBSCRIPTION_STATUS_DESCRIPTIONS.paused
        );
    });
});
