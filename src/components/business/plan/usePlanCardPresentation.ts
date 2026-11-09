import type { SubscriptionStatus } from '@/types/domain/billing';
import type { BillingPlan } from '@/types/domain/billing';
import type { PlanContext } from '@/lib/business/plan';
import {
    FREE_PLAN_CODE,
    PLAN_CTA,
    resolvePlanCtaState,
} from '@/lib/business/plan';

interface UsePlanCardPresentationArgs {
    plan: BillingPlan;
    context: PlanContext;
    canManageBilling: boolean;
    isCurrent: boolean;
    subscriptionStatus?: SubscriptionStatus | null;
    subscriptionPlanCode?: string | null;
    marketingCtaLabel?: string;
}

export function usePlanCardPresentation({
    plan,
    context,
    canManageBilling,
    isCurrent,
    subscriptionStatus = null,
    subscriptionPlanCode = null,
    marketingCtaLabel,
}: UsePlanCardPresentationArgs) {
    const isFree = plan.pla_codigo === FREE_PLAN_CODE;

    if (marketingCtaLabel) {
        return {
            cta: {
                state: 'subscribe' as const,
                label: marketingCtaLabel,
                disabled: false,
            },
            showCurrentBadge: false,
            badgeLabel: PLAN_CTA.current,
            isFree,
        };
    }

    const cta = resolvePlanCtaState({
        plan,
        currentPlanCode: context.planCode,
        canManageBilling,
        subscriptionStatus,
        subscriptionPlanCode,
        hasPaidAccess: context.hasPaidAccess,
    });

    const showCurrentBadge =
        isCurrent ||
        (subscriptionPlanCode === plan.pla_codigo &&
            (subscriptionStatus === 'active' ||
                subscriptionStatus === 'grace_period' ||
                subscriptionStatus === 'pending_checkout'));

    const badgeLabel = isFree
        ? isCurrent
            ? PLAN_CTA.included
            : PLAN_CTA.unavailable
        : subscriptionStatus === 'pending_checkout' &&
            subscriptionPlanCode === plan.pla_codigo &&
            !isCurrent
          ? PLAN_CTA.pendingPayment
          : PLAN_CTA.current;

    return { cta, showCurrentBadge, badgeLabel, isFree };
}
