'use client';

import { useMemo } from 'react';
import { usePlanEcosystem } from '@/components/business/plan';
import type { PlanLimitCode } from '@/lib/business/plan/constants';
import { getPlanLimitLabel } from '@/lib/business/plan/planCopy';

export interface HardPlanLimitGate {
    /** true en `at_limit` (no solo `exceeded`): para límites de unicidad (máx. 1 recurso). */
    isBlocked: boolean;
    reason: string | null;
}

/**
 * A diferencia de `usePlanLimitGate` (que solo bloquea en `exceeded`, y trata `at_limit` como
 * aviso no bloqueante), algunos límites son de "unicidad" —p. ej. `productos_cumpleanios_max`,
 * que suele ser `1`— y deben impedir la acción apenas se alcanzan, no solo al excederse.
 */
export function useHardPlanLimitGate(code: PlanLimitCode): HardPlanLimitGate {
    const { compliance } = usePlanEcosystem();

    return useMemo(() => {
        const raw = compliance?.data.limites_uso.find(
            (item) => item.limite_codigo === code
        );
        if (!raw) return { isBlocked: false, reason: null };

        if (raw.status === 'at_limit' || raw.status === 'exceeded') {
            const label = getPlanLimitLabel(code);
            return {
                isBlocked: true,
                reason: `Alcanzaste el límite de ${label.toLowerCase()} de tu plan.`,
            };
        }

        return { isBlocked: false, reason: null };
    }, [compliance, code]);
}
