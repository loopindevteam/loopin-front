import { toApiDomainError } from '@/types/api/domain-error';
import { getErrorMessage } from '@/types/api-error';

export const CANJE_CODIGO_NO_ENCONTRADO =
    'No encontramos ese código para el DNI ingresado. Revisá que esté bien escrito, que sea de ese cliente y que siga vigente.';

/**
 * El canje prueba el código como cupón de cliente y como promoción. Si los dos
 * fallan, muestra el motivo que le sirve al encargado: un problema distinto de
 * "no encontrado" (cliente dado de baja, red, permisos) gana; si ambos dicen lo
 * mismo (p. ej. el DNI no existe) se muestra ese texto, y si no, que el código
 * no se encontró.
 */
export function resolveCanjeValidationError(
    errorCliente: unknown,
    errorPromocion: unknown
): string {
    const cliente = toApiDomainError(errorCliente);
    const promocion = toApiDomainError(errorPromocion);

    const specific = [cliente, promocion].find((error) => error.code !== 'NOT_FOUND');
    if (specific) {
        return getErrorMessage(specific, CANJE_CODIGO_NO_ENCONTRADO);
    }

    if (cliente.message.trim() && cliente.message === promocion.message) {
        return getErrorMessage(cliente, CANJE_CODIGO_NO_ENCONTRADO);
    }

    return CANJE_CODIGO_NO_ENCONTRADO;
}
