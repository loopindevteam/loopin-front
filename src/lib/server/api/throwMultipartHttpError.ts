import {
    ApiHttpError,
    resolveApiDetailMessage,
    type ApiErrorBody,
} from '@/types/api-error';

/** Lanza `ApiHttpError` con el código y el mensaje de una respuesta multipart. */
export async function throwMultipartHttpError(response: Response): Promise<never> {
    // Sin cuerpo JSON, `resolveApiDetailMessage` usa el mensaje por status.
    let errorData: ApiErrorBody = {};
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
