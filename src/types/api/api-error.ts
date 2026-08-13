export interface ApiErrorBody {
    detail?: unknown;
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
        /^http\s+\d{3}$/i.test(normalized) ||
        /^error:\s*http\s+\d{3}$/i.test(normalized)
    );
}

/** Devuelve un mensaje seguro para UI; nunca expone digests ni textos internos. */
export function toUserFacingMessage(
    message: string | null | undefined,
    fallback = 'Error desconocido'
): string {
    if (!message?.trim() || isNonUserFacingErrorMessage(message)) {
        return fallback;
    }
    return message.trim();
}

/**
 * Extrae texto legible del `detail` de FastAPI (string | validación | objeto tipado).
 */
export function resolveApiDetailMessage(
    errorData: { detail?: unknown; message?: string; error?: string },
    status: number,
    fallback?: string
): string {
    const defaultFallback = fallback ?? `HTTP ${status}`;
    const detail = errorData.detail;

    if (detail !== undefined && detail !== null) {
        if (typeof detail === 'string' && detail.trim()) {
            return detail.trim();
        }

        if (Array.isArray(detail) && detail.length > 0) {
            const parts = detail.map((item: unknown) => {
                if (item && typeof item === 'object' && 'msg' in item) {
                    const o = item as { msg?: string; loc?: unknown[] };
                    const loc = Array.isArray(o.loc)
                        ? o.loc.filter((x) => x !== 'body').join(' › ')
                        : '';
                    const m = o.msg ?? '';
                    return loc ? `${loc}: ${m}` : m;
                }
                if (typeof item === 'string') return item;
                try {
                    return JSON.stringify(item);
                } catch {
                    return String(item);
                }
            });
            const joined = parts.filter(Boolean).join('; ');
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

    if (typeof errorData.message === 'string' && errorData.message.trim()) {
        return errorData.message.trim();
    }
    if (typeof errorData.error === 'string' && errorData.error.trim()) {
        return errorData.error.trim();
    }

    return defaultFallback;
}

export function getErrorMessage(error: unknown, fallback = "Error desconocido"): string {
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
