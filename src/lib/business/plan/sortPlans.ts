import type { BillingPlan } from '@/types/domain/billing';
import { FREE_PLAN_CODE } from './constants';

/**
 * Orden de marketing / panel:
 * 1. Gratis
 * 2. El resto por precio ↑ (Empresa incluido)
 */
export function sortPlans(plans: BillingPlan[]): BillingPlan[] {
    return [...plans].sort((a, b) => {
        const aFree = a.pla_codigo === FREE_PLAN_CODE ? 0 : 1;
        const bFree = b.pla_codigo === FREE_PLAN_CODE ? 0 : 1;
        if (aFree !== bFree) return aFree - bFree;

        return a.pla_precio - b.pla_precio;
    });
}
