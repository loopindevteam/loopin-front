import {
    ApiHttpError,
    isApiHttpError,
    resolveApiDetailMessage,
    getErrorMessage,
    type ApiErrorBody,
} from '@/types/api-error';

export const AUTH_BACKEND_UNAVAILABLE_MESSAGE =
    'Servicio no disponible. Intentá más tarde.';

export const AUTH_BACKEND_UNAVAILABLE_CODE = 'auth/backend-unavailable';

/** Error tipado cuando la API o la sync de sesión no responden. */
export class AuthBackendUnavailableError extends Error {
    readonly code = AUTH_BACKEND_UNAVAILABLE_CODE;
    readonly status: number;

    constructor(message = AUTH_BACKEND_UNAVAILABLE_MESSAGE, status = 503) {
        super(message);
        this.name = 'AuthBackendUnavailableError';
        this.status = status;
    }
}

export function isAuthBackendUnavailableError(
    error: unknown
): error is AuthBackendUnavailableError {
    return (
        error instanceof AuthBackendUnavailableError ||
        (error instanceof Error &&
            'code' in error &&
            (error as { code?: string }).code === AUTH_BACKEND_UNAVAILABLE_CODE) ||
        (isApiHttpError(error) && error.status >= 500)
    );
}

export function authBackendUnavailableMessage(error: unknown): string {
    if (isApiHttpError(error) && error.status >= 500) {
        const detail = resolveApiDetailMessage(
            error.data ?? {},
            error.status,
            AUTH_BACKEND_UNAVAILABLE_MESSAGE
        );
        if (
            detail &&
            detail !== `HTTP ${error.status}` &&
            !/^http\s+\d{3}$/i.test(detail)
        ) {
            return detail;
        }
    }
    if (error instanceof Error && error.message.trim()) {
        const msg = getErrorMessage(error, AUTH_BACKEND_UNAVAILABLE_MESSAGE);
        if (msg !== 'Error desconocido' && !msg.includes('Failed to fetch')) {
            return msg;
        }
    }
    return AUTH_BACKEND_UNAVAILABLE_MESSAGE;
}

/** Lanza si el status HTTP indica backend caído / mantenimiento. */
export function throwIfAuthBackendUnavailable(
    status: number,
    data?: ApiErrorBody
): void {
    if (status < 500) return;
    const message = resolveApiDetailMessage(
        data ?? {},
        status,
        AUTH_BACKEND_UNAVAILABLE_MESSAGE
    );
    throw new AuthBackendUnavailableError(
        message === `HTTP ${status}`
            ? AUTH_BACKEND_UNAVAILABLE_MESSAGE
            : message,
        status
    );
}

/** Convierte fallos de red (TypeError Failed to fetch, etc.) en error tipado. */
export function toAuthBackendUnavailableError(error: unknown): AuthBackendUnavailableError {
    if (error instanceof AuthBackendUnavailableError) return error;
    if (isApiHttpError(error) && error.status >= 500) {
        return new AuthBackendUnavailableError(
            authBackendUnavailableMessage(error),
            error.status
        );
    }
    return new AuthBackendUnavailableError(AUTH_BACKEND_UNAVAILABLE_MESSAGE, 503);
}
