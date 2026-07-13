import {
    PRODUCT_PUBLICATION_LABELS,
    PRODUCT_PUBLICATION_REASONS,
    PRODUCT_PUBLICATION_TONE,
    type ProductPublicationTone,
} from './productPublicationCopy';
import {
    publicationStatusFromId,
    type PublicationStatus,
} from '@/types/domain/publication';

type ProductPublicationStatusId = 9 | 10 | 11 | 12;

const DEFAULT_STATUS_ID = 12 satisfies ProductPublicationStatusId;

export interface ProductPublicationInput {
    pro_est?: number | null;
    pro_activo?: number | null;
}

export interface ProductPublicationState {
    status: PublicationStatus;
    label: string;
    tone: ProductPublicationTone;
    canPublish: boolean;
    canPublishReason: string | null;
    showEditWarning: boolean;
}

function normalizeStatusId(proEst: number | null | undefined): ProductPublicationStatusId {
    if (proEst === 9 || proEst === 10 || proEst === 11 || proEst === 12) {
        return proEst;
    }
    return DEFAULT_STATUS_ID;
}

function isActive(proActivo: number | null | undefined): boolean {
    return proActivo === 1;
}

export function resolveProductPublicationState(
    input: ProductPublicationInput
): ProductPublicationState {
    const status = publicationStatusFromId(normalizeStatusId(input.pro_est));
    const active = isActive(input.pro_activo);

    let canPublish = false;
    let canPublishReason: string | null = null;

    if (!active) {
        canPublishReason = PRODUCT_PUBLICATION_REASONS.inactive;
    } else if (status === 'published') {
        canPublishReason = PRODUCT_PUBLICATION_REASONS.alreadyPublished;
    } else if (status === 'under_review') {
        canPublishReason = PRODUCT_PUBLICATION_REASONS.underReview;
    } else if (status === 'not_published' || status === 'rejected') {
        canPublish = true;
    }

    const showEditWarning =
        status === 'published' || status === 'under_review';

    return {
        status,
        label: PRODUCT_PUBLICATION_LABELS[status],
        tone: PRODUCT_PUBLICATION_TONE[status],
        canPublish,
        canPublishReason,
        showEditWarning,
    };
}
