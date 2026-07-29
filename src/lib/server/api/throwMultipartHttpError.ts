import { ApiHttpError, type ApiErrorBody } from '@/types/api-error';

/** Lanza `ApiHttpError` preservando `detail.code` de respuestas multipart. */
export async function throwMultipartHttpError(response: Response): Promise<never> {
    let errorData: ApiErrorBody = { detail: `HTTP ${response.status}` };
    try {
        errorData = (await response.json()) as ApiErrorBody;
    } catch {
        /* empty */
    }

    const detail = errorData.detail;
    let message = `HTTP ${response.status}`;
    if (typeof detail === 'string' && detail.trim()) {
        message = detail;
    } else if (detail && typeof detail === 'object') {
        const record = detail as { mensaje?: unknown; message?: unknown };
        if (typeof record.mensaje === 'string' && record.mensaje.trim()) {
            message = record.mensaje;
        } else if (typeof record.message === 'string' && record.message.trim()) {
            message = record.message;
        }
    }

    throw new ApiHttpError(message, response.status, errorData, response);
}
