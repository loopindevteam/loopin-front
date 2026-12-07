import {
    isApiHttpError,
    resolveApiDetailMessage,
    getErrorMessage,
    GENERIC_ERROR_MESSAGE,
    NETWORK_ERROR_MESSAGE,
    TIMEOUT_ERROR_MESSAGE,
} from '@/types/api-error';

export const AUTH_BACKEND_UNAVAILABLE_MESSAGE =
    'Loopin no está disponible en este momento. Intentá de nuevo en unos minutos.';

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
        return resolveApiDetailMessage(
            error.data ?? {},
            error.status,
            AUTH_BACKEND_UNAVAILABLE_MESSAGE
        );
    }
    if (error instanceof Error && error.message.trim()) {
        const msg = getErrorMessage(error, AUTH_BACKEND_UNAVAILABLE_MESSAGE);
        if (
            msg !== GENERIC_ERROR_MESSAGE &&
            msg !== NETWORK_ERROR_MESSAGE &&
            msg !== TIMEOUT_ERROR_MESSAGE
        ) {
            return msg;
        }
    }
    return AUTH_BACKEND_UNAVAILABLE_MESSAGE;
}
