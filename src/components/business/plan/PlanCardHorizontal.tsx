'use client';

import { PLAN_UI, formatPlanPriceParts } from '@/lib/business/plan';
import type { PlanCardBaseProps } from './planCardTypes';
import PlanCtaButton from './PlanCtaButton';
import PlanLimitList from './PlanLimitList';
import { usePlanCardPresentation } from './usePlanCardPresentation';

export default function PlanCardHorizontal({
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
    const highlighted = showCurrentBadge;

    return (
        <article
            className={`overflow-hidden rounded-2xl border bg-white shadow-sm transition-shadow ${
                highlighted
                    ? 'border-[var(--violet)] shadow-md ring-1 ring-[var(--violet)]'
                    : 'border-gray-200 hover:border-[var(--violet-200)] hover:shadow-md'
            }`}
        >
            <div className="flex flex-col lg:flex-row lg:items-stretch">
                <div
                    className={`flex flex-col p-5 sm:p-6 lg:w-[38%] lg:shrink-0 lg:p-8 ${
                        highlighted
                            ? 'bg-[var(--violet)] text-white'
                            : 'bg-white'
                    }`}
                >
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <h3
                            className={`text-lg font-semibold ${
                                highlighted ? 'text-white' : 'text-[var(--violet)]'
                            }`}
                        >
                            {plan.pla_nombre}
                        </h3>
                        {showCurrentBadge ? (
                            <span
                                className={`rounded-full px-2.5 py-0.5 text-[10px] font-medium ${
                                    highlighted
                                        ? 'bg-white/20 text-white'
                                        : 'bg-[var(--violet)] text-white'
                                }`}
                            >
                                {badgeLabel}
                            </span>
                        ) : null}
                    </div>

                    <div className="mb-3 flex flex-wrap items-baseline gap-x-2">
                        <span
                            className={`text-3xl font-bold sm:text-4xl ${
                                highlighted ? 'text-white' : 'text-[var(--violet)]'
                            }`}
                        >
                            {amount}
                        </span>
                        {suffix ? (
                            <span
                                className={`text-sm font-medium ${
                                    highlighted ? 'text-white/80' : 'text-gray-500'
                                }`}
                            >
                                {suffix}
                            </span>
                        ) : null}
                    </div>

                    {plan.pla_descripcion ? (
                        <p
                            className={`mb-6 text-sm leading-relaxed ${
                                highlighted ? 'text-white/85' : 'text-gray-600'
                            } ${expandDescription ? '' : 'line-clamp-3'}`}
                        >
                            {plan.pla_descripcion}
                        </p>
                    ) : (
                        <div className="mb-6 flex-1" />
                    )}

                    <div className="mt-auto lg:max-w-xs">
                        <PlanCtaButton
                            cta={cta}
                            onSubscribe={() => onSubscribe?.(plan)}
                            rounded="full"
                            buttonVariant={highlighted ? 'light' : undefined}
                        />
                    </div>
                </div>

                <div className="border-t border-gray-100 bg-gray-50 p-5 sm:p-6 lg:flex-1 lg:border-l lg:border-t-0 lg:p-8">
                    <h4 className="mb-4 text-sm font-semibold text-[var(--violet)]">
                        {PLAN_UI.featuresHeading}
                    </h4>
                    <PlanLimitList limits={plan.limites} compact layout="grid" />
                </div>
            </div>
        </article>
    );
}
