'use client';

import { formatAdminDate, formatAdminDateTime } from '@/lib/business/adminAnalytics';
import type { AdminMeta } from '@/types/domain/adminAnalytics';

type AdminSectionHeaderProps = {
    title: string;
    description?: string;
    meta?: AdminMeta | null;
    actions?: React.ReactNode;
};

export default function AdminSectionHeader({
    title,
    description,
    meta,
    actions,
}: AdminSectionHeaderProps) {
    return (
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
            <div>
                <h1 className="text-2xl font-black tracking-tight text-[var(--violet)] md:text-3xl">
                    {title}
                </h1>
                {description ? (
                    <p className="mt-1 text-sm text-gray-600">{description}</p>
                ) : null}
                {meta ? (
                    <p className="mt-1 text-xs text-gray-500">
                        Actualizado {formatAdminDateTime(meta.generated_at)}
                        {meta.fecha_desde || meta.fecha_hasta
                            ? ` · ${formatAdminDate(meta.fecha_desde)} – ${formatAdminDate(meta.fecha_hasta)}`
                            : null}
                    </p>
                ) : null}
            </div>
            {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
        </div>
    );
}
