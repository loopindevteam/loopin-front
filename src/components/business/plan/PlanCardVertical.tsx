'use client';

import { formatPlanPriceParts } from '@/lib/business/plan';
import type { PlanCardBaseProps } from './planCardTypes';
import PlanCtaButton from './PlanCtaButton';
import PlanLimitList from './PlanLimitList';
import { usePlanCardPresentation } from './usePlanCardPresentation';

export default function PlanCardVertical({
    plan,
    context,
    canManageBilling,
    isCurrent,
    subscriptionStatus = null,
    subscriptionPlanCode = null,
    onSubscribe,
    expandDescription = false,
}: PlanCardBaseProps) {
    const { cta, showCurrentBadge, badgeLabel } = usePlanCardPresentation({
        plan,
        context,
        canManageBilling,
        isCurrent,
        subscriptionStatus,
        subscriptionPlanCode,
    });

    const { amount, suffix } = formatPlanPriceParts(plan);

    return (
        <article
            className={`flex h-full flex-col rounded-2xl border bg-white p-3 shadow-sm transition-shadow sm:p-4 ${
                showCurrentBadge
                    ? 'border-[var(--violet)] shadow-md ring-1 ring-[var(--violet)]'
                    : 'border-gray-200 hover:border-[var(--violet-200)] hover:shadow-md'
            }`}
        >
            <div
                className={`mb-4 rounded-xl p-4 ${
                    showCurrentBadge ? 'bg-[var(--violet-50)]' : 'bg-gray-50'
                }`}
            >
                <div className="mb-3 flex items-start justify-between gap-2">
                    <span className="inline-flex rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-[var(--violet)] shadow-sm">
                        {plan.pla_nombre}
                    </span>
                    {showCurrentBadge ? (
                        <span className="shrink-0 rounded-full bg-[var(--violet)] px-2 py-0.5 text-[10px] font-medium text-white">
                            {badgeLabel}
                        </span>
                    ) : null}
                </div>
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                    <span className="text-2xl font-bold text-[var(--violet)] sm:text-3xl">
                        {amount}
                    </span>
                    {suffix ? (
                        <span className="text-sm font-medium text-gray-500">{suffix}</span>
                    ) : null}
                </div>
            </div>

            {plan.pla_descripcion ? (
                <p
                    className={`mb-4 text-sm text-gray-600 ${
                        expandDescription ? '' : 'line-clamp-2'
                    }`}
                >
                    {plan.pla_descripcion}
                </p>
            ) : (
                <div className="mb-4" />
            )}

            <div className="mb-4">
                <PlanCtaButton
                    cta={cta}
                    onSubscribe={() => onSubscribe?.(plan)}
                    rounded="full"
                />
            </div>

            <div className="mt-auto border-t border-gray-100 pt-4">
                <PlanLimitList limits={plan.limites} compact />
            </div>
        </article>
    );
}
