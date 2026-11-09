import type { SubscriptionStatus } from '@/types/domain/billing';

/**
 * Cómo pasar a otro plan según la suscripción actual.
 *
 * - `change`: suscripción activa; se cambia sin cancelar (upgrade inmediato,
 *   downgrade programado para la renovación).
 * - `replace_checkout`: checkout de otro plan sin pagar; se cancela y se abre uno nuevo.
 * - `regularize_first`: período de gracia; hay que regularizar el pago antes.
 * - `cancel_paused_first`: suscripción pausada; hay que cancelarla antes (conserva
 *   los días pagados). Si MP la reactivara, quedarían dos cobrando.
 * - `checkout_over_paid_period`: cancelada con días pagados; checkout de otro plan
 *   después de avisar que esos días no se descuentan.
 * - `resubscribe_over_paid_period`: cancelada con días pagados y el mismo plan; checkout
 *   después de avisar que esos días no se descuentan.
 * - `checkout`: no hay suscripción viva; checkout directo.
 * - `same_plan`: ya tiene ese plan (activo o pausado).
 */
export type PlanChangeFlow =
    | 'change'
    | 'replace_checkout'
    | 'regularize_first'
    | 'cancel_paused_first'
    | 'checkout_over_paid_period'
    | 'resubscribe_over_paid_period'
    | 'checkout'
    | 'same_plan';

export function resolvePlanChangeFlow(
    status: SubscriptionStatus | null | undefined,
    currentPlanCode: string | null | undefined,
    targetPlanCode: string,
    hasAccess = false
): PlanChangeFlow {
    const isOtherPlan = currentPlanCode != null && currentPlanCode !== targetPlanCode;

    if (status === 'active') {
        return isOtherPlan ? 'change' : 'same_plan';
    }
    if (status === 'pending_checkout' && isOtherPlan) {
        return 'replace_checkout';
    }
    if (status === 'grace_period') {
        return 'regularize_first';
    }
    if (status === 'paused') {
        return isOtherPlan ? 'cancel_paused_first' : 'same_plan';
    }
    if (status === 'cancelled' && hasAccess) {
        return isOtherPlan ? 'checkout_over_paid_period' : 'resubscribe_over_paid_period';
    }
    return 'checkout';
}
