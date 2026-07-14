import type { PublicationRequest } from '@/types/domain/publication';
import { publicationStatusFromId } from '@/types/domain/publication';
import { PUBLICATION_STATUS_LABELS } from './productPublicationCopy';

export const PUBLICATION_INBOX = {
    title: 'Solicitudes de publicación',
    subtitle: 'Estado de revisión de productos y comercio',
    empty: 'No hay solicitudes de publicación para mostrar.',
    pendingEmpty: 'No hay solicitudes pendientes.',
    historyToggle: 'Historial',
    productLabel: 'Producto',
    commerceLabel: 'Comercio',
    manualReview: 'Revisión manual',
    reviewedAt: 'Revisado',
} as const;

/** Comentarios máquina del moderador IA (`Estado: APROBADO` / `Estado: RECHAZADO...`). */
const AUTO_MODERATION_STATUS_COMMENT =
    /^Estado:\s*(APROBADO|RECHAZADO)\b/i;

/** id_tip_sol = 1 → comercio, 2 → producto */
export const PUBLICATION_TYPE_COMMERCE = 1 as const;
export const PUBLICATION_TYPE_PRODUCT = 2 as const;

export type PublicationInboxDateParts = {
    dateLabel: string;
    timeLabel: string;
};

/** Ej: { dateLabel: "Miércoles 14 de julio", timeLabel: "12:25" } */
export function formatPublicationInboxDate(
    value: string | null | undefined
): PublicationInboxDateParts | null {
    if (!value) return null;
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;

    const rawDate = date
        .toLocaleDateString('es-AR', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
        })
        .replace(',', '');
    const dateLabel = rawDate.charAt(0).toUpperCase() + rawDate.slice(1);

    const timeLabel = date.toLocaleTimeString('es-AR', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
    });

    return { dateLabel, timeLabel };
}

export function formatPublicationInboxDateLine(
    value: string | null | undefined
): string | null {
    const parts = formatPublicationInboxDate(value);
    if (!parts) return null;
    return `${parts.dateLabel} · ${parts.timeLabel}`;
}

export function publicationRequestTypeLabel(request: PublicationRequest): string {
    return request.id_tip_sol === PUBLICATION_TYPE_COMMERCE
        ? PUBLICATION_INBOX.commerceLabel
        : PUBLICATION_INBOX.productLabel;
}

/** En revisión o rechazado → requiere atención en el inbox. */
export function isPublicationInboxPending(request: PublicationRequest): boolean {
    const status = publicationStatusFromId(request.id_est_sol);
    return status === 'under_review' || status === 'rejected';
}

export function partitionPublicationInbox(
    requests: readonly PublicationRequest[]
): {
    pending: PublicationRequest[];
    history: PublicationRequest[];
} {
    const sorted = sortPublicationRequests(requests);
    const pending: PublicationRequest[] = [];
    const history: PublicationRequest[] = [];

    for (const request of sorted) {
        if (isPublicationInboxPending(request)) {
            pending.push(request);
        } else {
            history.push(request);
        }
    }

    return { pending, history };
}

/** Fecha compacta para la fila: pendiente = solicitud; historial = revisión si hay. */
export function publicationRequestInboxDateLine(
    request: PublicationRequest,
    mode: 'pending' | 'history'
): string | null {
    if (mode === 'history') {
        return (
            formatPublicationInboxDateLine(request.sol_pub_fec_review) ??
            formatPublicationInboxDateLine(request.sol_pub_fec_request)
        );
    }

    const requested = formatPublicationInboxDateLine(request.sol_pub_fec_request);
    const status = publicationStatusFromId(request.id_est_sol);
    if (status !== 'rejected') return requested;

    const reviewed = formatPublicationInboxDateLine(request.sol_pub_fec_review);
    if (!requested) return reviewed;
    if (!reviewed) return requested;
    return `${requested} · ${PUBLICATION_INBOX.reviewedAt} ${reviewed}`;
}

export function sortPublicationRequests(
    requests: readonly PublicationRequest[]
): PublicationRequest[] {
    return [...requests].sort((a, b) => {
        const dateA = a.sol_pub_fec_request ?? '';
        const dateB = b.sol_pub_fec_request ?? '';
        return dateB.localeCompare(dateA);
    });
}

/** @deprecated Prefer sortPublicationRequests — includes commerce + products */
export function filterProductPublicationRequests(
    requests: readonly PublicationRequest[]
): PublicationRequest[] {
    return sortPublicationRequests(
        requests.filter((item) => item.id_tip_sol === PUBLICATION_TYPE_PRODUCT)
    );
}

export function publicationRequestSubjectLabel(
    request: PublicationRequest
): string {
    if (request.id_tip_sol === PUBLICATION_TYPE_COMMERCE) {
        return (
            request.suc_nom?.trim() ||
            request.neg_nom?.trim() ||
            PUBLICATION_INBOX.commerceLabel
        );
    }
    return (
        request.pro_nom?.trim() ||
        (request.pro_id
            ? `${PUBLICATION_INBOX.productLabel} #${request.pro_id}`
            : PUBLICATION_INBOX.productLabel)
    );
}

export function publicationRequestStatusLabel(
    request: PublicationRequest
): string {
    return PUBLICATION_STATUS_LABELS[publicationStatusFromId(request.id_est_sol)];
}

/** Quita labels máquina; conserva el motivo si viene en `Estado: RECHAZADO. Motivo: …`. */
export function sanitizePublicationReviewComment(
    value: string | null | undefined
): string | null {
    const trimmed = value?.trim();
    if (!trimmed) return null;

    if (!AUTO_MODERATION_STATUS_COMMENT.test(trimmed)) {
        return trimmed;
    }

    const motivo = trimmed.match(/Motivo:\s*(.+)$/i)?.[1]?.trim();
    return motivo || null;
}

export function publicationRequestReviewComment(
    request: PublicationRequest
): string | null {
    return (
        sanitizePublicationReviewComment(request.sol_pub_com_review_manual) ||
        sanitizePublicationReviewComment(request.sol_pub_com)
    );
}
