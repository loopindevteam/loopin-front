'use client';

import { AlertTriangle } from 'lucide-react';
import AdminEmptyState from '@/components/features/admin/analytics/AdminEmptyState';
import { ADMIN_ANALYTICS_COPY, ALERT_LABELS } from '@/lib/business/adminAnalytics';
import type { AdminAlertResult } from '@/types/domain/adminAnalytics';

export type AdminAlertBlock = {
    id: string;
    label?: string;
    result: AdminAlertResult;
};

type AdminAlertListProps = {
    alerts: AdminAlertBlock[];
    renderItem?: (item: Record<string, unknown>, alertId: string) => React.ReactNode;
};

function defaultItemLabel(item: Record<string, unknown>): string {
    const neg = typeof item.neg_nom === 'string' ? item.neg_nom : null;
    const suc = typeof item.suc_nom === 'string' ? item.suc_nom : null;
    const plan = typeof item.pla_codigo === 'string' ? item.pla_codigo : null;
    return [neg, suc, plan].filter(Boolean).join(' · ') || 'Item';
}

export default function AdminAlertList({ alerts, renderItem }: AdminAlertListProps) {
    const withItems = alerts.filter((a) => a.result.total > 0);

    if (withItems.length === 0) {
        return <AdminEmptyState message={ADMIN_ANALYTICS_COPY.empty.alerts} />;
    }

    return (
        <div className="flex flex-col gap-3">
            {withItems.map((alert) => (
                <div
                    key={alert.id}
                    className="rounded-[1.25rem] border border-amber-200 bg-amber-50/60 p-4"
                >
                    <div className="mb-3 flex items-center gap-2 text-amber-900">
                        <AlertTriangle size={18} />
                        <h3 className="text-sm font-bold">
                            {alert.label ?? ALERT_LABELS[alert.id] ?? alert.id}
                        </h3>
                        <span className="ml-auto rounded-full bg-amber-200/80 px-2 py-0.5 text-xs font-bold">
                            {alert.result.total}
                        </span>
                    </div>
                    <ul className="space-y-2">
                        {alert.result.items.map((item, index) => (
                            <li
                                key={`${alert.id}-${index}`}
                                className="rounded-xl bg-white/80 px-3 py-2 text-sm text-gray-800"
                            >
                                {renderItem
                                    ? renderItem(item, alert.id)
                                    : defaultItemLabel(item)}
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}
