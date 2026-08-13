'use client';

import { PREMIUM_PLAN_CODE, formatPlanPriceParts } from '@/lib/business/plan';
import type { PlanCardBaseProps } from './planCardTypes';
import PlanCtaButton from './PlanCtaButton';
import PlanLimitList from './PlanLimitList';
import { usePlanCardPresentation } from './usePlanCardPresentation';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function PlanCardVertical({
    plan,
    context,
    canManageBilling,
    isCurrent,
    subscriptionStatus = null,
    subscriptionPlanCode = null,
    onSubscribe,
    expandDescription = false,
    marketingCtaLabel,
}: PlanCardBaseProps) {
    const { cta, showCurrentBadge, badgeLabel } = usePlanCardPresentation({
        plan,
        context,
        canManageBilling,
        isCurrent,
        subscriptionStatus,
        subscriptionPlanCode,
        marketingCtaLabel,
    });

    const { amount, suffix } = formatPlanPriceParts(plan);
    const isPremium = plan.pla_codigo === PREMIUM_PLAN_CODE;
    const isApplied = showCurrentBadge;
    const inverted = isPremium;

    const articleClass = isApplied
        ? 'border-[var(--lp-color-success-border)] shadow-md ring-1 ring-[var(--lp-color-success)]/30'
        : isPremium
          ? 'border-[var(--lp-color-text)]/20 shadow-md ring-1 ring-[var(--lp-color-text)]/10'
          : 'border-[var(--lp-color-border)] hover:border-[var(--lp-color-text)]/25 hover:shadow-md';

    const headerClass = inverted
        ? 'bg-[var(--lp-color-text)] text-white'
        : isApplied
          ? 'bg-[var(--lp-color-success-surface)]'
          : 'bg-[var(--lp-color-surface-subtle)]';

    return (
        <article
            className={`flex h-full flex-col rounded-[var(--lp-radius-lg)] border bg-[var(--lp-color-surface)] p-3 shadow-sm transition-shadow sm:p-4 ${articleClass}`}
        >
            <div className={`mb-4 rounded-[var(--lp-radius-md)] p-4 ${headerClass}`}>
                <div className="mb-3 flex items-start justify-between gap-2">
                    <span
                        className={`inline-flex rounded-[var(--lp-radius-md)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide ${
                            inverted
                                ? 'bg-white/15 text-white'
                                : 'bg-[var(--lp-color-surface)] text-[var(--lp-color-text)]'
                        }`}
                    >
                        {plan.pla_nombre}
                    </span>
                    {isApplied ? (
                        <StatusBadge tone={inverted ? 'onBrandSuccess' : 'success'}>
                            {badgeLabel}
                        </StatusBadge>
                    ) : null}
                </div>
                <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                    <span
                        className={`text-2xl font-bold sm:text-3xl ${
                            inverted ? 'text-white' : 'text-[var(--lp-color-text)]'
                        }`}
                    >
                        {amount}
                    </span>
                    {suffix ? (
                        <span
                            className={`text-sm font-medium ${
                                inverted
                                    ? 'text-white/80'
                                    : 'text-[var(--lp-color-text-secondary)]'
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
                    invertedSurface={inverted}
                />
            </div>

            <div className="mt-auto border-t border-[var(--lp-color-border)] pt-4">
                <PlanLimitList limits={plan.limites} compact />
            </div>
        </article>
    );
}
