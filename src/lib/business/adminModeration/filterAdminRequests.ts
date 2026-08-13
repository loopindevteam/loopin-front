import type { PublicationRequest } from '@/types/domain/publication';
import {
    publicationStatusFromId,
    type PublicationStatus,
} from '@/types/domain/publication';
import { PUBLICATION_STATUS_LABELS } from '@/lib/business/publication/productPublicationCopy';
import {
    ADMIN_MODERATION_COPY,
    ADMIN_PUBLICATION_TYPE_COMMERCE,
    ADMIN_PUBLICATION_TYPE_PRODUCT,
    ADMIN_STATUS_NOT_PUBLISHED,
    ADMIN_STATUS_PUBLISHED,
    ADMIN_STATUS_REJECTED,
    ADMIN_STATUS_UNDER_REVIEW,
    type AdminStatusFilter,
} from './adminModerationCopy';

export type AdminModerationScope = 'comercios' | 'productos';

export function tipSolForScope(scope: AdminModerationScope): 1 | 2 {
    return scope === 'comercios'
        ? ADMIN_PUBLICATION_TYPE_COMMERCE
        : ADMIN_PUBLICATION_TYPE_PRODUCT;
}

export const ADMIN_STATUS_FILTER_OPTIONS: ReadonlyArray<{
    value: AdminStatusFilter;
    label: string;
}> = [
    {
        value: 'under_review',
        label: ADMIN_MODERATION_COPY.filters.status.under_review,
    },
    {
        value: 'published',
        label: ADMIN_MODERATION_COPY.filters.status.published,
    },
    {
        value: 'rejected',
        label: ADMIN_MODERATION_COPY.filters.status.rejected,
    },
    {
        value: 'not_published',
        label: ADMIN_MODERATION_COPY.filters.status.not_published,
    },
    { value: 'all', label: ADMIN_MODERATION_COPY.filters.status.all },
];

export type AdminManualReviewFilter = 'all' | 'manual';

export const ADMIN_MANUAL_REVIEW_FILTER_OPTIONS: ReadonlyArray<{
    value: AdminManualReviewFilter;
    label: string;
}> = [
    {
        value: 'all',
        label: ADMIN_MODERATION_COPY.filters.reviewAll,
    },
    {
        value: 'manual',
        label: ADMIN_MODERATION_COPY.filters.onlyManual,
    },
];

const STATUS_ID_BY_FILTER: Record<
    Exclude<AdminStatusFilter, 'all'>,
    9 | 10 | 11 | 12
> = {
    published: ADMIN_STATUS_PUBLISHED,
    under_review: ADMIN_STATUS_UNDER_REVIEW,
    rejected: ADMIN_STATUS_REJECTED,
    not_published: ADMIN_STATUS_NOT_PUBLISHED,
};

export function idEstSolForStatusFilter(
    filter: AdminStatusFilter
): 9 | 10 | 11 | 12 | undefined {
    if (filter === 'all') return undefined;
    return STATUS_ID_BY_FILTER[filter];
}

export function canAdminDecideRequest(
    request: Pick<PublicationRequest, 'id_est_sol'>
): boolean {
    return request.id_est_sol === ADMIN_STATUS_UNDER_REVIEW;
}

export function adminRequestStatusLabel(
    request: Pick<PublicationRequest, 'id_est_sol'>
): string {
    return PUBLICATION_STATUS_LABELS[publicationStatusFromId(request.id_est_sol)];
}

const STATUS_BADGE_CLASSES: Record<PublicationStatus, string> = {
    published: 'border-emerald-200 bg-emerald-50 text-emerald-800',
    under_review: 'border-sky-200 bg-sky-50 text-sky-800',
    rejected: 'border-red-200 bg-red-50 text-red-700',
    not_published: 'border-gray-200 bg-gray-100 text-gray-700',
};

export function adminRequestStatusBadgeClass(
    request: Pick<PublicationRequest, 'id_est_sol'>
): string {
    const status = publicationStatusFromId(request.id_est_sol);
    return `inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${STATUS_BADGE_CLASSES[status]}`;
}

export function emptyMessageForAdminFilter(
    scope: AdminModerationScope,
    filter: AdminStatusFilter
): string {
    const copy =
        scope === 'comercios'
            ? ADMIN_MODERATION_COPY.comercios
            : ADMIN_MODERATION_COPY.productos;

    switch (filter) {
        case 'published':
            return copy.emptyPublished;
        case 'rejected':
            return copy.emptyRejected;
        case 'not_published':
            return copy.emptyNotPublished;
        case 'all':
            return copy.emptyAll;
        case 'under_review':
        default:
            return copy.emptyUnderReview;
    }
}

/** Fallback client-side filter — prefer server query params when available. */
export function filterAdminRequests(input: {
    requests: readonly PublicationRequest[];
    scope: AdminModerationScope;
}): PublicationRequest[] {
    const tipSol = tipSolForScope(input.scope);
    return [...input.requests].filter((item) => item.id_tip_sol === tipSol);
}

export function adminRequestSubjectLabel(
    request: PublicationRequest,
    scope: AdminModerationScope
): string {
    if (scope === 'productos') {
        return (
            request.pro_nom?.trim() ||
            (request.pro_id ? `Producto #${request.pro_id}` : 'Producto')
        );
    }
    return request.suc_nom?.trim() || request.neg_nom?.trim() || 'Comercio';
}

export function adminRequestBusinessLabel(request: PublicationRequest): string {
    return request.neg_nom?.trim() || `Negocio #${request.neg_id}`;
}

export function adminRequestBranchLabel(request: PublicationRequest): string {
    return request.suc_nom?.trim() || `Sucursal #${request.suc_id}`;
}
