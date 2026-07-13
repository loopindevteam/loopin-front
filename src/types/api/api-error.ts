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

export function getErrorMessage(error: unknown, fallback = "Error desconocido"): string {
    if (error instanceof Error) return error.message;
    if (typeof error === "string") return error;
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
