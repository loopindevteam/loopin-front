import type { PlanLimitUsage } from '@/types/domain/compliance';
import { WARNING_THRESHOLD } from './constants';
import { getPlanLimitLabel } from './planCopy';
import type { LimitUsageItem, LimitUsageStatus } from './types';

function mapApiStatusToUi(
    apiStatus: PlanLimitUsage['status'],
    uso: number,
    max: number | null
): LimitUsageStatus {
    switch (apiStatus) {
        case 'unlimited':
            return 'unlimited';
        case 'not_allowed':
            return 'not_included';
        case 'exceeded':
            return 'exceeded';
        case 'at_limit':
            return 'at_limit';
        case 'available':
            if (max != null && max > 0 && uso / max >= WARNING_THRESHOLD) {
                return 'warning';
            }
            return 'ok';
        default:
            return 'unknown';
    }
}

export function mapComplianceLimitUsage(limites: PlanLimitUsage[]): LimitUsageItem[] {
    return limites.map((item) => ({
        code: item.limite_codigo,
        label: getPlanLimitLabel(item.limite_codigo),
        usage: item.uso_actual,
        max: item.limite_valor,
        disponible: item.disponible,
        status: mapApiStatusToUi(item.status, item.uso_actual, item.limite_valor),
    }));
}
