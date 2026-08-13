import type { LimitUsageItem } from './types';
import type { PlanLimitCode } from './constants';
import { getPlanLimitLabel } from './planCopy';

export interface PlanLimitGate {
    canProceed: boolean;
    reason: string | null;
    ctaHref: string | null;
    ctaLabel: string | null;
}

export const PLAN_LIMIT_CTA_HREF = '/res/plan';
export const PLAN_LIMIT_CTA_LABEL = 'Ver planes';

export function findLimitUsageByCode(
    limitUsage: readonly LimitUsageItem[],
    code: PlanLimitCode
): LimitUsageItem | undefined {
    return limitUsage.find((item) => item.code === code);
}

export function resolvePlanLimitGate(
    limit: LimitUsageItem | undefined
): PlanLimitGate {
    if (!limit) {
        return {
            canProceed: true,
            reason: null,
            ctaHref: null,
            ctaLabel: null,
        };
    }

    const label = getPlanLimitLabel(limit.code);

    if (limit.status === 'not_included') {
        return {
            canProceed: false,
            reason: `Tu plan no incluye ${label.toLowerCase()}.`,
            ctaHref: PLAN_LIMIT_CTA_HREF,
            ctaLabel: PLAN_LIMIT_CTA_LABEL,
        };
    }

    if (limit.status === 'exceeded' || limit.status === 'at_limit') {
        return {
            canProceed: false,
            reason: `Alcanzaste el límite de ${label.toLowerCase()} de tu plan.`,
            ctaHref: PLAN_LIMIT_CTA_HREF,
            ctaLabel: PLAN_LIMIT_CTA_LABEL,
        };
    }

    if (limit.status === 'warning') {
        return {
            canProceed: true,
            reason: `Estás cerca del límite de ${label.toLowerCase()}.`,
            ctaHref: PLAN_LIMIT_CTA_HREF,
            ctaLabel: PLAN_LIMIT_CTA_LABEL,
        };
    }

    return {
        canProceed: true,
        reason: null,
        ctaHref: null,
        ctaLabel: null,
    };
}
