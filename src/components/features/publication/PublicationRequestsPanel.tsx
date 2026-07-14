'use client';

import { usePublicationInboxFlow } from '@/hooks/publication/usePublicationInboxFlow';
import {
    publicationRequestInboxDateLine,
    publicationRequestTypeLabel,
} from '@/lib/business/publication/publicationInbox';
import { PublicationInboxSkeleton } from '@/components/features/publication/PublicationInboxSkeleton';
import { publicationStatusFromId } from '@/types/domain/publication';
import type { PublicationRequest } from '@/types/domain/publication';

const STATUS_CLASSES: Record<string, string> = {
    published: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    under_review: 'bg-sky-50 text-sky-800 border-sky-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    not_published: 'bg-gray-100 text-gray-700 border-gray-200',
};

function StatusBadge({
    request,
    label,
}: {
    request: PublicationRequest;
    label: string;
}) {
    const statusKey = publicationStatusFromId(request.id_est_sol);
    return (
        <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_CLASSES[statusKey] ?? STATUS_CLASSES.not_published}`}
        >
            {label}
        </span>
    );
}

function PendingRequestRow({
    request,
    typeLabel,
    subjectLabel,
    statusLabel,
    reviewComment,
    manualReviewLabel,
}: {
    request: PublicationRequest;
    typeLabel: string;
    subjectLabel: string;
    statusLabel: string;
    reviewComment: string | null;
    manualReviewLabel: string;
}) {
    const dateLine = publicationRequestInboxDateLine(request, 'pending');

    return (
        <li className="border-b border-gray-200 py-4 last:border-b-0">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-1">
                    <p className="text-xs text-gray-500">{typeLabel}</p>
                    <p className="text-sm font-semibold text-gray-900 truncate">
                        {subjectLabel}
                    </p>
                    {dateLine ? (
                        <p className="text-xs text-gray-500">{dateLine}</p>
                    ) : null}
                </div>
                <div className="flex shrink-0 flex-wrap justify-end gap-1.5">
                    <StatusBadge request={request} label={statusLabel} />
                    {request.requiere_revision_manual ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-amber-200 bg-amber-50 text-amber-800">
                            {manualReviewLabel}
                        </span>
                    ) : null}
                </div>
            </div>
            {reviewComment ? (
                <p className="mt-2 text-sm text-gray-600 border-l-2 border-gray-200 pl-3">
                    {reviewComment}
                </p>
            ) : null}
        </li>
    );
}

function HistoryRequestRow({
    request,
    subjectLabel,
    statusLabel,
}: {
    request: PublicationRequest;
    subjectLabel: string;
    statusLabel: string;
}) {
    const dateLine = publicationRequestInboxDateLine(request, 'history');

    return (
        <li className="border-b border-gray-100 py-3 last:border-b-0">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 space-y-0.5">
                    <p className="text-sm text-gray-800 truncate">{subjectLabel}</p>
                    {dateLine ? (
                        <p className="text-xs text-gray-500">{dateLine}</p>
                    ) : null}
                </div>
                <StatusBadge request={request} label={statusLabel} />
            </div>
        </li>
    );
}

export default function PublicationRequestsPanel() {
    const {
        pending,
        history,
        isLoading,
        isEmpty,
        hasPending,
        hasHistory,
        copy,
        getStatusLabel,
        getReviewComment,
        getSubjectLabel,
    } = usePublicationInboxFlow();

    if (isLoading) {
        return <PublicationInboxSkeleton />;
    }

    if (isEmpty) {
        return (
            <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-1">
                <h3 className="text-base font-semibold text-gray-900">{copy.title}</h3>
                <p className="text-sm text-gray-500">{copy.empty}</p>
            </div>
        );
    }

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 space-y-4">
            <div>
                <h3 className="text-base font-semibold text-gray-900">{copy.title}</h3>
                <p className="text-sm text-gray-500">{copy.subtitle}</p>
            </div>

            {hasPending ? (
                <ul>
                    {pending.map((request) => (
                        <PendingRequestRow
                            key={request.id_sol_pub}
                            request={request}
                            typeLabel={publicationRequestTypeLabel(request)}
                            subjectLabel={getSubjectLabel(request)}
                            statusLabel={getStatusLabel(request)}
                            reviewComment={getReviewComment(request)}
                            manualReviewLabel={copy.manualReview}
                        />
                    ))}
                </ul>
            ) : (
                <p className="text-sm text-gray-500">{copy.pendingEmpty}</p>
            )}

            {hasHistory ? (
                <details className="border-t border-gray-200 pt-3">
                    <summary className="cursor-pointer text-sm text-gray-600 hover:text-gray-900">
                        {copy.historyToggle} ({history.length})
                    </summary>
                    <ul className="mt-2">
                        {history.map((request) => (
                            <HistoryRequestRow
                                key={request.id_sol_pub}
                                request={request}
                                subjectLabel={getSubjectLabel(request)}
                                statusLabel={getStatusLabel(request)}
                            />
                        ))}
                    </ul>
                </details>
            ) : null}
        </div>
    );
}
