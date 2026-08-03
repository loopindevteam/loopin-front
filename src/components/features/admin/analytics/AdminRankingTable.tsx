'use client';

import AdminEmptyState from '@/components/features/admin/analytics/AdminEmptyState';
import { ADMIN_ANALYTICS_COPY } from '@/lib/business/adminAnalytics';

export type AdminTableColumn<T> = {
    id: string;
    header: string;
    cell: (row: T) => React.ReactNode;
    className?: string;
};

type AdminRankingTableProps<T> = {
    title?: string;
    columns: AdminTableColumn<T>[];
    rows: T[];
    rowKey: (row: T, index: number) => string;
    emptyMessage?: string;
    footer?: React.ReactNode;
};

export default function AdminRankingTable<T>({
    title,
    columns,
    rows,
    rowKey,
    emptyMessage = ADMIN_ANALYTICS_COPY.empty.ranking,
    footer,
}: AdminRankingTableProps<T>) {
    if (rows.length === 0) {
        return <AdminEmptyState message={emptyMessage} />;
    }

    return (
        <div className="overflow-hidden rounded-[var(--lp-radius-md)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface)] shadow-sm">
            {title ? (
                <div className="border-b border-[var(--lp-color-border)] px-4 py-3">
                    <h3 className="text-sm font-bold text-[var(--violet)]">{title}</h3>
                </div>
            ) : null}
            <div className="overflow-x-auto">
                <table className="lp-table">
                    <thead>
                        <tr>
                            {columns.map((col) => (
                                <th
                                    key={col.id}
                                    scope="col"
                                    className={col.className}
                                >
                                    {col.header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((row, index) => (
                            <tr key={rowKey(row, index)}>
                                {columns.map((col) => (
                                    <td
                                        key={col.id}
                                        className={col.className}
                                    >
                                        {col.cell(row)}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            {footer ? (
                <div className="border-t border-[var(--lp-color-border)] px-4 py-3">{footer}</div>
            ) : null}
        </div>
    );
}
