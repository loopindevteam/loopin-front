import { getApiErrorCode } from '@/types/api/api-error';
import { ApiDomainError, hasOwnApiCode } from '@/types/api/domain-error';
import { errorMessageOf } from '@/lib/ui/notifyError';
import { COMMERCE_PAGE } from './commerceCopy';

/**
 * Toast de un guardado del comercio que falló. Los errores del back (también
 * los de ubicación) llegan con el texto del catálogo; acá solo se reemplaza el
 * de la solicitud en revisión, que en esta pantalla tiene su propio texto.
 */
export function resolveCommerceSaveError(error: unknown): string {
    if (error instanceof ApiDomainError) {
        const code = getApiErrorCode(error);
        if (code === 'PUBLICATION_REQUEST_PENDING') {
            return COMMERCE_PAGE.pendingReviewError;
        }
        // Back anterior sin código propio. Se borra en la Fase 8.
        if (
            !hasOwnApiCode(code) &&
            error.status === 400 &&
            /solicitud|revisi[oó]n/i.test(error.message)
        ) {
            return COMMERCE_PAGE.pendingReviewError;
        }
    }
    // Un texto suelto no es un error de la API: no se muestra.
    if (typeof error === 'string') return COMMERCE_PAGE.saveError;
    return errorMessageOf(error, COMMERCE_PAGE.saveError);
}
