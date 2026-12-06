import { ApiDomainError, hasOwnApiCode } from '@/types/api/domain-error';
import { PRODUCT_PUBLICATION_REASONS } from './productPublicationCopy';
import { resolveImageModerationErrorMessage } from '@/lib/business/images/resolveImageModerationErrorMessage';

const BODY_SIZE_LIMIT_RE = /body exceeded|body size limit/i;

export function resolveProductMutationErrorMessage(error: unknown): string {
    const imageModerationMessage = resolveImageModerationErrorMessage(error);
    if (imageModerationMessage) return imageModerationMessage;

    // Con código propio (en revisión, cumpleaños no editable, límite del plan) el back
    // dice el motivo; un 409 sin código viene de un back anterior.
    if (
        error instanceof ApiDomainError &&
        error.status === 409 &&
        !hasOwnApiCode(error.apiCode)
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
