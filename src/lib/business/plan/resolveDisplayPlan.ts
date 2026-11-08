import { FREE_PLAN_CODE } from './constants';
import type { PlanContext } from './buildPlanContext';
import type { Subscription } from '@/types/domain/billing';

/** `cancelled` y `paused` cuentan mientras tengan `has_access` (período ya pagado vigente). */
const PAID_DISPLAY_STATUSES = new Set(['active', 'grace_period', 'cancelled', 'paused']);

export interface DisplayPlan {
    planCode: string;
    planName: string;
    fromSubscription: boolean;
}

/**
 * Plan a mostrar en UI: prioriza suscripción MP activa/grace si compliance
 * todavía no reflejó el plan pago (cache desfasado).
 */
export function resolveDisplayPlan(
    context: PlanContext | null | undefined,
    subscription: Subscription | null | undefined
): DisplayPlan | null {
    const status = subscription?.status;
    const fromPaidSubscription =
        status != null &&
        PAID_DISPLAY_STATUSES.has(status) &&
        Boolean(subscription?.pla_codigo) &&
        Boolean(subscription?.has_access);

    if (fromPaidSubscription && subscription?.pla_codigo) {
        // Una pausada con un upgrade sin cobrar opera con el plan de origen (lo pagado),
        // igual que el plan efectivo del backend.
        const pendingChange = subscription.cambio_plan_pendiente;
        if (status === 'paused' && pendingChange?.tipo === 'upgrade') {
            return {
                planCode: pendingChange.pla_codigo_desde,
                planName: pendingChange.plan_desde,
                fromSubscription: true,
            };
        }
        return {
            planCode: subscription.pla_codigo,
            planName: subscription.plan?.trim() || subscription.pla_codigo,
            fromSubscription: true,
        };
    }

    if (!context?.planCode) return null;

    return {
        planCode: context.planCode,
        planName: context.planName || context.planCode,
        fromSubscription: false,
    };
}

export function applyDisplayPlanToContext(
    context: PlanContext,
    display: DisplayPlan | null
): PlanContext {
    if (!display || display.planCode === context.planCode) {
        return context;
    }

    return {
        ...context,
        planCode: display.planCode,
        planName: display.planName,
        isFreePlan: display.planCode === FREE_PLAN_CODE,
        hasPaidAccess: display.fromSubscription ? true : context.hasPaidAccess,
        source: display.fromSubscription ? 'subscription' : context.source,
    };
}
