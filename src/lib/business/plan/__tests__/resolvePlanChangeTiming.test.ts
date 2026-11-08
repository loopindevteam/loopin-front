import { resolvePlanChangeTiming } from '../resolvePlanChangeTiming';
import type { BillingPlan, PendingPlanChange } from '@/types/domain/billing';

function makePlan(pla_codigo: string, pla_nombre: string, pla_precio: number): BillingPlan {
    return {
        pla_id: pla_precio,
        pla_codigo,
        pla_nombre,
        pla_descripcion: null,
        pla_precio,
        pla_moneda: 'ARS',
        pla_frecuencia: 1,
        pla_frecuencia_tipo: 'months',
        limites: {},
    };
}

const BASICO = makePlan('loopin_plan_basico', 'Básico', 50);
const MID = makePlan('loopin_plan_mid', 'Mid', 70);
const PREMIUM = makePlan('loopin_plan_premium', 'Premium', 100);
const PLANS = [BASICO, MID, PREMIUM];

function makePending(
    tipo: PendingPlanChange['tipo'],
    desde: BillingPlan,
    hasta: BillingPlan
): PendingPlanChange {
    return {
        tipo,
        pla_codigo_desde: desde.pla_codigo,
        plan_desde: desde.pla_nombre,
        pla_codigo: hasta.pla_codigo,
        plan: hasta.pla_nombre,
        monto: hasta.pla_precio,
        currency: 'ARS',
        efectivo_desde: null,
        solicitado_at: null,
        limites_excedidos: [],
    };
}

describe('resolvePlanChangeTiming', () => {
    it('applies a more expensive plan now and schedules a cheaper one', () => {
        expect(resolvePlanChangeTiming(PLANS, MID.pla_codigo, PREMIUM, null)).toBe('now');
        expect(resolvePlanChangeTiming(PLANS, MID.pla_codigo, BASICO, null)).toBe('next_renewal');
    });

    it('compares against the current plan, not the amount of a scheduled downgrade', () => {
        // Premium con baja programada a Básico (amount = 50): Mid sigue siendo una baja.
        const pending = makePending('downgrade', PREMIUM, BASICO);

        expect(resolvePlanChangeTiming(PLANS, PREMIUM.pla_codigo, MID, pending)).toBe('next_renewal');
    });

    it('compares against the last paid plan while an upgrade is uncharged', () => {
        // Básico con upgrade sin cobrar a Premium (amount = 100): Mid es una suba sobre Básico.
        const pending = makePending('upgrade', BASICO, PREMIUM);

        expect(resolvePlanChangeTiming(PLANS, PREMIUM.pla_codigo, MID, pending)).toBe('now');
    });

    it('reverts to the paid plan now and schedules a plan below it', () => {
        const pending = makePending('upgrade', MID, PREMIUM);

        expect(resolvePlanChangeTiming(PLANS, PREMIUM.pla_codigo, MID, pending)).toBe('now');
        expect(resolvePlanChangeTiming(PLANS, PREMIUM.pla_codigo, BASICO, pending)).toBe(
            'revert_then_next_renewal'
        );
    });

    it('does not guess when the reference price is unknown', () => {
        expect(resolvePlanChangeTiming(undefined, MID.pla_codigo, PREMIUM, null)).toBe('unknown');
    });
});
