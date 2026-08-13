'use client';

import { Check, Minus } from 'lucide-react';
import type { BillingPlan } from '@/types/domain/billing';
import {
    FREE_PLAN_CODE,
    PLAN_BILLING_HINT,
    PLAN_CTA,
    PLAN_LIMIT_CODES,
    PLAN_LIMIT_LABELS,
    PREMIUM_PLAN_CODE,
    formatPlanLimit,
    formatPlanPriceParts,
    isCustomPricedPlan,
    openEnterprisePlanContact,
    sortPlans,
} from '@/lib/business/plan';

export interface LandingPricingRowProps {
    plans: BillingPlan[];
    onSelectPlan: () => void;
}

type PlanVisualTone = 'featured' | 'enterprise' | 'ghost';

function resolveFeaturedCodigo(plans: BillingPlan[]): string | null {
    const catalog = plans.filter(
        (p) => p.pla_codigo !== FREE_PLAN_CODE && p.pla_codigo !== PREMIUM_PLAN_CODE
    );
    const pro = catalog.find((p) => p.pla_codigo === 'loopin_plan_pro');
    if (pro) return pro.pla_codigo;
    if (catalog.length >= 2) {
        return catalog[Math.floor((catalog.length - 1) / 2)]?.pla_codigo ?? null;
    }
    return catalog[0]?.pla_codigo ?? null;
}

function resolveTone(plan: BillingPlan, featuredCodigo: string | null): PlanVisualTone {
    if (plan.pla_codigo === featuredCodigo) return 'featured';
    if (plan.pla_codigo === PREMIUM_PLAN_CODE) return 'enterprise';
    return 'ghost';
}

function marketingLabelFor(plan: BillingPlan): string {
    if (plan.pla_codigo === FREE_PLAN_CODE) return 'Empezar gratis';
    if (isCustomPricedPlan(plan)) return PLAN_CTA.contact;
    return 'Elegir plan';
}

function billingHintFor(plan: BillingPlan): string {
    if (isCustomPricedPlan(plan)) return PLAN_BILLING_HINT.custom;
    if (plan.pla_precio === 0 || plan.pla_codigo === FREE_PLAN_CODE) {
        return PLAN_BILLING_HINT.free;
    }
    return PLAN_BILLING_HINT.paid;
}

function limitLines(plan: BillingPlan): { label: string; value: string }[] {
    return PLAN_LIMIT_CODES.flatMap((code) => {
        const raw = plan.limites[code];
        if (raw === undefined) return [];
        return [
            {
                label: PLAN_LIMIT_LABELS[code],
                value: formatPlanLimit(raw),
            },
        ];
    });
}

function PlanCardBody({
    plan,
    tone,
    onSelectPlan,
}: {
    plan: BillingPlan;
    tone: PlanVisualTone;
    onSelectPlan: () => void;
}) {
    const { amount, suffix } = formatPlanPriceParts(plan);
    const features = limitLines(plan);
    const billingHint = billingHintFor(plan);

    const handleSelect = () => {
        if (isCustomPricedPlan(plan)) {
            openEnterprisePlanContact();
            return;
        }
        onSelectPlan();
    };

    const ctaClass =
        tone === 'featured'
            ? 'bg-white text-[var(--lp-brand-950)] hover:bg-white/90'
            : tone === 'enterprise'
              ? 'border border-white/30 bg-white text-[var(--lp-color-text)] hover:bg-white/90'
              : 'border border-white/30 bg-white/10 text-white hover:bg-white/20';

    return (
        <>
            <h3 className="text-lg font-semibold tracking-tight">{plan.pla_nombre}</h3>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                <span className="text-4xl font-bold tracking-tight">{amount}</span>
                {suffix ? (
                    <span className="text-sm text-white/60">
                        / {suffix.replace(/^por /, '')}
                    </span>
                ) : null}
            </div>

            <p className="mt-3 min-h-10 text-sm leading-relaxed text-white/65">
                {plan.pla_descripcion ||
                    'Pensado para comercios que quieren fidelizar clientes.'}
            </p>

            <button
                type="button"
                onClick={handleSelect}
                className={`mt-6 w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 ${ctaClass}`}
            >
                {marketingLabelFor(plan)}
            </button>

            <p className="mt-2 text-center text-xs text-white/45">{billingHint}</p>

            <ul className="mt-6 flex flex-col gap-2.5 border-t border-white/10 pt-5">
                {features.map((f) => {
                    const notIncluded = f.value === 'No incluido';
                    const Icon = notIncluded ? Minus : Check;
                    return (
                        <li
                            key={f.label}
                            className={`flex items-start gap-2 text-sm ${
                                notIncluded ? 'text-white/45' : 'text-white/75'
                            }`}
                        >
                            <Icon
                                className={`mt-0.5 h-4 w-4 shrink-0 ${
                                    notIncluded ? 'text-white/40' : 'text-white'
                                }`}
                                strokeWidth={2.5}
                                aria-hidden
                            />
                            <span>
                                <span
                                    className={
                                        notIncluded ? 'text-white/50' : 'text-white/90'
                                    }
                                >
                                    {f.value}
                                </span>
                                {' · '}
                                {f.label}
                            </span>
                        </li>
                    );
                })}
            </ul>
        </>
    );
}

