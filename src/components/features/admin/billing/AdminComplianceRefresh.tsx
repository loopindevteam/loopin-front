'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import Button from '@/components/ui/buttons/Button';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { useAdminRefreshSucursalCompliance } from '@/hooks/admin/useAdminBilling';
import {
    ADMIN_COMPLIANCE_REFRESH_COPY as COPY,
    complianceJobProgressLabel,
    complianceJobSummary,
    sucursalRefreshOutcome,
} from '@/lib/business/adminBilling/complianceRefresh';
import type { AdminComplianceJob } from '@/types/domain/adminAnalytics';

function errorMessage(error: unknown, fallback: string): string {
    return error instanceof Error && error.message ? error.message : fallback;
}

export function AdminSucursalRefreshButton({
    negId,
    sucId,
}: {
    negId: number;
    sucId: number;
}) {
    const mutation = useAdminRefreshSucursalCompliance();

    const handleClick = async () => {
        try {
            const response = await mutation.mutateAsync({ negId, sucId });
            const outcome = sucursalRefreshOutcome(response);
            if (outcome.tone === 'success') {
                toast.success(outcome.message);
            } else {
                toast(outcome.message);
            }
        } catch (error) {
            toast.error(errorMessage(error, COPY.rowError));
        }
    };

    return (
        <Button
            type="button"
            variant="secondary"
            size="sm"
            loading={mutation.isPending}
            loadingLabel={COPY.rowActionPending}
            onClick={() => void handleClick()}
        >
            {COPY.rowAction}
        </Button>
    );
}

/** Botón general con confirmación; el avance y el resumen los muestra la vista. */
export function AdminRefreshAllButton({
    isRunning,
    onStart,
}: {
    isRunning: boolean;
    onStart: () => Promise<unknown>;
}) {
    const [confirmOpen, setConfirmOpen] = useState(false);

    return (
        <>
            <Button
                type="button"
                variant="secondary"
                icon={RefreshCw}
                disabled={isRunning}
                onClick={() => setConfirmOpen(true)}
            >
                {isRunning ? COPY.bulkRunning : COPY.bulkAction}
            </Button>
            <ConfirmDialog
                isOpen={confirmOpen}
                onClose={() => setConfirmOpen(false)}
                onConfirm={async () => {
                    // ConfirmDialog muestra el error si la promesa falla y queda abierto.
                    try {
                        await onStart();
                    } catch (error) {
                        throw new Error(errorMessage(error, COPY.bulkStartError));
                    }
                }}
                title={COPY.bulkConfirmTitle}
                message={COPY.bulkConfirmMessage}
                confirmText={COPY.bulkConfirm}
                variant="warning"
                suppressSuccessToast
            />
        </>
    );
}

export function AdminComplianceRefreshProgress({ job }: { job: AdminComplianceJob }) {
    const percent = job.total > 0 ? Math.round((job.procesadas / job.total) * 100) : 0;
    return (
        <div className="lp-alert lp-alert--info" role="status">
            <Loader2 className="lp-alert__icon animate-spin" size={18} aria-hidden />
            <div className="lp-alert__content">
                <p className="lp-alert__title">{complianceJobProgressLabel(job)}</p>
                <div
                    role="progressbar"
                    aria-label={complianceJobProgressLabel(job)}
                    aria-valuemin={0}
                    aria-valuemax={job.total}
                    aria-valuenow={job.procesadas}
                    className="mt-2 h-2 w-full overflow-hidden rounded-[var(--lp-radius-pill)] bg-[var(--lp-color-surface-subtle)]"
                >
                    <div
                        className="h-full rounded-[var(--lp-radius-pill)] bg-[var(--lp-color-info)] transition-[width] duration-[var(--lp-duration-base)]"
                        style={{ width: `${percent}%` }}
                    />
                </div>
            </div>
        </div>
    );
}

export function AdminComplianceJobSummary({
    job,
    onDismiss,
}: {
    job: AdminComplianceJob;
    onDismiss: () => void;
}) {
    const summary = complianceJobSummary(job);
    const Icon = summary.tone === 'success' ? CheckCircle2 : AlertTriangle;
    return (
        <div className={`lp-alert lp-alert--${summary.tone}`} role="status">
            <Icon className="lp-alert__icon" size={18} aria-hidden />
            <div className="lp-alert__content">
                <p className="lp-alert__title">{summary.title}</p>
                <ul className="lp-alert__message space-y-1">
                    {summary.lines.map((line, index) => (
                        // Dos sucursales pueden compartir nombre y límites: la lista es estática.
                        <li key={index}>{line}</li>
                    ))}
                </ul>
            </div>
            <div className="lp-alert__action">
                <Button type="button" variant="ghost" size="sm" onClick={onDismiss}>
                    Cerrar
                </Button>
            </div>
        </div>
    );
}
