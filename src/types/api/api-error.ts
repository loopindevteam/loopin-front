export interface ApiErrorBody {
    detail?: unknown;
    /** Resumen legible que el backend agrega a los 422 de validación. */
    mensaje?: string;
    message?: string;
    error?: string;
}

/** Error HTTP enriquecido lanzado por `ApiClient` */
export class ApiHttpError extends Error {
    readonly status: number;
    readonly data?: ApiErrorBody;
    readonly detail?: unknown;
    readonly response?: Response;

    constructor(
        message: string,
        status: number,
        data?: ApiErrorBody,
        response?: Response
    ) {
        super(message);
        this.name = "ApiHttpError";
        this.status = status;
        this.data = data;
        this.detail = data?.detail;
        this.response = response;
    }
}

export function isApiHttpError(error: unknown): error is ApiHttpError {
    return error instanceof ApiHttpError;
}

export const GENERIC_ERROR_MESSAGE =
    'Tuvimos un problema y no pudimos completar la operación. Intentá de nuevo en unos minutos.';

export const NETWORK_ERROR_MESSAGE =
    'No pudimos conectarnos con Loopin. Revisá tu conexión a internet e intentá de nuevo.';

export const TIMEOUT_ERROR_MESSAGE =
    'Loopin tardó demasiado en responder. Revisá si el cambio se guardó antes de volver a intentar.';

/** Mensaje por defecto para un status HTTP cuando la API no manda uno legible. */
export function messageForHttpStatus(status: number): string {
    switch (status) {
        case 400:
        case 422:
            return 'Revisá los datos ingresados e intentá de nuevo.';
        case 401:
            return 'Tu sesión venció. Iniciá sesión de nuevo.';
        case 403:
            return 'No tenés permisos para realizar esta acción.';
        case 404:
            return 'No encontramos lo que buscabas. Puede que se haya eliminado o que el dato no sea correcto.';
        case 409:
            return 'No pudimos completar la acción porque los datos cambiaron. Recargá la página e intentá de nuevo.';
        case 413:
            return 'El archivo es demasiado grande.';
        case 429:
            return 'Hiciste demasiados intentos seguidos. Esperá un minuto y volvé a intentar.';
        case 502:
        case 503:
        case 504:
            return 'El servicio no está disponible en este momento. Intentá de nuevo en unos minutos.';
        default:
            return GENERIC_ERROR_MESSAGE;
    }
}

function isNetworkErrorMessage(normalized: string): boolean {
    return (
        normalized.startsWith('network error:') ||
        normalized.includes('failed to fetch') ||
        normalized === 'load failed' ||
        normalized.includes('networkerror when attempting to fetch resource') ||
        normalized.includes('network request failed')
    );
}

function isTimeoutErrorMessage(normalized: string): boolean {
    return (
        normalized.startsWith('api timeout after') ||
        normalized.includes('signal timed out')
    );
}

/**
 * Mensajes internos de Next/runtime que no deben mostrarse al usuario
 * (p. ej. digests de Server Components / Server Actions en producción).
 */
export function isNonUserFacingErrorMessage(message: string): boolean {
    const normalized = message.trim().toLowerCase();
    if (!normalized) return true;

    return (
        normalized.includes('an error occurred in the server components render') ||
        normalized.includes('server components render') ||
        normalized.includes('digest property') ||
        normalized.includes('omitted in production') ||
        normalized.includes('omitted in production builds') ||
        normalized.includes('internal server error') ||
        normalized.startsWith('rate limit exceeded') ||
        /^http\s+\d{3}$/i.test(normalized) ||
        /^error:\s*http\s+\d{3}$/i.test(normalized) ||
        /^http error! status: \d{3}$/i.test(normalized) ||
        isNetworkErrorMessage(normalized) ||
        isTimeoutErrorMessage(normalized)
    );
}

