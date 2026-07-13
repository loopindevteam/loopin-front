import type { BillingPlan } from '@/types/domain/billing';

const FREQUENCY_LABELS: Record<string, string> = {
    days: 'día',
    months: 'mes',
    years: 'año',
};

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

export function formatPlanPrice(plan: Pick<
    BillingPlan,
    'pla_precio' | 'pla_moneda' | 'pla_frecuencia' | 'pla_frecuencia_tipo'
>): string {
    if (plan.pla_precio === 0) {
        return 'Gratis';
    }

    const unit = FREQUENCY_LABELS[plan.pla_frecuencia_tipo] ?? plan.pla_frecuencia_tipo;
    const frequency =
        plan.pla_frecuencia === 1
            ? unit
            : `${plan.pla_frecuencia} ${unit}${plan.pla_frecuencia > 1 ? 's' : ''}`;

    return `${formatCurrency(plan.pla_precio, plan.pla_moneda)} / ${frequency}`;
}

export function formatPlanPriceParts(
    plan: Pick<BillingPlan, 'pla_precio' | 'pla_moneda' | 'pla_frecuencia' | 'pla_frecuencia_tipo'>
): { amount: string; suffix: string | null } {
    if (plan.pla_precio === 0) {
        return { amount: 'Gratis', suffix: null };
    }

    const unit = FREQUENCY_LABELS[plan.pla_frecuencia_tipo] ?? plan.pla_frecuencia_tipo;
    const frequency =
        plan.pla_frecuencia === 1
            ? unit
            : `${plan.pla_frecuencia} ${unit}${plan.pla_frecuencia > 1 ? 's' : ''}`;

    return {
        amount: formatCurrency(plan.pla_precio, plan.pla_moneda),
        suffix: `por ${frequency}`,
    };
}
