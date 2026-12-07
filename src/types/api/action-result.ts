import {
    GENERIC_ERROR_MESSAGE,
    messageForHttpStatus,
    toUserFacingMessage,
} from './api-error';
import {
    ApiDomainError,
    toApiDomainError,
    type ApiDomainErrorCode,
    type ApiFieldErrors,
} from './domain-error';

export interface ActionErrorPayload {
    code: ApiDomainErrorCode;
    message: string;
    status?: number;
    detail?: unknown;
    body?: unknown;
    fieldErrors?: ApiFieldErrors;
    /** Código del back; `code` es la categoría para la UI. */
    apiCode?: string | null;
    params?: Record<string, unknown>;
    requestId?: string | null;
}

export type ActionResult<T> =
    | { ok: true; data: T }
    | { ok: false; error: ActionErrorPayload };

export async function toActionResult<T>(
    operation: () => Promise<T>
): Promise<ActionResult<T>> {
    try {
        return { ok: true, data: await operation() };
    } catch (error) {
        const domainError = toApiDomainError(error);
        return {
            ok: false,
            error: {
                code: domainError.code,
                message: toUserFacingMessage(
                    domainError.message,
                    domainError.status
                        ? messageForHttpStatus(domainError.status)
                        : GENERIC_ERROR_MESSAGE
                ),
                status: domainError.status,
                detail: domainError.detail,
                body: domainError.body,
                fieldErrors: domainError.fieldErrors,
                apiCode: domainError.apiCode,
                params: domainError.params,
                requestId: domainError.requestId,
            },
        };
    }
}

export function unwrapActionResult<T>(result: ActionResult<T>): T {
    if (result.ok) return result.data;
    throw new ApiDomainError(result.error);
}

