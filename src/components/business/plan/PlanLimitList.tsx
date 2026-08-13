'use client';

import { PLAN_LIMIT_CODES } from '@/lib/business/plan/constants';
import {
    formatPlanLimit,
    getPlanLimitLabel,
    PLAN_LIMIT_ICONS,
} from '@/lib/business/plan';
import type { BillingPlanLimits } from '@/types/domain/billing';

interface PlanLimitListProps {
    limits: BillingPlanLimits;
    compact?: boolean;
    layout?: 'list' | 'grid';
}

export default function PlanLimitList({
    limits,
    compact = false,
    layout = 'list',
}: PlanLimitListProps) {
    const listClass =
        layout === 'grid'
            ? 'grid grid-cols-1 gap-x-4 gap-y-2 sm:grid-cols-2'
            : 'space-y-2';

    return (
        <ul className={`${listClass} ${compact ? 'text-sm' : ''}`}>
            {PLAN_LIMIT_CODES.map((code) => {
                const value = limits[code];
                if (value === undefined) return null;

                const Icon = PLAN_LIMIT_ICONS[code];
                const formatted = formatPlanLimit(value);
                const isNegative = formatted === 'No incluido';

                return (
                    <li
                        key={code}
                        className="flex items-center justify-between gap-2 border-b border-[var(--lp-color-border)]/60 pb-2 last:border-b-0 last:pb-0"
                    >
                        <span className="flex min-w-0 items-center gap-2 text-[var(--lp-color-text-secondary)]">
                            <Icon
                                className="h-4 w-4 shrink-0 text-[var(--lp-color-text-secondary)]"
                                aria-hidden
                            />
                            <span className="truncate">{getPlanLimitLabel(code)}</span>
                        </span>
                        <span
                            className={`shrink-0 font-medium ${
                                isNegative
                                    ? 'text-[var(--lp-color-text-secondary)]'
                                    : 'text-[var(--lp-color-text)]'
                            }`}
                        >
                            {formatted}
                        </span>
                    </li>
                );
            })}
        </ul>
    );
}
