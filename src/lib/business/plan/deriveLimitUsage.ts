import type { BillingPlanLimits } from '@/types/domain/billing';
import { WARNING_THRESHOLD, PLAN_LIMIT_CODES, type PlanLimitCode } from './constants';
import { getPlanLimitLabel } from './planCopy';
import type { LimitUsageItem, LimitUsageStatus } from './types';

export type PlanUsageCounts = Partial<Record<PlanLimitCode, number>>;

function resolveStatus(
    usage: number,
    max: number | null | undefined,
    threshold: number
): LimitUsageStatus {
    if (max === null || max === undefined) return 'unlimited';
    if (max === 0) return 'not_included';
    if (usage > max) return 'exceeded';
    if (usage >= max) return 'at_limit';
    if (usage / max >= threshold) return 'warning';
    return 'ok';
}

export function deriveLimitUsage(
    limits: BillingPlanLimits,
    usage: PlanUsageCounts = {},
    threshold = WARNING_THRESHOLD
): LimitUsageItem[] {
    return PLAN_LIMIT_CODES.map((code) => {
        const max = limits[code] ?? null;
        const rawUsage = usage[code];
        const usageValue = rawUsage ?? null;

        let status: LimitUsageStatus = 'unknown';
        if (max === null || max === undefined) {
            status = 'unlimited';
        } else if (max === 0) {
            status = 'not_included';
        } else if (usageValue !== null) {
            status = resolveStatus(usageValue, max, threshold);
        }

        return {
            code,
            label: getPlanLimitLabel(code),
            usage: usageValue,
            max: max ?? null,
            status,
        };
    });
}
