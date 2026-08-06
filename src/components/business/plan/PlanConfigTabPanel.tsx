'use client';

import { AlertTriangle } from 'lucide-react';
import type { PlanContext } from '@/lib/business/plan';
import {
    PLAN_STATUS,
    PLAN_PROMPTS,
    findPlanByCode,
    getPlanLimitLabel,
    sortPlans,
} from '@/lib/business/plan';
import type { BillingPlan } from '@/types/domain/billing';
import PlanCard from './PlanCard';
import SubscriptionStatusPanel from './SubscriptionStatusPanel';
import PlanLimitUsagePanel from './PlanLimitUsagePanel';
import ComplianceRefreshButton from './ComplianceRefreshButton';
import { usePlanEcosystem } from './PlanEcosystemProvider';

function PlanComplianceAlerts({ context }: { context: PlanContext }) {
    return (
        <div className="space-y-2">
            {!context.isCompliant && context.exceededLimits.length > 0 ? (
                <div className="rounded-lg bg-amber-50 border border-amber-200 p-3">
                    <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5 shrink-0" />
                        <div className="text-sm text-amber-800">
                            <p className="font-medium mb-1">{PLAN_STATUS.notCompliant}</p>
                            <ul className="list-disc list-inside space-y-0.5">
                                {context.exceededLimits.map((item) => (
                                    <li key={item.limite_codigo}>
                                        {getPlanLimitLabel(item.limite_codigo)}:{' '}
                                        {item.uso_actual} / {item.limite_valor}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            ) : null}

            {context.isSuspended ? (
                <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-700">
                    {PLAN_STATUS.suspended}
                </div>
            ) : null}
        </div>
    );
}

function PlanSectionHeading({ children }: { children: string }) {
    return (
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--lp-color-text-secondary)] text-center md:text-left">
            {children}
        </h2>
    );
}

function PlanCardSkeleton() {
    return (
        <div className="w-full animate-pulse overflow-hidden rounded-2xl border border-gray-200 bg-white">
            <div className="flex flex-col lg:flex-row">
                <div className="h-40 bg-gray-100 lg:w-[38%]" />
                <div className="h-36 flex-1 bg-gray-50" />
            </div>
        </div>
    );
}

export function PlanBillingSummary() {
    const {
        context,
        plans,
        limitUsage,
        canManageBilling,
        subscriptionStatus,
        subscriptionPlanCode,
        displayPlanName,
        isLoading,
        isError,
        refetch,
        openSubscribeCheckout,
    } = usePlanEcosystem();

    if (isLoading && !context) {
        return (
            <div className="w-full space-y-3">
                <PlanSectionHeading>{PLAN_STATUS.activeHeading}</PlanSectionHeading>
                <PlanCardSkeleton />
            </div>
        );
    }

    if (isError || !context) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
                <p className="text-red-700 mb-4">No pudimos cargar tu plan.</p>
                <button
                    type="button"
                    onClick={() => void refetch()}
                    className="text-sm font-medium text-[var(--lp-color-action-primary)] underline"
                >
                    Reintentar
                </button>
            </div>
        );
    }

    const activePlan = findPlanByCode(plans, context.planCode);
    const otherPlans = sortPlans(
        plans.filter((plan) => plan.pla_codigo !== context.planCode)
    );

    return (
        <div className="w-full space-y-3">
            <PlanComplianceAlerts context={context} />

            <div className="flex flex-wrap items-center justify-between gap-3">
                <ComplianceRefreshButton />
            </div>

            <PlanLimitUsagePanel items={limitUsage} />

            {canManageBilling ? (
                <SubscriptionStatusPanel
                    showCancel
                    operatingPlanName={displayPlanName ?? context.planName}
                />
            ) : null}

            <section className="space-y-4">
                <PlanSectionHeading>{`${PLAN_STATUS.activeHeading}:`}</PlanSectionHeading>
                {activePlan ? (
                    <PlanCard
                        variant="horizontal"
                        plan={activePlan}
                        context={context}
                        canManageBilling={canManageBilling}
                        isCurrent
                        subscriptionStatus={subscriptionStatus}
                        subscriptionPlanCode={subscriptionPlanCode}
                        expandDescription
                        onSubscribe={openSubscribeCheckout}
                    />
                ) : (
                    <div className="mx-auto w-full max-w-md rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-6">
                        <p className="text-lg font-semibold text-[var(--lp-color-text)]">
                            {displayPlanName ?? context.planName}
                        </p>
                        <p className="mt-1 text-sm text-[var(--lp-color-text-secondary)]">
                            {context.isFreePlan
                                ? PLAN_STATUS.freeIncluded
                                : PLAN_STATUS.activeSubscription}
                        </p>
                    </div>
                )}
            </section>

            {otherPlans.length > 0 ? (
                <section className="space-y-4">
                    <PlanSectionHeading>{PLAN_STATUS.upgradeHeading}</PlanSectionHeading>
                    <div className="flex flex-col gap-4">
                        {otherPlans.map((plan) => (
                            <PlanCard
                                key={plan.pla_id}
                                variant="horizontal"
                                plan={plan}
                                context={context}
                                canManageBilling={canManageBilling}
                                isCurrent={false}
                                subscriptionStatus={subscriptionStatus}
                                subscriptionPlanCode={subscriptionPlanCode}
                                expandDescription
                                onSubscribe={openSubscribeCheckout}
                            />
                        ))}
                    </div>
                    <p className="text-xs text-center md:text-left text-gray-500 pt-2">
                        {PLAN_PROMPTS.mpFooter}
                    </p>
                </section>
            ) : null}
        </div>
    );
}
