'use client';

import { Check } from 'lucide-react';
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
    }).slice(0, 5);
}

function PlanCardBody({
    plan,
    featured,
    onSelectPlan,
}: {
    plan: BillingPlan;
    featured: boolean;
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

    return (
        <>
            <h3 className="text-lg font-semibold tracking-tight">
                {plan.pla_nombre}
            </h3>

            <div className="mt-4 flex flex-wrap items-baseline gap-x-1.5 gap-y-0">
                <span className="text-4xl font-bold tracking-tight">{amount}</span>
                {suffix ? (
                    <span className="text-sm text-white/60">
                        / {suffix.replace(/^por /, '')}
                    </span>
                ) : null}
            </div>

            <p className="mt-3 min-h-[2.5rem] text-sm leading-relaxed text-white/65">
                {plan.pla_descripcion ||
                    'Pensado para comercios que quieren fidelizar clientes.'}
            </p>

            <button
                type="button"
                onClick={handleSelect}
                className={`
                    mt-6 w-full rounded-xl px-4 py-2.5 text-sm font-semibold
                    transition-colors duration-200
                    ${
                        featured
                            ? 'bg-white text-[var(--lp-brand-950)] hover:bg-white/90'
                            : 'border border-white/25 bg-transparent text-white hover:bg-white/10'
                    }
                `}
            >
                {marketingLabelFor(plan)}
            </button>

            <p className="mt-2 text-center text-xs text-white/45">{billingHint}</p>

            <ul className="mt-6 flex flex-col gap-2.5 border-t border-white/10 pt-5">
                {features.map((f) => (
                    <li
                        key={f.label}
                        className="flex items-start gap-2 text-sm text-white/75"
                    >
                        <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-white"
                            strokeWidth={2.5}
                            aria-hidden
                        />
                        <span>
                            <span className="text-white/90">{f.value}</span>
                            {' · '}
                            {f.label}
                        </span>
                    </li>
                ))}
            </ul>
        </>
    );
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
                const featured = plan.pla_codigo === featuredCodigo;
                const shellClass = fiveUp
                    ? [
                          'min-w-0 w-full',
                          'lg:col-span-2',
                          // Segunda fila centrada: Experto (idx 3) + Empresa (idx 4)
                          index === 3 ? 'lg:col-start-2' : '',
                      ]
                          .filter(Boolean)
                          .join(' ')
                    : 'min-w-0 w-full';

                if (featured) {
                    return (
                        <div
                            key={plan.pla_id}
                            className={`relative z-[1] scale-[1.02] overflow-hidden rounded-2xl p-[2px] shadow-[0_0_48px_-8px_rgba(91,33,182,0.55)] ${shellClass}`}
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
                                    featured
                                    onSelectPlan={onSelectPlan}
                                />
                            </article>
                        </div>
                    );
                }

                return (
                    <article
                        key={plan.pla_id}
                        className={`relative flex h-full flex-col rounded-2xl border border-white/10 bg-[#0c0c0e] p-6 text-left text-white transition-colors duration-300 hover:border-white/20 ${shellClass}`}
                    >
                        <PlanCardBody
                            plan={plan}
                            featured={false}
                            onSelectPlan={onSelectPlan}
                        />
                    </article>
                );
            })}
        </div>
    );
}


