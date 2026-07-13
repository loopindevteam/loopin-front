'use client';

import { useMemo } from 'react';
import { usePlanEcosystem } from '@/components/business/plan';
import type { PlanLimitCode } from '@/lib/business/plan/constants';
import {
    findLimitUsageByCode,
    resolvePlanLimitGate,
    type PlanLimitGate,
} from '@/lib/business/plan/resolvePlanLimitGate';

export function usePlanLimitGate(code: PlanLimitCode): PlanLimitGate {
    const { limitUsage } = usePlanEcosystem();

    return useMemo(() => {
        const limit = findLimitUsageByCode(limitUsage, code);
        return resolvePlanLimitGate(limit);
    }, [limitUsage, code]);
}
