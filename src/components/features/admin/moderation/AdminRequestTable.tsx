'use client';

import { useMemo, useState } from 'react';
import type { ColumnDef } from '@tanstack/react-table';
import { DataTable } from '@/components/table/DataTable';
import { TABLE_EMPTY_ICONS } from '@/components/table/tableEmptyIcons';
import { RefreshToolbarButton } from '@/components/table/TableFilters';
import {
    TABLE_REFRESH_ERROR_FALLBACK,
    TABLE_REFRESH_SUCCESS_TOAST,
} from '@/components/table/tableRefreshConstants';
import { notifyError } from '@/lib/ui/notifyError';
import { TablePageShell } from '@/components/table/TablePageShell';
import { TableToolbarRow } from '@/components/table/TableToolbarRow';
import { TableSearchInput } from '@/components/table/TableSearchInput';
import { TableFilterField } from '@/components/table/TableFilterField';
import { TOOLBAR_CONTROL_SELECT_CLASS } from '@/components/table/tableToolbarConstants';
import { Select } from '@/components/ui/inputs/Select';
import Button from '@/components/ui/buttons/Button';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import AdminDecisionModal from '@/components/features/admin/moderation/AdminDecisionModal';
import AdminRequestDetailModal from '@/components/features/admin/moderation/AdminRequestDetailModal';
import { useAdminModerationDecision } from '@/hooks/admin/useAdminModerationDecision';
import { useAdminModerationInbox } from '@/hooks/admin/useAdminModerationInbox';
import { useToast } from '@/hooks/useToast';
import {
    ADMIN_MANUAL_REVIEW_FILTER_OPTIONS,
    ADMIN_MODERATION_COPY,
    ADMIN_STATUS_FILTER_OPTIONS,
    adminRequestBranchLabel,
    adminRequestBusinessLabel,
    adminRequestStatusBadgeClass,
    adminRequestStatusLabel,
    adminRequestSubjectLabel,
    canAdminDecideRequest,
    resolveAdminDecisionErrorMessage,
    type AdminManualReviewFilter,
    type AdminModerationScope,
    type AdminStatusFilter,
} from '@/lib/business/adminModeration';
import type { PublicationRequest } from '@/types/domain/publication';

function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString('es-AR');
}

interface AdminRequestTableProps {
    scope: AdminModerationScope;
    className?: string;
}

export default function AdminRequestTable({
    scope,
    className,
}: AdminRequestTableProps) {
    const copy =
        scope === 'comercios'
            ? ADMIN_MODERATION_COPY.comercios
            : ADMIN_MODERATION_COPY.productos;
    const inbox = useAdminModerationInbox(scope);
    const { approve, reject, isBusy } = useAdminModerationDecision();
    const { showToast } = useToast();
    const [approveId, setApproveId] = useState<number | null>(null);
    const [rejectId, setRejectId] = useState<number | null>(null);
    const [detailId, setDetailId] = useState<number | null>(null);

    const handleRefresh = async () => {
        try {
            await inbox.refetch();
            showToast(TABLE_REFRESH_SUCCESS_TOAST, 'success');
        } catch (error) {
            notifyError(error, TABLE_REFRESH_ERROR_FALLBACK);
        }
    };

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
                            <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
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
                id: 'status',
                header: ADMIN_MODERATION_COPY.columns.status,
                cell: ({ row }) => (
                    <span className={adminRequestStatusBadgeClass(row.original)}>
                        {adminRequestStatusLabel(row.original)}
                    </span>
                ),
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
                cell: ({ row }) => {
                    const canDecide = canAdminDecideRequest(row.original);
                    return (
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                size="sm"
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() =>
                                    setDetailId(row.original.id_sol_pub)
                                }
                            >
                                {ADMIN_MODERATION_COPY.detail.open}
                            </Button>
                            {canDecide ? (
                                <>
                                    <Button
                                        type="button"
                                        size="sm"
                                        disabled={isBusy}
                                        onClick={() =>
                                            setApproveId(row.original.id_sol_pub)
                                        }
                                    >
                                        {ADMIN_MODERATION_COPY.actions.approve}
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="danger"
                                        disabled={isBusy}
                                        onClick={() =>
                                            setRejectId(row.original.id_sol_pub)
                                        }
                                    >
                                        {ADMIN_MODERATION_COPY.actions.reject}
                                    </Button>
                                </>
                            ) : null}
                        </div>
                    );
                },
            },
        ],
        [isBusy, scope]
    );

    return (
        <div className={className}>
            <TablePageShell
                title={copy.title}
                actions={<RefreshToolbarButton onClick={handleRefresh} />}
            >
                <TableToolbarRow
                    filters={
                        <>
                            <TableFilterField>
                                <Select
                                    variant="desktop"
                                    compact
                                    options={[...ADMIN_STATUS_FILTER_OPTIONS]}
                                    value={inbox.statusFilter}
                                    onCustomChange={(value) =>
                                        inbox.setStatusFilter(
                                            value as AdminStatusFilter
                                        )
                                    }
                                    className={TOOLBAR_CONTROL_SELECT_CLASS}
                                    aria-label={
                                        ADMIN_MODERATION_COPY.filters.statusLabel
                                    }
                                />
                            </TableFilterField>
                            <TableFilterField>
                                <Select
                                    variant="desktop"
                                    compact
                                    options={[
                                        ...ADMIN_MANUAL_REVIEW_FILTER_OPTIONS,
                                    ]}
                                    value={inbox.manualReviewFilter}
                                    onCustomChange={(value) =>
                                        inbox.setManualReviewFilter(
                                            value as AdminManualReviewFilter
                                        )
                                    }
                                    className={TOOLBAR_CONTROL_SELECT_CLASS}
                                    aria-label={
                                        ADMIN_MODERATION_COPY.filters.reviewLabel
                                    }
                                />
                            </TableFilterField>
                            <TableSearchInput
                                value={inbox.search}
                                onChange={inbox.setSearch}
                                label="Buscar solicitudes"
                                placeholder={
                                    ADMIN_MODERATION_COPY.filters
                                        .searchPlaceholder
                                }
                            />
                        </>
                    }
                />
            </TablePageShell>

            <DataTable
                columns={columns}
                data={inbox.requests}
                loading={inbox.isLoading}
                error={inbox.error}
                errorTitle="No pudimos cargar las solicitudes"
                onRetry={() => void handleRefresh()}
                pagination={inbox.pagination}
                onLimiteChange={inbox.setLimite}
                onNextPage={inbox.goNext}
                onPrevPage={inbox.goPrev}
                emptyMessage={inbox.emptyMessage}
                emptyIcon={TABLE_EMPTY_ICONS.moderacion}
                className="rounded-t-none"
            />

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
                onApprove={(id) => {
                    setDetailId(null);
                    setApproveId(id);
                }}
                onReject={(id) => {
                    setDetailId(null);
                    setRejectId(id);
                }}
                isBusy={isBusy}
            />
        </div>
    );
}
