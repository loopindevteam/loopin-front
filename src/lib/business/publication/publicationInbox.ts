import type { PublicationRequest } from '@/types/domain/publication';
import { publicationStatusFromId } from '@/types/domain/publication';

export const PUBLICATION_INBOX = {
    title: 'Solicitudes de publicación',
    subtitle: 'Estado de revisión de tus productos',
    empty: 'No hay solicitudes de publicación para mostrar.',
    productLabel: 'Producto',
    manualReview: 'Revisión manual',
} as const;

/** id_tip_sol = 2 → producto */
export const PUBLICATION_TYPE_PRODUCT = 2 as const;

export function filterProductPublicationRequests(
    requests: readonly PublicationRequest[]
): PublicationRequest[] {
    return requests
        .filter((item) => item.id_tip_sol === PUBLICATION_TYPE_PRODUCT)
        .sort((a, b) => {
            const dateA = a.sol_pub_fec_request ?? '';
            const dateB = b.sol_pub_fec_request ?? '';
            return dateB.localeCompare(dateA);
        });
}

export function publicationRequestStatusLabel(
    request: PublicationRequest
): string {
    return {
        published: 'Publicado',
        under_review: 'En revisión',
        rejected: 'Rechazado',
        not_published: 'No publicado',
    }[publicationStatusFromId(request.id_est_sol)];
}

export function publicationRequestReviewComment(
    request: PublicationRequest
): string | null {
    return request.sol_pub_com_review_manual?.trim() || request.sol_pub_com?.trim() || null;
}
