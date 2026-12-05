import type { ApiDomainError } from '@/types/api/domain-error';

const CUMPLEANOS_SIN_CONFIGURAR_API_CODES = new Set<string>([
    'BIRTHDAY_PRODUCT_MISSING',
    'BIRTHDAY_PROMO_MISSING',
]);

/**
 * La sucursal todavía no tiene producto o cupón de cumpleaños: es un estado
 * vacío, no un error de carga. Con código del back decide por el código; un
 * back anterior a la Fase 3 manda solo el 404 (`NOT_FOUND`).
 */
export function isCumpleanosSinConfigurar(error: ApiDomainError): boolean {
    if (error.apiCode && error.apiCode !== 'NOT_FOUND') {
        return CUMPLEANOS_SIN_CONFIGURAR_API_CODES.has(error.apiCode);
    }
    return error.code === 'NOT_FOUND';
}
