import type { BillingPlan } from '@/types/domain/billing';
import type { SubscriptionStatus } from '@/types/domain/billing';
import { FREE_PLAN_CODE } from './constants';
import { PLAN_CTA } from './planCopy';
import type { PlanCtaResolution, PlanCtaState } from './types';

export interface ResolvePlanCtaInput {
    plan: BillingPlan;
    currentPlanCode: string;
    canManageBilling?: boolean;
    subscriptionStatus?: SubscriptionStatus | null;
    subscriptionPlanCode?: string | null;
    /** Acceso efectivo de la sucursal (`context.hasPaidAccess`), no el de la última suscripción. */
    hasPaidAccess?: boolean;
    checkoutComingSoon?: boolean;
}

const BLOCKING_SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
    'active',
    'pending_checkout',
    'grace_period',
    // Bloquea contratar otra: hay que cancelarla primero (el backend responde 409).
    'paused',
];

function labelForState(state: PlanCtaState, checkoutComingSoon: boolean): string {
    switch (state) {
        case 'current':
            return PLAN_CTA.current;
        case 'included':
            return PLAN_CTA.included;
        case 'subscribe':
            return checkoutComingSoon ? PLAN_CTA.comingSoon : PLAN_CTA.subscribe;
        case 'coming_soon':
            return PLAN_CTA.comingSoon;
        case 'disabled':
            return PLAN_CTA.unavailable;
    }
}

function isBlockingSubscriptionStatus(
    status: SubscriptionStatus | null | undefined
): boolean {
    return status != null && BLOCKING_SUBSCRIPTION_STATUSES.includes(status);
}

export function resolvePlanCtaState({
    plan,
    currentPlanCode,
    canManageBilling = true,
    subscriptionStatus = null,
    subscriptionPlanCode = null,
    hasPaidAccess = false,
    checkoutComingSoon = false,
}: ResolvePlanCtaInput): PlanCtaResolution {
    const isCurrent = plan.pla_codigo === currentPlanCode;
    const isFree = plan.pla_codigo === FREE_PLAN_CODE;
    const isSubscriptionPlan =
        Boolean(subscriptionPlanCode) &&
        plan.pla_codigo === subscriptionPlanCode &&
        isBlockingSubscriptionStatus(subscriptionStatus);
    const hasBlockingSubscription = isBlockingSubscriptionStatus(subscriptionStatus);

    if (isCurrent || isSubscriptionPlan) {
        if (isFree) {
            return {
                state: 'included',
                label: PLAN_CTA.included,
                disabled: true,
            };
        }

        if (
            subscriptionStatus === 'pending_checkout' &&
            isSubscriptionPlan &&
            !isCurrent
        ) {
            return {
                state: 'current',
                label: PLAN_CTA.pendingPayment,
                disabled: true,
            };
        }

        // Pausada cuyo plan no es el que opera: el período pagado venció, o la card es el
        // destino de un upgrade sin cobrar (opera con el de origen).
        if (subscriptionStatus === 'paused' && isSubscriptionPlan && !isCurrent) {
            return {
                state: 'current',
                label: PLAN_CTA.paused,
                disabled: true,
            };
        }

        // Opera con días pagados de una cancelada y ninguna suscripción bloquea: puede volver
        // a contratar este plan antes de que venza el período. El acceso sale del contexto
        // (compliance) y no de la última suscripción, que puede ser un checkout en `error`.
        // `none` es la suscripción todavía sin cargar: con acceso pagado siempre hay una.
        if (
            isCurrent &&
            canManageBilling &&
            hasPaidAccess &&
            subscriptionStatus != null &&
            subscriptionStatus !== 'none' &&
            !hasBlockingSubscription
        ) {
            return {
                state: 'subscribe',
                label: PLAN_CTA.resubscribe,
                disabled: false,
            };
        }

        return {
            state: 'current',
            label: PLAN_CTA.current,
            disabled: true,
        };
    }

    // Free plan that is not the operating plan: don't claim "incluido"
    if (isFree) {
        return {
            state: 'disabled',
            label: PLAN_CTA.unavailable,
            disabled: true,
        };
    }

    if (!canManageBilling) {
        return {
            state: 'disabled',
            label: PLAN_CTA.subscribe,
            disabled: true,
        };
    }

    if (hasBlockingSubscription) {
        return {
            state: 'subscribe',
            label: PLAN_CTA.upgrade,
            disabled: false,
        };
    }

    const state: PlanCtaState = checkoutComingSoon ? 'coming_soon' : 'subscribe';
    return {
        state,
        label: labelForState(state, checkoutComingSoon),
        disabled: checkoutComingSoon,
    };
}
