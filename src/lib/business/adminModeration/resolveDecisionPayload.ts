import {
    publicationDecisionRequestSchema,
    type PublicationDecisionRequest,
} from '@/types/domain/publication';
import { ApiDomainError } from '@/types/api/domain-error';
import { ADMIN_MODERATION_COPY } from './adminModerationCopy';

export interface ResolveDecisionPayloadInput {
    comment?: string | null;
}

/**
 * Admin decision body: only `{}` or `{ sol_pub_com }`.
 * Rejects any extra fields via the shared Zod schema.
 */
export function resolveDecisionPayload(
    input: ResolveDecisionPayloadInput = {}
): PublicationDecisionRequest {
    const trimmed = input.comment?.trim();
    const payload: PublicationDecisionRequest =
        trimmed && trimmed.length > 0 ? { sol_pub_com: trimmed } : {};

    return publicationDecisionRequestSchema.parse(payload);
}

export function resolveAdminDecisionErrorMessage(error: unknown): string {
    if (error instanceof ApiDomainError) {
        if (
            error.code === 'PLAN_LIMIT_REACHED' ||
            (error.status === 409 &&
                typeof error.detail === 'object' &&
                error.detail != null &&
                (error.detail as { code?: string }).code === 'PLAN_LIMIT_REACHED')
        ) {
            return ADMIN_MODERATION_COPY.toasts.limit409;
        }
        if (
            error.code === 'FEATURE_NOT_INCLUDED' ||
            (error.status === 403 &&
                typeof error.detail === 'object' &&
                error.detail != null &&
                (error.detail as { code?: string }).code ===
                    'PLAN_FEATURE_NOT_AVAILABLE')
        ) {
            return ADMIN_MODERATION_COPY.toasts.feature403;
        }
        if (error.status === 409) {
            return ADMIN_MODERATION_COPY.toasts.limit409;
        }
        return error.message || ADMIN_MODERATION_COPY.toasts.error;
    }
    return ADMIN_MODERATION_COPY.toasts.error;
}
