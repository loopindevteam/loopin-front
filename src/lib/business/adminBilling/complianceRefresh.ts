import { PLAN_LIMIT_LABELS } from '@/lib/business/plan/planCopy';
import type { AdminComplianceJob } from '@/types/domain/adminAnalytics';
import type {
    AdminComplianceResponse,
    ExceededPlanLimit,
} from '@/types/domain/compliance';

export const ADMIN_COMPLIANCE_REFRESH_COPY = {
    column: 'Acción',
    rowAction: 'Recalcular',
    rowActionPending: 'Recalculando…',
    bulkAction: 'Recalcular todas',
    bulkConfirmTitle: 'Recalcular todas las sucursales',
    bulkConfirmMessage:
        'Se recalcula el estado de billing de todas las sucursales activas. Las que excedan los límites de su plan quedan suspendidas y dejan de aparecer en los listados públicos. ¿Continuamos?',
    bulkConfirm: 'Recalcular todas',
    bulkRunning: 'Recalculando…',
    bulkStartError: 'No se pudo iniciar el recálculo de las sucursales.',
    rowError: 'No se pudo recalcular el estado de la sucursal.',
} as const;

export type ComplianceRefreshOutcome = {
    tone: 'success' | 'warning';
    message: string;
};

function formatExceeded(limits: ExceededPlanLimit[]): string {
    return limits
        .map(
            (limit) =>
                `${PLAN_LIMIT_LABELS[limit.limite_codigo]} (usa ${limit.uso_actual}, el plan permite ${limit.limite_valor})`
        )
        .join(', ');
}

function sucursalLabel(item: { neg_nom: string; suc_nom: string }): string {
    return `${item.neg_nom} · ${item.suc_nom}`;
}

/** Resultado de recalcular una sucursal, con el estado previo que devuelve el back. */
export function sucursalRefreshOutcome(
    response: AdminComplianceResponse
): ComplianceRefreshOutcome {
    const {
        suc_billing_status: status,
        suc_billing_status_previo: previous,
        limites_excedidos: exceeded,
    } = response.data;
    if (status === 'ok') {
        return {
            tone: 'success',
            message:
                previous === 'suspended'
                    ? 'Suspensión levantada: la sucursal ya no está bloqueada por billing.'
                    : 'La sucursal está al día: no excede los límites de su plan.',
        };
    }
    const prefix = previous === 'suspended' ? 'Sigue suspendida' : 'Quedó suspendida';
    return { tone: 'warning', message: `${prefix}: excede ${formatExceeded(exceeded)}.` };
}

/** Una línea del resumen, con una key estable para la lista (dos sucursales pueden llamarse igual). */
export type ComplianceJobSummaryLine = {
    key: string;
    text: string;
};

export type ComplianceJobSummary = {
    tone: 'success' | 'warning';
    title: string;
    lines: ComplianceJobSummaryLine[];
};

export function complianceJobProgressLabel(job: AdminComplianceJob): string {
    // Entre que el back toma el lock y lista las sucursales, el total todavía es 0.
    if (job.total === 0 && job.procesadas === 0) {
        return 'Preparando el recálculo de sucursales…';
    }
    return `Recalculando sucursales: ${job.procesadas} de ${job.total}`;
}

/** Si un job ya no en curso terminó hace menos de `windowMs` (interrumpido: su último avance). */
export function complianceJobFinishedWithin(
    job: AdminComplianceJob,
    windowMs: number,
    now: number = Date.now()
): boolean {
    const finishedAt = Date.parse(job.terminado_at ?? job.actualizado_at);
    return Number.isFinite(finishedAt) && now - finishedAt < windowMs;
}

function jobTitle(job: AdminComplianceJob): string {
    if (job.estado === 'interrumpido' || job.estado === 'error') {
        return `El recálculo se cortó en ${job.procesadas} de ${job.total} sucursales`;
    }
    const recalculadas = job.procesadas - job.errores.length;
    return recalculadas === 1
        ? 'Se recalculó 1 sucursal'
        : `Se recalcularon ${recalculadas} sucursales`;
}

/** Resumen de un recálculo masivo que ya no está en curso. */
export function complianceJobSummary(job: AdminComplianceJob): ComplianceJobSummary {
    const { sin_cambios, levantadas, suspendidas, errores } = job;
    const lines: ComplianceJobSummaryLine[] = [];
    if (job.estado === 'interrumpido' || job.estado === 'error') {
        lines.push({
            key: 'interrumpido',
            text: 'Lo ya procesado quedó guardado. Podés volver a lanzarlo para completar el resto.',
        });
    }
    if (levantadas.length > 0) {
        lines.push({
            key: 'levantadas',
            text: `Suspensión levantada (${levantadas.length}): ${levantadas.map(sucursalLabel).join(', ')}.`,
        });
    }
    for (const item of suspendidas) {
        lines.push({
            key: `suspendida-${item.neg_id}-${item.suc_id}`,
            text: `Quedó suspendida ${sucursalLabel(item)}: excede ${formatExceeded(item.limites_excedidos)}.`,
        });
    }
    if (errores.length > 0) {
        lines.push({
            key: 'errores',
            text: `No se pudieron recalcular (${errores.length}): ${errores.map(sucursalLabel).join(', ')}.`,
        });
    }
    lines.push({ key: 'sin-cambios', text: `Sin cambios: ${sin_cambios}.` });

    const finishedClean =
        job.estado === 'terminado' && suspendidas.length === 0 && errores.length === 0;
    return {
        tone: finishedClean ? 'success' : 'warning',
        title: jobTitle(job),
        lines,
    };
}
