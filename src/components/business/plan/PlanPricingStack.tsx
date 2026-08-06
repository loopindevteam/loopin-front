'use client';

import type { BillingPlan } from '@/types/domain/billing';
import type { SubscriptionStatus } from '@/types/domain/billing';
import type { PlanContext } from '@/lib/business/plan';
import { sortPlans } from '@/lib/business/plan';
import PlanCard from './PlanCard';

interface PlanPricingStackProps {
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

function PlanCardSkeleton() {
    return (
        <div className="w-full animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="flex flex-col lg:flex-row">
                <div className="h-48 bg-gray-100 lg:h-auto lg:w-[38%]" />
                <div className="h-40 flex-1 bg-gray-50" />
            </div>
        </div>
    );
}

export default function PlanPricingStack({
    plans,
    context,
    canManageBilling,
    subscriptionStatus = null,
    subscriptionPlanCode = null,
    isLoading = false,
    isError = false,
    onRetry,
    onSubscribe,
}: PlanPricingStackProps) {
    if (isLoading) {
        return (
            <div className="flex flex-col gap-4">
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
        <div className="flex flex-col gap-4">
            {sorted.map((plan) => (
                <PlanCard
                    key={plan.pla_id}
                    variant="horizontal"
                    plan={plan}
                    context={context}
                    canManageBilling={canManageBilling}
                    isCurrent={plan.pla_codigo === context.planCode}
                    subscriptionStatus={subscriptionStatus}
                    subscriptionPlanCode={subscriptionPlanCode}
                    onSubscribe={onSubscribe}
                />
            ))}
        </div>
    );
}
