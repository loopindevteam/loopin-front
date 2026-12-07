'use client';

import type { BillingPlan } from '@/types/domain/billing';
import type { SubscriptionStatus } from '@/types/domain/billing';
import type { PlanContext } from '@/lib/business/plan';
import { sortPlans } from '@/lib/business/plan';
import PanelFeedback from '@/components/ui/PanelFeedback';
import QueryErrorState from '@/components/ui/QueryErrorState';
import { CreditCard } from 'lucide-react';
import PlanCard from './PlanCard';

interface PlanPricingGridProps {
    plans: BillingPlan[];
    context: PlanContext;
    canManageBilling: boolean;
    subscriptionStatus?: SubscriptionStatus | null;
    subscriptionPlanCode?: string | null;
    isLoading?: boolean;
    isError?: boolean;
    /** Error de la query, para mostrar el motivo. */
    error?: unknown;
    onRetry?: () => void;
    onSubscribe?: (plan: BillingPlan) => void;
}

const PLAN_GRID_CLASS =
    'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-stretch';

function planShellClass(index: number, total: number): string {
    if (total !== 5) {
        return total === 4
            ? 'min-w-0 w-full lg:col-span-3'
            : 'min-w-0 w-full lg:col-span-2';
    }
    return [
        'min-w-0 w-full lg:col-span-2',
        index === 3 ? 'lg:col-start-2' : '',
    ]
        .filter(Boolean)
        .join(' ');
}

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
    error,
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
            <QueryErrorState
                title="No pudimos cargar los planes"
                error={error}
                onRetry={onRetry}
            />
        );
    }

    if (plans.length === 0) {
        return (
            <PanelFeedback
                variant="empty"
                icon={CreditCard}
                title="No hay planes disponibles"
                description="En este momento no hay planes para mostrar."
            />
        );
    }

    const sorted = sortPlans(plans);

    return (
        <div className={PLAN_GRID_CLASS}>
            {sorted.map((plan, index) => (
                <div
                    key={plan.pla_id}
                    className={planShellClass(index, sorted.length)}
                >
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
