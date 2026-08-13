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
                <div key={alert.id} className="lp-alert lp-alert--warning">
                    <AlertTriangle className="lp-alert__icon" size={18} aria-hidden />
                    <div className="lp-alert__content">
                        <p className="lp-alert__title flex items-center gap-2">
                            {alert.label ?? ALERT_LABELS[alert.id] ?? alert.id}
                            <span className="lp-badge lp-badge--warning">{alert.result.total}</span>
                        </p>
                        <ul className="mt-1 space-y-2">
                            {alert.result.items.map((item, index) => (
                                <li
                                    key={`${alert.id}-${index}`}
                                    className="rounded-[var(--lp-radius-sm)] bg-[var(--lp-color-surface)] px-3 py-2 text-sm text-[var(--lp-color-text)]"
                                >
                                    {renderItem
                                        ? renderItem(item, alert.id)
                                        : defaultItemLabel(item)}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            ))}
        </div>
    );
}
