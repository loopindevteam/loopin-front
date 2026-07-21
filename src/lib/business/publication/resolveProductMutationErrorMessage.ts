import { ApiDomainError } from '@/types/api/domain-error';
import { PRODUCT_PUBLICATION_REASONS } from './productPublicationCopy';

const BODY_SIZE_LIMIT_RE = /body exceeded|body size limit/i;

export function resolveProductMutationErrorMessage(error: unknown): string {
    if (
        error instanceof ApiDomainError &&
        (error.code === 'CONFLICT' || error.status === 409)
    ) {
        return PRODUCT_PUBLICATION_REASONS.editConflict;
    }

    const raw = error instanceof Error ? error.message : '';
    if (BODY_SIZE_LIMIT_RE.test(raw)) {
        return PRODUCT_PUBLICATION_REASONS.imageTooLarge;
    }

    if (raw.trim()) return raw;
    return PRODUCT_PUBLICATION_REASONS.mutationFailed;
}
