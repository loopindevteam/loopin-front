'use client';

import { PLAN_UI, PREMIUM_PLAN_CODE, formatPlanPriceParts } from '@/lib/business/plan';
import type { PlanCardBaseProps } from './planCardTypes';
import PlanCtaButton from './PlanCtaButton';
import PlanLimitList from './PlanLimitList';
import { usePlanCardPresentation } from './usePlanCardPresentation';
import { StatusBadge } from '@/components/ui/StatusBadge';

export default function PlanCardHorizontal({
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

    const panelClass = inverted ? 'bg-[var(--lp-color-text)] text-white' : 'bg-[var(--lp-color-surface)]';

    return (
        <article
            className={`overflow-hidden rounded-[var(--lp-radius-lg)] border bg-[var(--lp-color-surface)] shadow-sm transition-shadow ${articleClass}`}
        >
            <div className="flex flex-col lg:flex-row lg:items-stretch">
                <div
                    className={`flex flex-col p-5 sm:p-6 lg:w-[38%] lg:shrink-0 lg:p-8 ${panelClass}`}
                >
                    <div className="mb-4 flex flex-wrap items-center gap-2">
                        <h3
                            className={`text-lg font-semibold ${
                                inverted ? 'text-white' : 'text-[var(--lp-color-text)]'
                            }`}
                        >
                            {plan.pla_nombre}
                        </h3>
                        {isApplied ? (
                            <StatusBadge tone={inverted ? 'onBrandSuccess' : 'success'}>
                                {badgeLabel}
                            </StatusBadge>
                        ) : null}
                    </div>

                    <div className="mb-3 flex flex-wrap items-baseline gap-x-2">
                        <span
                            className={`text-3xl font-bold sm:text-4xl ${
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

                    {plan.pla_descripcion ? (
                        <p
                            className={`mb-6 text-sm leading-relaxed ${
                                inverted
                                    ? 'text-white/85'
                                    : 'text-[var(--lp-color-text-secondary)]'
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
                            invertedSurface={inverted}
                        />
                    </div>
                </div>

                <div className="border-t border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-5 sm:p-6 lg:flex-1 lg:border-l lg:border-t-0 lg:p-8">
                    <h4 className="mb-4 text-sm font-semibold text-[var(--lp-color-text)]">
                        {PLAN_UI.featuresHeading}
                    </h4>
                    <PlanLimitList limits={plan.limites} compact layout="grid" />
                </div>
            </div>
        </article>
    );
}
