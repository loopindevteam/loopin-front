'use client';

import type { LimitUsageItem } from '@/lib/business/plan';
import {
    formatPlanLimit,
    PLAN_LIMIT_ICONS,
    PLAN_LIMIT_ERROR_COPY,
} from '@/lib/business/plan';

interface PlanLimitUsagePanelProps {
    items: LimitUsageItem[];
    className?: string;
}

function usageBarTone(status: LimitUsageItem['status']): string {
    switch (status) {
        case 'exceeded':
            return 'bg-red-500';
        case 'warning':
            return 'bg-amber-500';
        case 'ok':
            return 'bg-[var(--violet)]';
        default:
            return 'bg-gray-300';
    }
}

function formatUsageLine(item: LimitUsageItem): string {
    if (item.status === 'unlimited') {
        return `${item.usage ?? 0} · ${PLAN_LIMIT_ERROR_COPY.unlimited}`;
    }
    if (item.status === 'not_included') {
        return PLAN_LIMIT_ERROR_COPY.notIncluded;
    }
    if (item.usage == null || item.max == null) {
        return PLAN_LIMIT_ERROR_COPY.noData;
    }
    return `${item.usage} / ${formatPlanLimit(item.max)}`;
}

function usagePercent(item: LimitUsageItem): number {
    if (item.max == null || item.max <= 0 || item.usage == null) return 0;
    return Math.min(100, Math.round((item.usage / item.max) * 100));
}

export default function PlanLimitUsagePanel({
    items,
    className = '',
}: PlanLimitUsagePanelProps) {
    if (items.length === 0) return null;

    return (
        <section
            className={`rounded-xl border border-gray-200 bg-white p-5 space-y-5 ${className}`}
        >
            <h3 className="text-sm font-semibold text-[var(--violet)]">
                {PLAN_LIMIT_ERROR_COPY.usageHeading}
            </h3>

            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((item) => {
                    const Icon = PLAN_LIMIT_ICONS[item.code];
                    const showBar =
                        item.max != null &&
                        item.max > 0 &&
                        item.usage != null &&
                        item.status !== 'not_included';

                    return (
                        <li
                            key={item.code}
                            className="space-y-2 rounded-lg border border-gray-100 bg-gray-50/50 p-3"
                        >
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="flex min-w-0 items-center gap-2 text-gray-700">
                                    <Icon className="h-4 w-4 shrink-0 text-[var(--violet-200)]" />
                                    <span className="truncate">{item.label}</span>
                                </span>
                                <span className="shrink-0 text-gray-500 tabular-nums">
                                    {formatUsageLine(item)}
                                </span>
                            </div>

                            {showBar ? (
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                    <div
                                        className={`h-full rounded-full transition-all ${usageBarTone(item.status)}`}
                                        style={{ width: `${usagePercent(item)}%` }}
                                    />
                                </div>
                            ) : null}

                            {typeof item.disponible === 'number' &&
                            item.disponible > 0 &&
                            item.status !== 'exceeded' ? (
                                <p className="text-xs text-gray-500">
                                    {PLAN_LIMIT_ERROR_COPY.remaining(item.disponible)}
                                </p>
                            ) : null}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
