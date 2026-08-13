import { toUserFacingMessage } from './api-error';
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
                    'Error desconocido'
                ),
                status: domainError.status,
                detail: domainError.detail,
                body: domainError.body,
                fieldErrors: domainError.fieldErrors,
            },
        };
    }
}

export function unwrapActionResult<T>(result: ActionResult<T>): T {
    if (result.ok) return result.data;
    throw new ApiDomainError(result.error);
}

