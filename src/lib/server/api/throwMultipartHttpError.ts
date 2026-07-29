import {
    ApiHttpError,
    resolveApiDetailMessage,
    type ApiErrorBody,
} from '@/types/api-error';

/** Lanza `ApiHttpError` preservando `detail.code` de respuestas multipart. */
export async function throwMultipartHttpError(response: Response): Promise<never> {
    let errorData: ApiErrorBody = { detail: `HTTP ${response.status}` };
    try {
        errorData = (await response.json()) as ApiErrorBody;
    } catch {
        /* empty */
    }

    throw new ApiHttpError(
        resolveApiDetailMessage(errorData, response.status),
        response.status,
        errorData,
        response
    );
}
