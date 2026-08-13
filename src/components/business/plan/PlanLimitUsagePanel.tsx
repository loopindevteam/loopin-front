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
        case 'at_limit':
            return 'bg-amber-600';
        case 'warning':
            return 'bg-amber-500';
        case 'ok':
            return 'bg-[var(--lp-color-action-primary)]';
        default:
            return 'bg-[var(--lp-color-border)]';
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
            className={`space-y-5 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] p-5 ${className}`}
        >
            <h3 className="text-sm font-semibold text-[var(--lp-color-text)]">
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
                            className="space-y-2 rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-subtle)] p-3"
                        >
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="flex min-w-0 items-center gap-2 text-[var(--lp-color-text)]">
                                    <Icon className="h-4 w-4 shrink-0 text-[var(--lp-color-text-secondary)]" />
                                    <span className="truncate">{item.label}</span>
                                </span>
                                <span className="shrink-0 tabular-nums text-[var(--lp-color-text-secondary)]">
                                    {formatUsageLine(item)}
                                </span>
                            </div>

                            {showBar ? (
                                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--lp-color-border)]">
                                    <div
                                        className={`h-full rounded-full transition-all ${usageBarTone(item.status)}`}
                                        style={{ width: `${usagePercent(item)}%` }}
                                    />
                                </div>
                            ) : null}

                            {typeof item.disponible === 'number' &&
                            item.disponible > 0 &&
                            item.status !== 'exceeded' &&
                            item.status !== 'at_limit' ? (
                                <p className="text-xs text-[var(--lp-color-text-secondary)]">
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
