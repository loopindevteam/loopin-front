export { API_ERROR_CODES, isApiErrorCode, type ApiErrorCode } from './error-codes.generated';

/** Campo rechazado en un error de la API (`errors[]` de Problem Details). */
export interface ApiProblemFieldError {
    /** Ruta del dato en el cuerpo enviado, sin `body`: `usuario.usu_dni`. */
    campo: string;
    code: string;
    detail: string;
}

/**
 * Cuerpo de error de la API. La forma actual es Problem Details (RFC 9457):
 * `code` estable, `detail` con el mensaje para mostrar y, si aplica, `params`,
 * `errors` y `request_id`. La forma anterior (se borra en la Fase 8) traía
 * `detail` como texto, como objeto `{ code, mensaje, campo }` o como la lista
 * de un 422 con el resumen en `mensaje`.
 */
export interface ApiErrorBody {
    type?: string;
    title?: string;
    status?: number;
    code?: string;
    detail?: unknown;
    instance?: string;
    request_id?: string;
    params?: Record<string, unknown>;
    errors?: ApiProblemFieldError[];
    /** Forma anterior: resumen que el backend agregaba a los 422. */
    mensaje?: string;
    message?: string;
    error?: string;
}

/** Datos de un error de la API, leídos de cualquiera de las dos formas. */
export interface ApiErrorInfo {
    /** Código del back (`PLAN_LIMIT_REACHED`, `NOT_FOUND`...); `null` si no mandó uno. */
    code: string | null;
    params: Record<string, unknown>;
    fieldErrors: ApiProblemFieldError[];
    requestId: string | null;
}

/** Objeto nuevo en cada llamada: cada error tiene sus propios `params` y `fieldErrors`. */
function emptyErrorInfo(): ApiErrorInfo {
    return { code: null, params: {}, fieldErrors: [], requestId: null };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function nonEmptyText(value: unknown): string | null {
    return typeof value === 'string' && value.trim() ? value.trim() : null;
}

/** `true` si el cuerpo tiene la forma de Problem Details del back. */
export function isApiProblem(
    body: unknown
): body is ApiErrorBody & { type: string; code: string; detail: string } {
    return (
        isRecord(body) &&
        typeof body.type === 'string' &&
        typeof body.code === 'string' &&
        typeof body.detail === 'string'
    );
}

function problemFieldErrors(value: unknown): ApiProblemFieldError[] {
    if (!Array.isArray(value)) return [];
    return value.flatMap((item) => {
        if (!isRecord(item)) return [];
        const campo = nonEmptyText(item.campo);
        const detail = nonEmptyText(item.detail);
        if (!campo || !detail) return [];
        return [{ campo, code: nonEmptyText(item.code) ?? '', detail }];
    });
}

/** Forma anterior: lista de un 422 de FastAPI (`loc`, `msg`). */
function legacyValidationFieldErrors(detail: unknown[]): ApiProblemFieldError[] {
    return detail.flatMap((item) => {
        if (!isRecord(item) || !Array.isArray(item.loc)) return [];
        const message = nonEmptyText(item.msg);
        const loc = item.loc[0] === 'body' ? item.loc.slice(1) : item.loc;
        const campo = loc.map(String).join('.');
        if (!campo || !message) return [];
        return [{ campo, code: 'VALIDATION_ERROR', detail: message }];
    });
}

/** Lee código, parámetros, campos y `request_id` de un cuerpo de error. */
export function readApiErrorInfo(body: unknown): ApiErrorInfo {
    if (!isRecord(body)) return emptyErrorInfo();

    if (isApiProblem(body)) {
        return {
            code: body.code,
            params: isRecord(body.params) ? body.params : {},
            fieldErrors: problemFieldErrors(body.errors),
            requestId: nonEmptyText(body.request_id),
        };
    }

    const detail = body.detail;
    if (Array.isArray(detail)) {
        return { ...emptyErrorInfo(), fieldErrors: legacyValidationFieldErrors(detail) };
    }
    if (isRecord(detail)) {
        const { code, mensaje, message, campo, ...params } = detail;
        const typedCode = nonEmptyText(code);
        const text = nonEmptyText(mensaje) ?? nonEmptyText(message);
        const field = nonEmptyText(campo);
        return {
            code: typedCode,
            params,
            fieldErrors:
                field && text ? [{ campo: field, code: typedCode ?? '', detail: text }] : [],
            requestId: null,
        };
    }
    return emptyErrorInfo();
}

/** Error HTTP enriquecido lanzado por `ApiClient` */
export class ApiHttpError extends Error {
    readonly status: number;
    readonly data?: ApiErrorBody;
    readonly detail?: unknown;
    readonly response?: Response;
    /** Código del back; `null` si la respuesta no trae uno (forma anterior con texto). */
    readonly apiCode: string | null;
    readonly params: Record<string, unknown>;
    readonly fieldErrors: ApiProblemFieldError[];
    readonly requestId: string | null;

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
        const info = readApiErrorInfo(data);
        this.apiCode = info.code;
        this.params = info.params;
        this.fieldErrors = info.fieldErrors;
        this.requestId = info.requestId ?? response?.headers?.get?.('x-request-id') ?? null;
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

/** Agrega el código para soporte al mensaje de un error interno. */
export function withSupportCode(message: string, requestId: string | null | undefined): string {
    if (!requestId) return message;
    return `${message} Si sigue pasando, escribinos con el código ${requestId}.`;
}

/**
 * Un 401 sin código o con `UNAUTHENTICATED` es el token vencido o inválido.
 * Los 401 con código propio (`RECENT_LOGIN_REQUIRED`) traen su mensaje.
 */
function isSessionExpired(errorData: ApiErrorBody, status: number): boolean {
    if (status !== 401) return false;
    const code = readApiErrorInfo(errorData).code;
    return code === null || code === 'UNAUTHENTICATED';
}

/**
 * Mensaje para el usuario de una respuesta de error: el `detail` de Problem
 * Details (con el código para soporte si es un error interno) o, en la forma
 * anterior, el `detail` de texto, `detail.mensaje` o el resumen de un 422.
 * Un 401 de sesión siempre se explica como sesión vencida.
 */
export function resolveApiDetailMessage(
    errorData: ApiErrorBody,
    status: number,
    fallback?: string
): string {
    if (isSessionExpired(errorData, status)) return messageForHttpStatus(401);

    const defaultFallback = fallback ?? messageForHttpStatus(status);

    if (isApiProblem(errorData)) {
        const message = errorData.detail.trim() || defaultFallback;
        return errorData.code === 'INTERNAL_ERROR'
            ? withSupportCode(message, nonEmptyText(errorData.request_id))
            : message;
    }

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

/**
 * Código del back de un error de la API, si lo trae. Acepta un `ApiHttpError`,
 * un `ApiDomainError` o su forma serializada (`apiCode`), o un cuerpo de error
 * (Problem Details o `detail.code` de la forma anterior).
 */
export function getApiErrorCode(error: unknown): string | null {
    if (!isRecord(error)) return null;
    if (typeof error.apiCode === 'string') return error.apiCode;
    if (isRecord(error.data)) {
        const fromData = readApiErrorInfo(error.data).code;
        if (fromData) return fromData;
    }
    return readApiErrorInfo(error).code;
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
