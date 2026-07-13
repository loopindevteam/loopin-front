'use client';

import { usePublicationInboxFlow } from '@/hooks/publication/usePublicationInboxFlow';
import { publicationStatusFromId } from '@/types/domain/publication';

const STATUS_CLASSES: Record<string, string> = {
    published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    under_review: 'bg-sky-50 text-sky-800 border-sky-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    not_published: 'bg-gray-100 text-gray-700 border-gray-200',
};

function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('es-AR');
}

export default function PublicationRequestsPanel() {
    const {
        productRequests,
        isLoading,
        isEmpty,
        copy,
        getStatusLabel,
        getReviewComment,
    } = usePublicationInboxFlow();

    if (isLoading) {
        return (
            <div className="rounded-lg border border-gray-200 bg-white p-4 animate-pulse h-24" />
        );
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-3">
            <div>
                <h3 className="text-base font-semibold text-gray-900">{copy.title}</h3>
                <p className="text-sm text-gray-500">{copy.subtitle}</p>
            </div>

            {isEmpty ? (
                <p className="text-sm text-gray-500">{copy.empty}</p>
            ) : (
                <ul className="divide-y divide-gray-100">
                    {productRequests.map((request) => {
                        const statusKey = publicationStatusFromId(request.id_est_sol);
                        const reviewComment = getReviewComment(request);
                        return (
                            <li key={request.id_sol_pub} className="py-3 first:pt-0">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">
                                            {copy.productLabel}{' '}
                                            {request.pro_id ? `#${request.pro_id}` : '—'}
                                        </p>
                                        <p className="text-xs text-gray-500">
                                            Solicitud: {formatDate(request.sol_pub_fec_request)}
                                            {request.sol_pub_fec_review
                                                ? ` · Revisión: ${formatDate(request.sol_pub_fec_review)}`
                                                : ''}
                                        </p>
                                    </div>
                                    <span
                                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_CLASSES[statusKey] ?? STATUS_CLASSES.not_published}`}
                                    >
                                        {getStatusLabel(request)}
                                    </span>
                                </div>
                                {reviewComment ? (
                                    <p className="mt-2 text-sm text-gray-600">
                                        {reviewComment}
                                    </p>
                                ) : null}
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
