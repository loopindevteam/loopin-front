import {
    ApiHttpError,
    GENERIC_ERROR_MESSAGE,
    NETWORK_ERROR_MESSAGE,
    isApiHttpError,
    toUserFacingMessage,
    type ApiErrorCode,
    type ApiProblemFieldError,
} from './api-error';

export type ApiDomainErrorCode =
    | 'UNAUTHENTICATED'
    | 'EMAIL_NOT_VERIFIED'
    | 'FORBIDDEN'
    | 'FEATURE_NOT_INCLUDED'
    | 'PLAN_LIMIT_REACHED'
    | 'CONFLICT'
    | 'VALIDATION_ERROR'
    | 'IMAGE_CONTENT_REJECTED'
    | 'IMAGE_MODERATION_UNAVAILABLE'
    | 'TYC_ACCEPTANCE_REQUIRED'
    | 'TYC_VERSION_OUTDATED'
    | 'TYC_NOT_CONFIGURED'
    | 'NOT_FOUND'
    | 'CARD_INACTIVE'
    | 'USER_INACTIVE'
    | 'RATE_LIMITED'
    | 'PAYMENT_PROVIDER_ERROR'
    | 'INVALID_RESPONSE'
    | 'NETWORK_ERROR'
    | 'UNKNOWN';

export interface ApiFieldErrors {
    formErrors?: string[];
    fieldErrors?: Record<string, string[] | undefined>;
}

export const INVALID_RESPONSE_MESSAGE =
    'Recibimos una respuesta inesperada. Intentá de nuevo en unos minutos.';

export class ApiDomainError extends Error {
    readonly code: ApiDomainErrorCode;
    readonly status?: number;
    readonly detail?: unknown;
    readonly body?: unknown;
    readonly fieldErrors?: ApiFieldErrors;
    readonly cause?: unknown;
    /** Código del back (`PLAN_LIMIT_REACHED`, `NOT_FOUND`...); `code` es la categoría. */
    readonly apiCode: string | null;
    readonly params?: Record<string, unknown>;
    readonly requestId: string | null;

    constructor(options: {
        code: ApiDomainErrorCode;
        message: string;
        status?: number;
        detail?: unknown;
        body?: unknown;
        fieldErrors?: ApiFieldErrors;
        cause?: unknown;
        apiCode?: string | null;
        params?: Record<string, unknown>;
        requestId?: string | null;
    }) {
        super(options.message);
        this.name = 'ApiDomainError';
        this.code = options.code;
        this.status = options.status;
        this.detail = options.detail;
        this.body = options.body;
        this.fieldErrors = options.fieldErrors;
        this.cause = options.cause;
        this.apiCode = options.apiCode ?? null;
        this.params = options.params;
        this.requestId = options.requestId ?? null;
    }

    static invalidResponse(
        context: string,
        fieldErrors: ApiFieldErrors,
        body: unknown
    ): ApiDomainError {
        // El mensaje lo puede ver el usuario: la ruta queda en `detail` y en el log.
        return new ApiDomainError({
            code: 'INVALID_RESPONSE',
            message: INVALID_RESPONSE_MESSAGE,
            detail: { context },
            body,
            fieldErrors,
        });
    }
}

/**
 * Códigos del back con categoría propia. El resto se categoriza por status
 * (`categoryForStatus`).
 */
const CATEGORY_BY_API_CODE: Partial<Record<ApiErrorCode | 'FEATURE_NOT_INCLUDED', ApiDomainErrorCode>> = {
    PLAN_LIMIT_REACHED: 'PLAN_LIMIT_REACHED',
    PLAN_FEATURE_NOT_AVAILABLE: 'FEATURE_NOT_INCLUDED',
    FEATURE_NOT_INCLUDED: 'FEATURE_NOT_INCLUDED',
    IMAGE_CONTENT_REJECTED: 'IMAGE_CONTENT_REJECTED',
    IMAGE_MODERATION_UNAVAILABLE: 'IMAGE_MODERATION_UNAVAILABLE',
    TYC_ACCEPTANCE_REQUIRED: 'TYC_ACCEPTANCE_REQUIRED',
    TYC_VERSION_OUTDATED: 'TYC_VERSION_OUTDATED',
    TYC_NOT_CONFIGURED: 'TYC_NOT_CONFIGURED',
    EMAIL_NOT_VERIFIED: 'EMAIL_NOT_VERIFIED',
    CARD_INACTIVE: 'CARD_INACTIVE',
    USER_INACTIVE: 'USER_INACTIVE',
};

