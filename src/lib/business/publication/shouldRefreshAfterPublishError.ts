import { ApiDomainError, hasOwnApiCode } from '@/types/api/domain-error';

/** Códigos que indican que la tabla muestra un estado viejo del producto. */
const STALE_PRODUCT_API_CODES = new Set([
    'PRODUCT_NOT_FOUND',
    'PRODUCT_INACTIVE',
    'PRODUCT_ALREADY_PUBLISHED',
    'PRODUCT_UNDER_REVIEW',
    'PUBLICATION_REQUEST_PENDING',
]);

/** Si un envío a revisión falló porque el producto cambió y hay que recargar la tabla. */
export function shouldRefreshAfterPublishError(error: unknown): boolean {
    if (!(error instanceof ApiDomainError)) return false;
    if (error.apiCode && STALE_PRODUCT_API_CODES.has(error.apiCode)) return true;
    // Back anterior: los estados de publicación respondían 400 sin código propio.
    return error.status === 400 && !hasOwnApiCode(error.apiCode);
}
