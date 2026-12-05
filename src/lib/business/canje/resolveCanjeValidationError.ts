import { toApiDomainError, type ApiDomainError } from '@/types/api/domain-error';
import { getErrorMessage } from '@/types/api-error';

export const CANJE_CODIGO_NO_ENCONTRADO =
    'No encontramos ese código para el DNI ingresado. Revisá que esté bien escrito, que sea de ese cliente y que siga vigente.';

/**
 * Códigos del back que dicen "este código no es de este tipo". El canje prueba
 * las dos validaciones, así que uno de estos es esperable y no le sirve al
 * encargado si la otra trae un motivo concreto.
 */
const CODIGO_NO_ENCONTRADO_API_CODES = new Set<string>([
    'COUPON_NOT_FOUND',
    'PROMO_NOT_FOUND',
    'NOT_FOUND',
]);

function isCodigoNoEncontrado(error: ApiDomainError): boolean {
    if (error.apiCode) return CODIGO_NO_ENCONTRADO_API_CODES.has(error.apiCode);
    // Back sin código: se decide por la categoría del status (Fase 8).
    return error.code === 'NOT_FOUND';
}

/**
 * El canje prueba el código como cupón de cliente y como promoción. Si los dos
 * fallan, muestra el motivo que le sirve al encargado: un motivo concreto
 * (cupón ya canjeado, promoción vencida, DNI inexistente, cliente dado de
 * baja, red, permisos) gana; si ambos dicen lo mismo se muestra ese texto, y si
 * no, que el código no se encontró.
 */
export function resolveCanjeValidationError(
    errorCliente: unknown,
    errorPromocion: unknown
): string {
    const cliente = toApiDomainError(errorCliente);
    const promocion = toApiDomainError(errorPromocion);

    const specific = [cliente, promocion].find((error) => !isCodigoNoEncontrado(error));
    if (specific) {
        return getErrorMessage(specific, CANJE_CODIGO_NO_ENCONTRADO);
    }

    if (cliente.message.trim() && cliente.message === promocion.message) {
        return getErrorMessage(cliente, CANJE_CODIGO_NO_ENCONTRADO);
    }

    return CANJE_CODIGO_NO_ENCONTRADO;
}
