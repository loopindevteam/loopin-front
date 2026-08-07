'use client';

import type { BillingPlan } from '@/types/domain/billing';
import type { SubscriptionStatus } from '@/types/domain/billing';
import type { PlanContext } from '@/lib/business/plan';
import { sortPlans } from '@/lib/business/plan';
import PanelFeedback from '@/components/ui/PanelFeedback';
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
            <PanelFeedback
                variant="error"
                title="No pudimos cargar los planes"
                description="Revisá tu conexión e intentá de nuevo."
                action={onRetry ? { label: 'Reintentar', onClick: onRetry } : undefined}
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
