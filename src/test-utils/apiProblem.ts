import { ApiHttpError, type ApiErrorBody, type ApiProblemFieldError } from '@/types/api-error';

/** Solo para tests: cuerpo de error del back en Problem Details (RFC 9457). */
export function apiProblem(
    status: number,
    code: string,
    detail: string,
    extra: {
        errors?: ApiProblemFieldError[];
        params?: Record<string, unknown>;
        request_id?: string;
    } = {}
): ApiErrorBody {
    return {
        type: `urn:loopin:error:${code.toLowerCase().replace(/_/g, '-')}`,
        title: code,
        status,
        code,
        detail,
        instance: '/test',
        ...extra,
    };
}

/** Solo para tests: el `ApiHttpError` que arma el cliente con ese cuerpo. */
export function apiProblemError(
    status: number,
    code: string,
    detail: string,
    extra: Parameters<typeof apiProblem>[3] = {}
): ApiHttpError {
    return new ApiHttpError(detail, status, apiProblem(status, code, detail, extra));
}
