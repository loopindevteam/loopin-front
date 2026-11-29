import {
    ApiHttpError,
    GENERIC_ERROR_MESSAGE,
    NETWORK_ERROR_MESSAGE,
    getApiErrorCode,
    isApiHttpError,
    toUserFacingMessage,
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

export class ApiDomainError extends Error {
    readonly code: ApiDomainErrorCode;
    readonly status?: number;
    readonly detail?: unknown;
    readonly body?: unknown;
    readonly fieldErrors?: ApiFieldErrors;
    readonly cause?: unknown;

    constructor(options: {
        code: ApiDomainErrorCode;
        message: string;
        status?: number;
        detail?: unknown;
        body?: unknown;
        fieldErrors?: ApiFieldErrors;
        cause?: unknown;
    }) {
        super(options.message);
        this.name = 'ApiDomainError';
        this.code = options.code;
        this.status = options.status;
        this.detail = options.detail;
        this.body = options.body;
        this.fieldErrors = options.fieldErrors;
        this.cause = options.cause;
    }

    static invalidResponse(
        context: string,
        fieldErrors: ApiFieldErrors,
        body: unknown
    ): ApiDomainError {
        return new ApiDomainError({
            code: 'INVALID_RESPONSE',
            message: `La API devolvió una respuesta inválida para ${context}`,
            body,
            fieldErrors,
        });
    }
}

function messageIncludes(error: ApiHttpError, value: string): boolean {
    return error.message.toLocaleLowerCase('es').includes(value);
}

function getFastApiFieldErrors(detail: unknown): ApiFieldErrors | undefined {
    if (!Array.isArray(detail)) return undefined;

    const fieldErrors: Record<string, string[]> = {};
    const formErrors: string[] = [];

    for (const issue of detail) {
        if (!issue || typeof issue !== 'object') continue;
        const record = issue as { loc?: unknown; msg?: unknown };
        const message = typeof record.msg === 'string' ? record.msg : 'Valor inválido';
        const path = Array.isArray(record.loc)
            ? record.loc.filter((part) => part !== 'body').map(String).join('.')
            : '';
        if (!path) {
            formErrors.push(message);
            continue;
        }
        fieldErrors[path] = [...(fieldErrors[path] ?? []), message];
    }

    return {
        ...(formErrors.length ? { formErrors } : {}),
        ...(Object.keys(fieldErrors).length ? { fieldErrors } : {}),
    };
}

export function toApiDomainError(error: unknown): ApiDomainError {
    if (error instanceof ApiDomainError) return error;

    if (isApiHttpError(error)) {
        let code: ApiDomainErrorCode = 'UNKNOWN';
        const typedCode = getApiErrorCode({ detail: error.detail });

        if (error.status === 401) code = 'UNAUTHENTICATED';
        else if (typedCode === 'PLAN_LIMIT_REACHED') code = 'PLAN_LIMIT_REACHED';
        else if (
            typedCode === 'PLAN_FEATURE_NOT_AVAILABLE' ||
            typedCode === 'FEATURE_NOT_INCLUDED'
        ) {
            code = 'FEATURE_NOT_INCLUDED';
        } else if (typedCode === 'IMAGE_CONTENT_REJECTED') {
            code = 'IMAGE_CONTENT_REJECTED';
        } else if (typedCode === 'IMAGE_MODERATION_UNAVAILABLE') {
            code = 'IMAGE_MODERATION_UNAVAILABLE';
        } else if (typedCode === 'TYC_ACCEPTANCE_REQUIRED') {
            code = 'TYC_ACCEPTANCE_REQUIRED';
        } else if (typedCode === 'TYC_VERSION_OUTDATED') {
            code = 'TYC_VERSION_OUTDATED';
        } else if (typedCode === 'TYC_NOT_CONFIGURED') {
            code = 'TYC_NOT_CONFIGURED';
        } else if (
            typedCode === 'EMAIL_NOT_VERIFIED' ||
            // Texto del back anterior al detail tipado; se borra en la Fase 8.
            (error.status === 403 && messageIncludes(error, 'no verificado'))
        ) {
            code = 'EMAIL_NOT_VERIFIED';
        } else if (error.status === 403 && messageIncludes(error, 'no esta disponible')) {
            code = 'FEATURE_NOT_INCLUDED';
        } else if (error.status === 403) code = 'FORBIDDEN';
        else if (error.status === 404) code = 'NOT_FOUND';
        else if (error.status === 409 && messageIncludes(error, 'limite')) {
            code = 'PLAN_LIMIT_REACHED';
        } else if (typedCode === 'CARD_INACTIVE') {
            code = 'CARD_INACTIVE';
        } else if (typedCode === 'USER_INACTIVE') {
            code = 'USER_INACTIVE';
        } else if (error.status === 409) code = 'CONFLICT';
        else if (error.status === 400 || error.status === 422) code = 'VALIDATION_ERROR';
        else if (error.status === 429) code = 'RATE_LIMITED';
        else if (error.status === 502) code = 'PAYMENT_PROVIDER_ERROR';
        else if (error.status === 503 && typedCode === 'TYC_NOT_CONFIGURED') {
            code = 'TYC_NOT_CONFIGURED';
        } else if (error.status === 503) code = 'UNKNOWN';

        const typedMessage =
            error.detail &&
            typeof error.detail === 'object' &&
            typeof (error.detail as { mensaje?: unknown }).mensaje === 'string'
                ? String((error.detail as { mensaje: string }).mensaje)
                : error.message;

        return new ApiDomainError({
            code,
            message: typedMessage,
            status: error.status,
            detail: error.detail,
            body: error.data,
            fieldErrors: getFastApiFieldErrors(error.detail),
            cause: error,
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