/** Devuelve un mensaje seguro para UI; nunca expone digests ni textos internos. */
export function toUserFacingMessage(
    message: string | null | undefined,
    fallback = GENERIC_ERROR_MESSAGE
): string {
    const normalized = typeof message === 'string' ? message.trim().toLowerCase() : '';
    if (isNetworkErrorMessage(normalized)) return NETWORK_ERROR_MESSAGE;
    if (isTimeoutErrorMessage(normalized)) return TIMEOUT_ERROR_MESSAGE;
    if (normalized.startsWith('rate limit exceeded')) return messageForHttpStatus(429);
    if (typeof message !== 'string' || !normalized || isNonUserFacingErrorMessage(message)) {
        return fallback;
    }
    return message.trim();
}

function validationIssueMessage(item: unknown): string {
    if (item && typeof item === 'object' && 'msg' in item) {
        const msg = (item as { msg?: unknown }).msg;
        return typeof msg === 'string' ? msg.trim() : '';
    }
    if (typeof item === 'string') return item.trim();
    return '';
}

/**
 * Extrae texto legible del `detail` de FastAPI (string | validación | objeto tipado).
 */
export function resolveApiDetailMessage(
    errorData: ApiErrorBody,
    status: number,
    fallback?: string
): string {
    const defaultFallback = fallback ?? messageForHttpStatus(status);
    const detail = errorData.detail;

    if (detail !== undefined && detail !== null) {
        if (typeof detail === 'string' && detail.trim()) {
            return detail.trim();
        }

        if (Array.isArray(detail) && detail.length > 0) {
            // El backend resume los 422 en `mensaje`, con el nombre del campo.
            if (typeof errorData.mensaje === 'string' && errorData.mensaje.trim()) {
                return errorData.mensaje.trim();
            }
            const joined = [...new Set(detail.map(validationIssueMessage).filter(Boolean))].join(' ');
            if (joined) return joined;
        } else if (typeof detail === 'object') {
            const record = detail as {
                mensaje?: unknown;
                message?: unknown;
            };
            if (typeof record.mensaje === 'string' && record.mensaje.trim()) {
                return record.mensaje.trim();
            }
            if (typeof record.message === 'string' && record.message.trim()) {
                return record.message.trim();
            }
        } else if (String(detail).trim()) {
            return String(detail).trim();
        }
    }

    if (typeof errorData.mensaje === 'string' && errorData.mensaje.trim()) {
        return errorData.mensaje.trim();
    }
    if (typeof errorData.message === 'string' && errorData.message.trim()) {
        return errorData.message.trim();
    }
    if (typeof errorData.error === 'string' && errorData.error.trim()) {
        return errorData.error.trim();
    }

    return defaultFallback;
}

/** Código tipado (`detail.code`) de una respuesta de error de la API, si lo trae. */
export function getApiErrorCode(error: unknown): string | null {
    if (!error || typeof error !== 'object') return null;
    const record = error as { code?: unknown; detail?: unknown; data?: { detail?: unknown } };
    const detail = record.detail ?? record.data?.detail;
    if (detail && typeof detail === 'object' && !Array.isArray(detail)) {
        const code = (detail as { code?: unknown }).code;
        if (typeof code === 'string') return code;
    }
    return null;
}

export function getErrorMessage(error: unknown, fallback = GENERIC_ERROR_MESSAGE): string {
    if (error instanceof Error) {
        return toUserFacingMessage(error.message, fallback);
    }
    if (typeof error === "string") {
        return toUserFacingMessage(error, fallback);
    }
    return fallback;
}

/** Forma mínima de errores de Firebase Auth (`error.code`, `error.message`) */
export interface FirebaseAuthErrorLike {
    code?: string;
    message?: string;
}

export function asFirebaseAuthError(error: unknown): FirebaseAuthErrorLike {
    if (error && typeof error === "object") {
        const record = error as Record<string, unknown>;
        return {
            code: typeof record.code === "string" ? record.code : undefined,
            message:
                typeof record.message === "string"
                    ? record.message
                    : getErrorMessage(error, ""),
        };
    }
    return { message: getErrorMessage(error) };
}
