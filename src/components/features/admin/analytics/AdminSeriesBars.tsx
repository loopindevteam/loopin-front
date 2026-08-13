'use client';

import AdminEmptyState from '@/components/features/admin/analytics/AdminEmptyState';
import {
    ADMIN_ANALYTICS_COPY,
    formatAdminDate,
    formatAdminMetric,
} from '@/lib/business/adminAnalytics';

export type AdminSeriesPoint = {
    periodo: string;
    value: number;
    label?: string;
};

type AdminSeriesBarsProps = {
    title?: string;
    points: AdminSeriesPoint[];
    emptyMessage?: string;
    formatValue?: (value: number) => string;
};

export default function AdminSeriesBars({
    title,
    points,
    emptyMessage = ADMIN_ANALYTICS_COPY.empty.series,
    formatValue = (v) => formatAdminMetric(v),
}: AdminSeriesBarsProps) {
    if (points.length === 0) {
        return <AdminEmptyState message={emptyMessage} />;
    }

    const max = Math.max(...points.map((p) => p.value), 1);

    return (
        <div className="rounded-[1.25rem] border border-[var(--violet-0)] bg-white p-4 shadow-sm md:p-5">
            {title ? (
                <h3 className="mb-4 text-sm font-bold text-[var(--violet)]">{title}</h3>
            ) : null}
            <div className="flex h-48 items-end gap-1.5 overflow-x-auto pb-1 md:gap-2">
                {points.map((point) => {
                    const heightPct = Math.max((point.value / max) * 100, point.value > 0 ? 4 : 0);
                    return (
                        <div
                            key={`${point.periodo}-${point.label ?? ''}`}
                            className="flex min-w-[28px] flex-1 flex-col items-center gap-1"
                            title={`${point.label ?? formatAdminDate(point.periodo)}: ${formatValue(point.value)}`}
                        >
                            <span className="text-[10px] font-semibold text-gray-500">
                                {formatValue(point.value)}
                            </span>
                            <div className="flex h-36 w-full items-end justify-center rounded-t-md bg-[var(--violet-0)]/40">
                                <div
                                    className="w-[70%] max-w-[28px] rounded-t-md bg-[var(--violet)] transition-all"
                                    style={{ height: `${heightPct}%` }}
                                />
                            </div>
                            <span className="max-w-full truncate text-[9px] font-medium text-gray-500">
                                {point.label ?? formatAdminDate(point.periodo).slice(0, 5)}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
