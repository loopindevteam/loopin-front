import type { PlanContext } from '@/lib/business/plan';
import { FREE_PLAN_CODE } from '@/lib/business/plan';

/** Contexto neutro para pintar cards de plan en la landing (sin suscripción). */
export const LANDING_GUEST_PLAN_CONTEXT: PlanContext = {
    planCode: FREE_PLAN_CODE,
    planName: 'Gratis',
    source: 'free_plan',
    isFreePlan: true,
    hasPaidAccess: false,
    isCompliant: true,
    isSuspended: false,
    exceededLimits: [],
    currentPlanLimits: {},
    canManageBilling: false,
};
