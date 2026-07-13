import type { BillingPlan } from '@/types/domain/billing';

export function findPlanByCode(
    plans: BillingPlan[],
    planCode: string | null | undefined
): BillingPlan | undefined {
    if (!planCode) return undefined;
    return plans.find((plan) => plan.pla_codigo === planCode);
}
