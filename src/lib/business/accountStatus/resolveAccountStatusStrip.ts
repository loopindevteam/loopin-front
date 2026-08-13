import type { PublicationRequest } from '@/types/domain/publication';
import type { PlanContext } from '@/lib/business/plan/buildPlanContext';
import {
    ACCOUNT_STATUS_COPY,
    COMMERCE_PUBLICATION_STATUS_HREF,
} from './accountStatusCopy';

export const PUBLICATION_TYPE_COMMERCE = 1 as const;
export const STATUS_UNDER_REVIEW = 10 as const;
export const STATUS_REJECTED = 11 as const;
export const STATUS_PUBLISHED = 9 as const;
export const STATUS_NOT_PUBLISHED = 12 as const;

export type AccountStatusVariant = 'info' | 'warning' | 'critical' | 'success';

export type AccountStatusKind = 'commerce_publication' | 'billing';

export interface AccountStatusItem {
    id: string;
    kind: AccountStatusKind;
    variant: AccountStatusVariant;
    label: string;
    cta?: { label: string; href: string; action?: 'republish_commerce' };
    priority: number;
}

export type CommercePublicationState =
    | 'under_review'
    | 'rejected'
    | 'not_published'
    | 'published'
    | 'unknown';

export interface ResolveCommercePublicationStateInput {
    /** Canonical publication status from sucursal.suc_est (preferred). */
    sucEst?: number | null;
    /** Fallback / nuance from solicitud_publicacion inbox. */
    publicationRequests?: readonly PublicationRequest[];
}

/**
 * Prefers an open commerce under_review solicitud when present (live inbox).
 * Otherwise uses `suc_est` on the sucursal. Falls back to the latest commerce
 * solicitud only when suc_est is missing (legacy cache / older APIs).
 */
function isPublicationRequestList(
    input: ResolveCommercePublicationStateInput | readonly PublicationRequest[]
): input is readonly PublicationRequest[] {
    return Array.isArray(input);
}

export function resolveCommercePublicationState(
    input: ResolveCommercePublicationStateInput | readonly PublicationRequest[] = {}
): CommercePublicationState {
    // Backward-compatible call site: resolveCommercePublicationState(requests)
    const normalized: ResolveCommercePublicationStateInput = isPublicationRequestList(input)
        ? { publicationRequests: input }
        : input;

    const requests = normalized.publicationRequests ?? [];
    const commerce = requests
        .filter((item) => item.id_tip_sol === PUBLICATION_TYPE_COMMERCE)
        .sort((a, b) =>
            (b.sol_pub_fec_request ?? '').localeCompare(a.sol_pub_fec_request ?? '')
        );

    const open = commerce.find((item) => item.id_est_sol === STATUS_UNDER_REVIEW);
    if (open) return 'under_review';

    const fromSucEst = commerceStateFromEstId(normalized.sucEst);
    if (fromSucEst !== 'unknown') {
        return fromSucEst;
    }

    if (commerce.length === 0) {
        return 'unknown';
    }

    const latest = commerce[0]!;
    return commerceStateFromEstId(latest.id_est_sol);
}

function commerceStateFromEstId(estId: number | null | undefined): CommercePublicationState {
    if (estId === STATUS_UNDER_REVIEW) return 'under_review';
    if (estId === STATUS_REJECTED) return 'rejected';
    if (estId === STATUS_PUBLISHED) return 'published';
    if (estId === STATUS_NOT_PUBLISHED) return 'not_published';
    return 'unknown';
}

export interface ResolveAccountStatusStripInput {
    publicationRequests: readonly PublicationRequest[];
    planContext: PlanContext | null;
    /** Canonical sucursal.suc_est when available. */
    sucEst?: number | null;
}

export function resolveAccountStatusStrip({
    publicationRequests,
    planContext,
    sucEst,
}: ResolveAccountStatusStripInput): AccountStatusItem[] {
    const items: AccountStatusItem[] = [];
    const commerceState = resolveCommercePublicationState({
        sucEst,
        publicationRequests,
    });

    if (commerceState === 'under_review') {
        items.push({
            id: 'commerce-under-review',
            kind: 'commerce_publication',
            variant: 'info',
            label: ACCOUNT_STATUS_COPY.publication.under_review,
            cta: {
                label: ACCOUNT_STATUS_COPY.cta.viewRequest,
                href: COMMERCE_PUBLICATION_STATUS_HREF,
            },
            priority: 90,
        });
    } else if (commerceState === 'rejected') {
        items.push({
            id: 'commerce-rejected',
            kind: 'commerce_publication',
            variant: 'critical',
            label: ACCOUNT_STATUS_COPY.publication.rejected,
            cta: {
                label: ACCOUNT_STATUS_COPY.cta.republish,
                href: COMMERCE_PUBLICATION_STATUS_HREF,
                action: 'republish_commerce',
            },
            priority: 95,
        });
    } else if (commerceState === 'not_published') {
        items.push({
            id: 'commerce-not-published',
            kind: 'commerce_publication',
            variant: 'warning',
            label: ACCOUNT_STATUS_COPY.publication.not_published,
            cta: {
                label: ACCOUNT_STATUS_COPY.cta.republish,
                href: COMMERCE_PUBLICATION_STATUS_HREF,
                action: 'republish_commerce',
            },
            priority: 80,
        });
    }
    // published / unknown: sin fila en strip (badge de config/sidebar usan el estado)

    if (planContext?.isSuspended) {
        items.push({
            id: 'billing-suspended',
            kind: 'billing',
            variant: 'critical',
            label: ACCOUNT_STATUS_COPY.billing.suspended,
            cta: {
                label: ACCOUNT_STATUS_COPY.cta.plan,
                href: '/res/plan',
            },
            priority: 100,
        });
    } else if (planContext && !planContext.isCompliant) {
        items.push({
            id: 'billing-not-compliant',
            kind: 'billing',
            variant: 'warning',
            label: ACCOUNT_STATUS_COPY.billing.notCompliant,
            cta: {
                label: ACCOUNT_STATUS_COPY.cta.plan,
                href: '/res/plan',
            },
            priority: 85,
        });
    }

    return items.sort((a, b) => b.priority - a.priority);
}

/** Primary row for the compact strip (highest priority). */
export function pickPrimaryAccountStatus(
    items: readonly AccountStatusItem[]
): AccountStatusItem | null {
    return items[0] ?? null;
}
