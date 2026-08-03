'use client';

import { PREMIUM_PLAN_CODE, formatPlanPriceParts } from '@/lib/business/plan';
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
    const isPremium = plan.pla_codigo === PREMIUM_PLAN_CODE;
    const isApplied = showCurrentBadge;
    const inverted = isPremium;

    const articleClass = isApplied
        ? 'border-emerald-500 shadow-md ring-1 ring-emerald-500/40'
        : isPremium
          ? 'border-zinc-800 shadow-md ring-1 ring-zinc-900/20'
          : 'border-[var(--lp-color-border)] hover:border-[var(--violet-200)] hover:shadow-md';

    const headerClass = inverted
        ? 'bg-zinc-950 text-white'
        : isApplied
          ? 'bg-emerald-50'
          : 'bg-[var(--lp-color-surface-subtle)]';

    return (
        <article
            className={`flex h-full flex-col rounded-[var(--lp-radius-lg)] border bg-[var(--lp-color-surface)] p-3 shadow-sm transition-shadow sm:p-4 ${articleClass}`}
        >
            <div className={`mb-4 rounded-xl p-4 ${headerClass}`}>
                <div className="mb-3 flex items-start justify-between gap-2">
                    <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide shadow-sm ${
                            inverted
                                ? 'bg-white/15 text-white'
                                : 'bg-white text-[var(--violet)]'
                        }`}
                    >
                        {plan.pla_nombre}
                    </span>
                    {isApplied ? (
                        <span className="shrink-0 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-medium text-white">
                            {badgeLabel}
                        </span>
                    ) : null}
                </div>
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                    <span
                        className={`text-2xl font-bold sm:text-3xl ${
                            inverted ? 'text-white' : 'text-[var(--violet)]'
                        }`}
                    >
                        {amount}
                    </span>
                    {suffix ? (
                        <span
                            className={`text-sm font-medium ${
                                inverted ? 'text-white/80' : 'text-[var(--lp-color-text-secondary)]'
                            }`}
                        >
                            {suffix}
                        </span>
                    ) : null}
                </div>
            </div>

            {plan.pla_descripcion ? (
                <p
                    className={`mb-4 text-sm text-[var(--lp-color-text-secondary)] ${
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

            <div className="mt-auto border-t border-[var(--lp-color-border)] pt-4">
                <PlanLimitList limits={plan.limites} compact />
            </div>
        </article>
    );
}
