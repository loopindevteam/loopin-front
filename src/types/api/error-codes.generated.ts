// Generado por Loopin/scripts/export_error_codes.py desde
// Loopin/src/app/api/error_codes.py. No editar a mano: después de cambiar
// el catálogo, correr el script.

/** Códigos de error de la API con su status HTTP por defecto. */
export const API_ERROR_CODES = {
    BAD_REQUEST: 400,
    VALIDATION_ERROR: 422,
    UNAUTHENTICATED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    METHOD_NOT_ALLOWED: 405,
    CONFLICT: 409,
    CONCURRENT_UPDATE: 409,
    RATE_LIMITED: 429,
    INTERNAL_ERROR: 500,
    PAYMENT_PROVIDER_ERROR: 502,
    SERVICE_UNAVAILABLE: 503,
    MAINTENANCE: 503,
    EMAIL_NOT_VERIFIED: 403,
    RECENT_LOGIN_REQUIRED: 401,
    ACCOUNT_INACTIVE: 403,
    USER_INACTIVE: 409,
    CARD_INACTIVE: 409,
    USER_ALREADY_REGISTERED: 400,
    DNI_ALREADY_REGISTERED: 400,
    EMAIL_ALREADY_REGISTERED: 400,
    USERNAME_TAKEN: 400,
    TYC_ACCEPTANCE_REQUIRED: 403,
    TYC_VERSION_OUTDATED: 409,
    TYC_NOT_CONFIGURED: 503,
    IMAGE_CONTENT_REJECTED: 422,
    IMAGE_MODERATION_UNAVAILABLE: 503,
    PROMOTION_CONTENT_REJECTED: 422,
    PROMOTION_MODERATION_UNAVAILABLE: 503,
    INVALID_LATITUDE: 422,
    INVALID_LONGITUDE: 422,
    COORDINATES_PAIR_REQUIRED: 422,
    COORDINATES_CANNOT_BE_CLEARED: 422,
    LOCATION_FIELDS_REQUIRED: 422,
    INVALID_ADDRESS: 422,
    PLAN_LIMIT_REACHED: 409,
    PLAN_FEATURE_NOT_AVAILABLE: 403,
} as const;

export type ApiErrorCode = keyof typeof API_ERROR_CODES;

export function isApiErrorCode(value: unknown): value is ApiErrorCode {
    return (
        typeof value === 'string' &&
        Object.prototype.hasOwnProperty.call(API_ERROR_CODES, value)
    );
}
