import { getApiErrorCode } from '@/types/api/api-error';
import { ApiDomainError, hasOwnApiCode } from '@/types/api/domain-error';
import { COMMERCE_PAGE } from './commerceCopy';

/** Toast de un guardado del comercio que falló. */
export function resolveCommerceSaveError(error: unknown): string {
    if (error instanceof ApiDomainError) {
        const code = getApiErrorCode(error);

        if (code === 'LOCATION_FIELDS_REQUIRED') {
            return 'Si modificás la ubicación, enviá dirección, latitud y longitud juntas.';
        }
        if (code === 'COORDINATES_CANNOT_BE_CLEARED') {
            return 'No se pueden borrar las coordenadas una vez cargadas. Actualizá el pin con una nueva ubicación.';
        }
        if (code === 'COORDINATES_PAIR_REQUIRED') {
            return 'Latitud y longitud deben enviarse juntas.';
        }
        if (code === 'INVALID_ADDRESS') {
            return 'La dirección del pin no es válida.';
        }
        if (code === 'INVALID_LATITUDE') {
            return 'La latitud no es válida.';
        }
        if (code === 'INVALID_LONGITUDE') {
            return 'La longitud no es válida.';
        }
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
        return error.message;
    }
    if (error instanceof Error) return error.message;
    return COMMERCE_PAGE.saveError;
}
