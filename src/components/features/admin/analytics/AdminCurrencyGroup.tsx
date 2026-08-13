'use client';

import { formatAdminMetric, groupByCurrency } from '@/lib/business/adminAnalytics';
import AdminEmptyState from '@/components/features/admin/analytics/AdminEmptyState';
import { ADMIN_ANALYTICS_COPY } from '@/lib/business/adminAnalytics';

type CurrencyRow = {
    currency_id?: unknown;
    [key: string]: unknown;
};

type AdminCurrencyGroupProps = {
    title?: string;
    items: CurrencyRow[];
    amountKey: string;
    labelKey?: string;
    emptyMessage?: string;
};

export default function AdminCurrencyGroup({
    title,
    items,
    amountKey,
    labelKey,
    emptyMessage = ADMIN_ANALYTICS_COPY.empty.items,
}: AdminCurrencyGroupProps) {
    if (items.length === 0) {
        return <AdminEmptyState message={emptyMessage} />;
    }

    const groups = groupByCurrency(items);

    return (
        <div className="rounded-[1.25rem] border border-[var(--violet-0)] bg-white p-4 shadow-sm">
            {title ? (
                <h3 className="mb-3 text-sm font-bold text-[var(--violet)]">{title}</h3>
            ) : null}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {[...groups.entries()].map(([currency, rows]) => (
                    <div
                        key={currency}
                        className="rounded-2xl border border-[var(--violet-0)] bg-[var(--violet-0)]/20 p-3"
                    >
                        <p className="mb-2 text-xs font-bold uppercase tracking-wide text-[var(--violet)]">
                            {currency}
                        </p>
                        <ul className="space-y-1.5">
                            {rows.map((row, index) => {
                                const amount = row[amountKey];
                                const label =
                                    labelKey && typeof row[labelKey] === 'string'
                                        ? (row[labelKey] as string)
                                        : null;
                                return (
                                    <li
                                        key={`${currency}-${index}`}
                                        className="flex items-center justify-between gap-2 text-sm"
                                    >
                                        <span className="truncate text-gray-600">
                                            {label ?? `Ítem ${index + 1}`}
                                        </span>
                                        <span className="font-bold text-gray-900">
                                            {formatAdminMetric(
                                                amount as string | number | null,
                                                {
                                                    style: 'currency',
                                                    currency,
                                                }
                                            )}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </div>
        </div>
    );
}
