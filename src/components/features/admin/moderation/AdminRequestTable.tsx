'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table/DataTable';
import Button from '@/components/ui/buttons/Button';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import AdminDecisionModal from '@/components/features/admin/moderation/AdminDecisionModal';
import AdminRequestDetailModal from '@/components/features/admin/moderation/AdminRequestDetailModal';
import { useAdminModerationDecision } from '@/hooks/admin/useAdminModerationDecision';
import {
    ADMIN_MODERATION_COPY,
    adminRequestBranchLabel,
    adminRequestBusinessLabel,
    adminRequestSubjectLabel,
    resolveAdminDecisionErrorMessage,
    type AdminModerationScope,
} from '@/lib/business/adminModeration';
import type { PublicationRequest } from '@/types/domain/publication';

function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('es-AR');
}

interface AdminRequestTableProps {
    requests: PublicationRequest[];
    loading?: boolean;
    emptyMessage: string;
    scope: AdminModerationScope;
    hayMas?: boolean;
    isFetchingMore?: boolean;
    onLoadMore?: () => void;
}

export default function AdminRequestTable({
    requests,
    loading = false,
    emptyMessage,
    scope,
    hayMas = false,
    isFetchingMore = false,
    onLoadMore,
}: AdminRequestTableProps) {
    const { approve, reject, isBusy } = useAdminModerationDecision();
    const [approveId, setApproveId] = useState<number | null>(null);
    const [rejectId, setRejectId] = useState<number | null>(null);
    const [detailId, setDetailId] = useState<number | null>(null);

    const columns = useMemo<ColumnDef<PublicationRequest>[]>(
        () => [
            {
                accessorKey: 'id_sol_pub',
                header: ADMIN_MODERATION_COPY.columns.id,
                cell: ({ row }) => row.original.id_sol_pub,
            },
            {
                id: 'subject',
                header: ADMIN_MODERATION_COPY.columns.subject,
                cell: ({ row }) => (
                    <div className="space-y-1">
                        <p className="font-medium">
                            {adminRequestSubjectLabel(row.original, scope)}
                        </p>
                        {row.original.requiere_revision_manual ? (
                            <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-xs text-amber-800">
                                {ADMIN_MODERATION_COPY.badges.manualReview}
                            </span>
                        ) : null}
                    </div>
                ),
            },
            {
                id: 'business',
                header: ADMIN_MODERATION_COPY.columns.business,
                cell: ({ row }) => adminRequestBusinessLabel(row.original),
            },
            {
                id: 'branch',
                header: ADMIN_MODERATION_COPY.columns.branch,
                cell: ({ row }) => adminRequestBranchLabel(row.original),
            },
            {
                id: 'requestedAt',
                header: ADMIN_MODERATION_COPY.columns.requestedAt,
                cell: ({ row }) =>
                    formatDate(row.original.sol_pub_fec_request),
            },
            {
                id: 'actions',
                header: ADMIN_MODERATION_COPY.columns.actions,
                cell: ({ row }) => (
                    <div className="flex flex-wrap gap-2">
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => setDetailId(row.original.id_sol_pub)}
                        >
                            {ADMIN_MODERATION_COPY.detail.open}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            disabled={isBusy}
                            onClick={() => setApproveId(row.original.id_sol_pub)}
                        >
                            {ADMIN_MODERATION_COPY.actions.approve}
                        </Button>
                        <Button
                            type="button"
                            size="sm"
                            variant="danger"
                            disabled={isBusy}
                            onClick={() => setRejectId(row.original.id_sol_pub)}
                        >
                            {ADMIN_MODERATION_COPY.actions.reject}
                        </Button>
                    </div>
                ),
            },
        ],
        [isBusy, scope]
    );

    return (
        <>
            <DataTable
                columns={columns}
                data={requests}
                loading={loading}
                emptyMessage={emptyMessage}
            />

            {hayMas && onLoadMore ? (
                <div className="mt-4 flex justify-center">
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isFetchingMore}
                        onClick={onLoadMore}
                    >
                        {isFetchingMore
                            ? ADMIN_MODERATION_COPY.filters.loadingMore
                            : ADMIN_MODERATION_COPY.filters.loadMore}
                    </Button>
                </div>
            ) : null}

            <ConfirmDialog
                isOpen={approveId !== null}
                onClose={() => setApproveId(null)}
                title={ADMIN_MODERATION_COPY.actions.approveConfirmTitle}
                message={ADMIN_MODERATION_COPY.actions.approveConfirmMessage}
                confirmText={ADMIN_MODERATION_COPY.actions.approve}
                variant="info"
                suppressSuccessToast
                onConfirm={async () => {
                    if (approveId == null) return;
                    try {
                        await approve.mutateAsync(approveId);
                        setApproveId(null);
                    } catch (error) {
                        throw new Error(resolveAdminDecisionErrorMessage(error));
                    }
                }}
            />

            <AdminDecisionModal
                isOpen={rejectId !== null}
                onClose={() => setRejectId(null)}
                isSubmitting={reject.isPending}
                onConfirm={async (comment) => {
                    if (rejectId == null) return;
                    try {
                        await reject.mutateAsync({
                            requestId: rejectId,
                            comment,
                        });
                        setRejectId(null);
                    } catch (error) {
                        throw new Error(resolveAdminDecisionErrorMessage(error));
                    }
                }}
            />

            <AdminRequestDetailModal
                requestId={detailId}
                onClose={() => setDetailId(null)}
            />
        </>
    );
}
