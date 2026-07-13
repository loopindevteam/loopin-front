import type { AuthRole } from '@/types/auth';
import type { BillingPlanLimits } from '@/types/domain/billing';
import type { ComplianceResponse, ExceededPlanLimit } from '@/types/domain/compliance';
import type { PlanSource } from './types';
import { FREE_PLAN_CODE } from './constants';
import { findPlanByCode } from './findPlanByCode';
import type { BillingPlan } from '@/types/domain/billing';

export interface PlanContext {
    planCode: string;
    planName: string;
    source: PlanSource;
    isFreePlan: boolean;
    hasPaidAccess: boolean;
    isCompliant: boolean;
    isSuspended: boolean;
    exceededLimits: ExceededPlanLimit[];
    currentPlanLimits: BillingPlanLimits;
    canManageBilling: boolean;
}

export interface BuildPlanContextInput {
    compliance: ComplianceResponse;
    plans: BillingPlan[];
    role?: AuthRole;
    canManageBilling?: boolean;
}

export function buildPlanContext({
    compliance,
    plans,
    canManageBilling = false,
}: BuildPlanContextInput): PlanContext {
    const { plan, has_access, is_compliant, suc_billing_status, limites_excedidos } =
        compliance.data;

    const currentPlan = findPlanByCode(plans, plan.pla_codigo);

    return {
        planCode: plan.pla_codigo,
        planName: plan.pla_nombre,
        source: plan.source,
        isFreePlan: plan.pla_codigo === FREE_PLAN_CODE,
        hasPaidAccess: has_access,
        isCompliant: is_compliant,
        isSuspended: suc_billing_status === 'suspended',
        exceededLimits: limites_excedidos,
        currentPlanLimits: currentPlan?.limites ?? {},
        canManageBilling,
    };
}
