'use client';

import type { BillingPlan } from '@/types/domain/billing';
import type { SubscriptionStatus } from '@/types/domain/billing';
import type { PlanContext } from '@/lib/business/plan';
import { sortPlans } from '@/lib/business/plan';
import PlanCard from './PlanCard';

interface PlanPricingGridProps {
    plans: BillingPlan[];
    context: PlanContext;
    canManageBilling: boolean;
    subscriptionStatus?: SubscriptionStatus | null;
    subscriptionPlanCode?: string | null;
    isLoading?: boolean;
    isError?: boolean;
    onRetry?: () => void;
    onSubscribe?: (plan: BillingPlan) => void;
}

const PLAN_GRID_CLASS =
    'grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 items-stretch';

function PlanCardSkeleton() {
    return (
        <div className="h-[28rem] w-full min-w-0 animate-pulse rounded-2xl border border-gray-200 bg-white p-4" />
    );
}

export default function PlanPricingGrid({
    plans,
    context,
    canManageBilling,
    subscriptionStatus = null,
    subscriptionPlanCode = null,
    isLoading = false,
    isError = false,
    onRetry,
    onSubscribe,
}: PlanPricingGridProps) {
    if (isLoading) {
        return (
            <div className={PLAN_GRID_CLASS}>
                <PlanCardSkeleton />
                <PlanCardSkeleton />
                <PlanCardSkeleton />
                <PlanCardSkeleton />
            </div>
        );
    }

    if (isError) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
                <p className="text-red-700 mb-4">No pudimos cargar los planes.</p>
                {onRetry ? (
                    <button
                        type="button"
                        onClick={onRetry}
                        className="text-sm font-medium text-[var(--lp-color-action-primary)] underline"
                    >
                        Reintentar
                    </button>
                ) : null}
            </div>
        );
    }

    if (plans.length === 0) {
        return (
            <div className="rounded-lg border border-gray-200 bg-white p-8 text-center text-gray-500">
                No hay planes disponibles en este momento.
            </div>
        );
    }

    const sorted = sortPlans(plans);

    return (
        <div className={PLAN_GRID_CLASS}>
            {sorted.map((plan) => (
                <div key={plan.pla_id} className="w-full min-w-0">
                    <PlanCard
                        variant="vertical"
                        plan={plan}
                        context={context}
                        canManageBilling={canManageBilling}
                        isCurrent={plan.pla_codigo === context.planCode}
                        subscriptionStatus={subscriptionStatus}
                        subscriptionPlanCode={subscriptionPlanCode}
                        onSubscribe={onSubscribe}
                    />
                </div>
            ))}
        </div>
    );
}
