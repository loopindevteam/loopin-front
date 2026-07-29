'use client';

import { Inbox } from 'lucide-react';
import { ADMIN_ANALYTICS_COPY } from '@/lib/business/adminAnalytics';

type AdminEmptyStateProps = {
    message?: string;
    className?: string;
};

export default function AdminEmptyState({
    message = ADMIN_ANALYTICS_COPY.empty.default,
    className = '',
}: AdminEmptyStateProps) {
    return (
        <div
            className={`flex flex-col items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-[var(--violet-0)] bg-white/70 px-6 py-10 text-center ${className}`}
        >
            <Inbox className="h-8 w-8 text-[var(--violet)]/40" />
            <p className="text-sm font-medium text-gray-600">{message}</p>
        </div>
    );
}
