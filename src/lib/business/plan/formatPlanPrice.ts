import type { BillingPlan } from '@/types/domain/billing';
import { FREE_PLAN_CODE, PREMIUM_PLAN_CODE } from './constants';
import { PLAN_PRICE } from './planCopy';

const FREQUENCY_LABELS: Record<string, string> = {
    days: 'día',
    months: 'mes',
    years: 'año',
};

type PlanPriceInput = Pick<
    BillingPlan,
    'pla_codigo' | 'pla_precio' | 'pla_moneda' | 'pla_frecuencia' | 'pla_frecuencia_tipo'
>;

function formatCurrency(amount: number, currency: string): string {
    try {
        return new Intl.NumberFormat('es-AR', {
            style: 'currency',
            currency,
            minimumFractionDigits: 0,
            maximumFractionDigits: 2,
        }).format(amount);
    } catch {
        return `$${amount.toLocaleString('es-AR')}`;
    }
}

function frequencyLabel(
    plan: Pick<BillingPlan, 'pla_frecuencia' | 'pla_frecuencia_tipo'>
): string {
    const unit = FREQUENCY_LABELS[plan.pla_frecuencia_tipo] ?? plan.pla_frecuencia_tipo;
    return plan.pla_frecuencia === 1
        ? unit
        : `${plan.pla_frecuencia} ${unit}${plan.pla_frecuencia > 1 ? 's' : ''}`;
}

export function isCustomPricedPlan(
    plan: Pick<BillingPlan, 'pla_codigo'>
): boolean {
    return plan.pla_codigo === PREMIUM_PLAN_CODE;
}

export function formatPlanPrice(plan: PlanPriceInput): string {
    if (isCustomPricedPlan(plan)) {
        return PLAN_PRICE.custom;
    }

    if (plan.pla_precio === 0 || plan.pla_codigo === FREE_PLAN_CODE) {
        return PLAN_PRICE.free;
    }

    return `${formatCurrency(plan.pla_precio, plan.pla_moneda)} / ${frequencyLabel(plan)}`;
}

export function formatPlanPriceParts(
    plan: PlanPriceInput
): { amount: string; suffix: string | null } {
    if (isCustomPricedPlan(plan)) {
        return { amount: PLAN_PRICE.custom, suffix: null };
    }

    if (plan.pla_precio === 0 || plan.pla_codigo === FREE_PLAN_CODE) {
        return { amount: PLAN_PRICE.free, suffix: null };
    }

    return {
        amount: formatCurrency(plan.pla_precio, plan.pla_moneda),
        suffix: `por ${frequencyLabel(plan)}`,
    };
}