function categoryForStatus(status: number): ApiDomainErrorCode {
    if (status === 403) return 'FORBIDDEN';
    if (status === 404) return 'NOT_FOUND';
    if (status === 409) return 'CONFLICT';
    if (status === 400 || status === 422) return 'VALIDATION_ERROR';
    if (status === 429) return 'RATE_LIMITED';
    if (status === 502) return 'PAYMENT_PROVIDER_ERROR';
    return 'UNKNOWN';
}

function messageIncludes(error: ApiHttpError, value: string): boolean {
    return error.message.toLocaleLowerCase('es').includes(value);
}

/**
 * Códigos que el back asigna por status a un error que solo traía texto
 * (`_STATUS_DEFAULT_CODES` de `error_codes.py`, más `SERVICE_UNAVAILABLE` para el
 * resto de los 5xx).
 */
const STATUS_DEFAULT_API_CODES = new Set<string>([
    'BAD_REQUEST',
    'UNAUTHENTICATED',
    'FORBIDDEN',
    'NOT_FOUND',
    'METHOD_NOT_ALLOWED',
    'CONFLICT',
    'VALIDATION_ERROR',
    'RATE_LIMITED',
    'INTERNAL_ERROR',
    'SERVICE_UNAVAILABLE',
]);

/**
 * Si el error trae un código propio del catálogo. Sin código, o con el genérico de su
 * status, viene de un back anterior y cada consumidor aplica su fallback. Se simplifica
 * en la Fase 8 del plan de errores.
 */
export function hasOwnApiCode(apiCode: string | null | undefined): boolean {
    return Boolean(apiCode) && !STATUS_DEFAULT_API_CODES.has(apiCode as string);
}

/**
 * Textos del back que todavía no mandan un código propio. Solo aplican si la
 * respuesta no trae código o trae el genérico de su status. Se borran en la
 * Fase 8 del plan de errores.
 */
function legacyCategoryFromMessage(error: ApiHttpError): ApiDomainErrorCode | null {
    if (error.status === 403 && messageIncludes(error, 'no verificado')) return 'EMAIL_NOT_VERIFIED';
    if (error.status === 403 && messageIncludes(error, 'no esta disponible')) {
        return 'FEATURE_NOT_INCLUDED';
    }
    if (error.status === 409 && messageIncludes(error, 'limite')) return 'PLAN_LIMIT_REACHED';
    return null;
}

function categoryFor(error: ApiHttpError): ApiDomainErrorCode {
    if (error.status === 401) return 'UNAUTHENTICATED';
    const byCode = error.apiCode
        ? CATEGORY_BY_API_CODE[error.apiCode as keyof typeof CATEGORY_BY_API_CODE]
        : undefined;
    if (byCode) return byCode;
    if (!hasOwnApiCode(error.apiCode)) {
        const legacy = legacyCategoryFromMessage(error);
        if (legacy) return legacy;
    }
    return categoryForStatus(error.status);
}

function toApiFieldErrors(fieldErrors: ApiProblemFieldError[]): ApiFieldErrors | undefined {
    if (fieldErrors.length === 0) return undefined;
    const byField: Record<string, string[]> = {};
    for (const { campo, detail } of fieldErrors) {
        byField[campo] = [...(byField[campo] ?? []), detail];
    }
    return { fieldErrors: byField };
}

export function toApiDomainError(error: unknown): ApiDomainError {
    if (error instanceof ApiDomainError) return error;

    if (isApiHttpError(error)) {
        // En la forma anterior, `detail.mensaje` gana sobre el mensaje armado por
        // el cliente; en Problem Details, `error.message` ya es el `detail`.
        const legacyMensaje =
            error.detail &&
            typeof error.detail === 'object' &&
            typeof (error.detail as { mensaje?: unknown }).mensaje === 'string'
                ? String((error.detail as { mensaje: string }).mensaje)
                : null;

        return new ApiDomainError({
            code: categoryFor(error),
            message: legacyMensaje ?? error.message,
            status: error.status,
            detail: error.detail,
            body: error.data,
            fieldErrors: toApiFieldErrors(error.fieldErrors),
            cause: error,
            apiCode: error.apiCode,
            params: error.params,
            requestId: error.requestId,
        });
    }

    if (
        error instanceof Error &&
        (
            (error instanceof TypeError && error.message.toLowerCase().includes('fetch')) ||
            error.message.toLowerCase().startsWith('network error:')
        )
    ) {
        return new ApiDomainError({
            code: 'NETWORK_ERROR',
            message: NETWORK_ERROR_MESSAGE,
            cause: error,
        });
    }

    return new ApiDomainError({
        code: 'UNKNOWN',
        message: toUserFacingMessage(
            error instanceof Error ? error.message : undefined,
            GENERIC_ERROR_MESSAGE
        ),
        cause: error,
    });
}

export function isApiDomainError(error: unknown): error is ApiDomainError {
    return error instanceof ApiDomainError;
}
