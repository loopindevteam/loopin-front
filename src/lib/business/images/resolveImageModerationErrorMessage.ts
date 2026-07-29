import { ApiDomainError, toApiDomainError } from '@/types/api/domain-error';
import { isApiHttpError } from '@/types/api/api-error';
import { IMAGE_MODERATION_COPY } from './imageModerationCopy';

function isImageModerationCode(code: ApiDomainError['code']): boolean {
    return (
        code === 'IMAGE_CONTENT_REJECTED' ||
        code === 'IMAGE_MODERATION_UNAVAILABLE'
    );
}

function normalizeImageModerationError(error: unknown): ApiDomainError | null {
    if (error instanceof ApiDomainError) {
        return isImageModerationCode(error.code) ? error : null;
    }

    if (isApiHttpError(error)) {
        const domain = toApiDomainError(error);
        return isImageModerationCode(domain.code) ? domain : null;
    }

    return null;
}

/** Mensaje UX para errores tipados de moderación de imagen; `null` si no aplica. */
export function resolveImageModerationErrorMessage(error: unknown): string | null {
    const domain = normalizeImageModerationError(error);
    if (!domain) return null;

    if (domain.code === 'IMAGE_CONTENT_REJECTED') {
        return IMAGE_MODERATION_COPY.contentRejected;
    }

    return IMAGE_MODERATION_COPY.unavailable;
}
