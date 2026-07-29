'use client';

import { AlertCircle } from 'lucide-react';
import { toApiDomainError } from '@/types/api/domain-error';

type AdminAnalyticsErrorProps = {
    error: unknown;
    onRetry?: () => void;
};

export default function AdminAnalyticsError({
    error,
    onRetry,
}: AdminAnalyticsErrorProps) {
    const domain = toApiDomainError(error);
    return (
        <div className="flex flex-col items-start gap-3 rounded-[1.25rem] border border-red-200 bg-red-50 px-4 py-5 text-red-900">
            <div className="flex items-center gap-2">
                <AlertCircle size={18} />
                <p className="text-sm font-bold">No se pudieron cargar los datos</p>
            </div>
            <p className="text-sm">{domain.message}</p>
            {onRetry ? (
                <button
                    type="button"
                    onClick={onRetry}
                    className="rounded-xl bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800"
                >
                    Reintentar
                </button>
            ) : null}
        </div>
    );
}
