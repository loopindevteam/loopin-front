import type { ApiDomainError } from '@/types/api/domain-error';

const CUMPLEANOS_SIN_CONFIGURAR_API_CODES = new Set<string>([
    'BIRTHDAY_PRODUCT_MISSING',
    'BIRTHDAY_PROMO_MISSING',
]);

/**
 * La sucursal todavía no tiene producto o cupón de cumpleaños: es un estado
 * vacío, no un error de carga.
 */
export function isCumpleanosSinConfigurar(error: ApiDomainError): boolean {
    return error.apiCode != null && CUMPLEANOS_SIN_CONFIGURAR_API_CODES.has(error.apiCode);
}
