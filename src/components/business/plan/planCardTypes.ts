import type { BillingPlan } from '@/types/domain/billing';
import type { SubscriptionStatus } from '@/types/domain/billing';
import type { PlanContext } from '@/lib/business/plan';

export type PlanCardVariant = 'vertical' | 'horizontal';

export interface PlanCardBaseProps {
    plan: BillingPlan;
    context: PlanContext;
    canManageBilling: boolean;
    isCurrent: boolean;
    subscriptionStatus?: SubscriptionStatus | null;
    subscriptionPlanCode?: string | null;
    onSubscribe?: (plan: BillingPlan) => void;
    expandDescription?: boolean;
    /** Landing / marketing: fuerza CTA habilitado con este label (ignora billing). */
    marketingCtaLabel?: string;
}

export interface PlanCardProps extends PlanCardBaseProps {
    variant?: PlanCardVariant;
}
