import type { BillingPlan, PendingPlanChange } from '@/types/domain/billing';

/**
 * Cuándo aplica un cambio de plan sobre una suscripción activa. Replica la regla
 * del backend (`decide_plan_change`): el destino se compara contra el plan de
 * referencia, que es el último pagado si hay un upgrade sin cobrar y el plan
 * actual si no. No se compara contra `subscription.amount`, que con un cambio
 * pendiente ya es el monto del cambio.
 *
 * - `now`: el plan cambia en el acto (upgrade o vuelta al plan pagado).
 * - `next_renewal`: se programa para la próxima renovación.
 * - `revert_then_next_renewal`: vuelve ya al plan pagado y el destino se programa.
 * - `unknown`: no está el precio del plan de referencia.
 */
export type PlanChangeTiming = 'now' | 'next_renewal' | 'revert_then_next_renewal' | 'unknown';

export function resolvePlanChangeTiming(
    plans: BillingPlan[] | undefined,
    currentPlanCode: string | null | undefined,
    targetPlan: BillingPlan,
    pendingChange: PendingPlanChange | null | undefined
): PlanChangeTiming {
    const pendingUpgrade = pendingChange?.tipo === 'upgrade';
    const referenceCode =
        pendingChange?.tipo === 'upgrade' ? pendingChange.pla_codigo_desde : currentPlanCode;

    if (pendingUpgrade && targetPlan.pla_codigo === referenceCode) return 'now';

    const referencePrice = plans?.find((plan) => plan.pla_codigo === referenceCode)?.pla_precio;
    if (referencePrice == null) return 'unknown';
    if (targetPlan.pla_precio >= referencePrice) return 'now';
    return pendingUpgrade ? 'revert_then_next_renewal' : 'next_renewal';
}