function shellClassForTone(tone: PlanVisualTone, layoutClass: string): string {
    if (tone === 'featured') {
        return `relative z-[1] scale-[1.02] overflow-hidden rounded-2xl p-[2px] shadow-[0_0_48px_-8px_rgba(91,33,182,0.55)] ${layoutClass}`;
    }
    if (tone === 'enterprise') {
        return `relative flex h-full flex-col rounded-2xl border border-white/15 bg-[#0c0c0e] p-6 text-left text-white shadow-[0_12px_40px_-16px_rgba(0,0,0,0.55)] transition-colors duration-300 hover:border-white/25 ${layoutClass}`;
    }
    // ghost / tint
    return `relative flex h-full flex-col rounded-2xl border border-white/20 bg-white/10 p-6 text-left text-white backdrop-blur-sm transition-colors duration-300 hover:border-white/35 hover:bg-white/15 ${layoutClass}`;
}

export default function LandingPricingRow({
    plans,
    onSelectPlan,
}: LandingPricingRowProps) {
    const sorted = sortPlans(plans);
    const featuredCodigo = resolveFeaturedCodigo(sorted);
    const total = sorted.length;
    const fiveUp = total === 5;

    return (
        <div
            className={
                fiveUp
                    ? 'grid w-full grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-6'
                    : 'grid w-full grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
            }
        >
            {sorted.map((plan, index) => {
                const tone = resolveTone(plan, featuredCodigo);
                const layoutClass = fiveUp
                    ? [
                          'min-w-0 w-full',
                          'lg:col-span-2',
                          index === 3 ? 'lg:col-start-2' : '',
                      ]
                          .filter(Boolean)
                          .join(' ')
                    : 'min-w-0 w-full';

                if (tone === 'featured') {
                    return (
                        <div
                            key={plan.pla_id}
                            className={shellClassForTone(tone, layoutClass)}
                        >
                            <div
                                className="pointer-events-none absolute inset-[-40%] animate-[spin_4s_linear_infinite]"
                                style={{
                                    background:
                                        'conic-gradient(from 0deg, transparent 0%, rgba(255,255,255,0.95) 8%, transparent 22%, transparent 50%, rgba(255,200,220,0.7) 58%, transparent 72%)',
                                }}
                                aria-hidden
                            />
                            <article
                                className="relative flex h-full flex-col overflow-hidden rounded-[14px] border border-transparent p-6 text-left text-white"
                                style={{ background: 'var(--lp-gradient-brand)' }}
                            >
                                <PlanCardBody
                                    plan={plan}
                                    tone={tone}
                                    onSelectPlan={onSelectPlan}
                                />
                            </article>
                        </div>
                    );
                }

                return (
                    <article
                        key={plan.pla_id}
                        className={shellClassForTone(tone, layoutClass)}
                    >
                        <PlanCardBody
                            plan={plan}
                            tone={tone}
                            onSelectPlan={onSelectPlan}
                        />
                    </article>
                );
            })}
        </div>
    );
}
