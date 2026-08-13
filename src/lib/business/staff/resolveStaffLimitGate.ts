import type { LimitUsageItem } from '@/lib/business/plan/types';
import {
    findLimitUsageByCode,
    resolvePlanLimitGate,
} from '@/lib/business/plan/resolvePlanLimitGate';
import { STAFF_PLAN_LIMIT_CODE } from './staffConstants';

export interface StaffLimitGate {
    canCreate: boolean;
    reason: string | null;
    ctaHref: string | null;
    ctaLabel: string | null;
}

export function findStaffLimitUsage(
    limitUsage: readonly LimitUsageItem[]
): LimitUsageItem | undefined {
    return findLimitUsageByCode(limitUsage, STAFF_PLAN_LIMIT_CODE);
}

export function resolveStaffLimitGate(
    staffLimit: LimitUsageItem | undefined
): StaffLimitGate {
    const gate = resolvePlanLimitGate(staffLimit);
    return {
        canCreate: gate.canProceed,
        reason: gate.reason,
        ctaHref: gate.ctaHref,
        ctaLabel: gate.ctaLabel,
    };
}
