import type { BillingPlan } from '@/types/domain/billing';
import { FREE_PLAN_CODE, PREMIUM_PLAN_CODE } from './constants';

/**
 * Orden de marketing / panel:
 * 1. Gratis
 * 2. Paid por precio ↑
 * 3. Empresa (a medida) siempre al final
 */
export function sortPlans(plans: BillingPlan[]): BillingPlan[] {
    return [...plans].sort((a, b) => {
        const aFree = a.pla_codigo === FREE_PLAN_CODE ? 0 : 1;
        const bFree = b.pla_codigo === FREE_PLAN_CODE ? 0 : 1;
        if (aFree !== bFree) return aFree - bFree;

        const aPremium = a.pla_codigo === PREMIUM_PLAN_CODE ? 1 : 0;
        const bPremium = b.pla_codigo === PREMIUM_PLAN_CODE ? 1 : 0;
        if (aPremium !== bPremium) return aPremium - bPremium;

        return a.pla_precio - b.pla_precio;
    });
}
