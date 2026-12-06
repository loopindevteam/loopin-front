import { ApiHttpError } from '@/types/api-error';
import { hasOwnApiCode, toApiDomainError } from '@/types/api/domain-error';
import { resolvePlanUpgradeRequiredPrompt } from '@/lib/business/plan/handlePlanLimitMutationError';

describe('toApiDomainError', () => {
    it.each([
        [401, 'Token inválido', 'UNAUTHENTICATED'],
        [403, 'Esta funcionalidad no esta disponible en tu plan', 'FEATURE_NOT_INCLUDED'],
        [409, 'Se alcanzo el limite de tu plan', 'PLAN_LIMIT_REACHED'],
        [422, 'Payload inválido', 'VALIDATION_ERROR'],
        [429, 'Too many requests', 'RATE_LIMITED'],
        [502, 'Mercado Pago failed', 'PAYMENT_PROVIDER_ERROR'],
    ] as const)('maps HTTP %s to %s', (status, message, code) => {
        const mapped = toApiDomainError(
            new ApiHttpError(message, status, { detail: message })
        );
        expect(mapped.code).toBe(code);
        expect(mapped.status).toBe(status);
    });

    it('maps the typed unverified email 403 without treating it as a plan error', () => {
        const mensaje =
            'Verificá tu email antes de continuar: abrí el enlace que te mandamos por correo.';
        const error = new ApiHttpError(mensaje, 403, {
            detail: { code: 'EMAIL_NOT_VERIFIED', mensaje },
        });

        const mapped = toApiDomainError(error);

        expect(mapped.code).toBe('EMAIL_NOT_VERIFIED');
        expect(mapped.message).toBe(mensaje);
        expect(resolvePlanUpgradeRequiredPrompt(error, 'cupon_promocion')).toBeNull();
    });

    it('keeps reading the unverified email text of the previous backend', () => {
        const message = 'Correo electronico no verificado';
        const error = new ApiHttpError(message, 403, { detail: message });

        expect(toApiDomainError(error).code).toBe('EMAIL_NOT_VERIFIED');
        expect(resolvePlanUpgradeRequiredPrompt(error, 'cupon_promocion')).toBeNull();
    });

    it('maps IMAGE_CONTENT_REJECTED by typed detail.code', () => {
        const mapped = toApiDomainError(
            new ApiHttpError('rejected', 422, {
                detail: {
                    code: 'IMAGE_CONTENT_REJECTED',
                    mensaje: 'La imagen no cumple con las politicas de contenido',
                },
            })
        );
        expect(mapped.code).toBe('IMAGE_CONTENT_REJECTED');
        expect(mapped.message).toBe(
            'La imagen no cumple con las politicas de contenido'
        );
    });

    it('maps IMAGE_MODERATION_UNAVAILABLE by typed detail.code', () => {
        const mapped = toApiDomainError(
            new ApiHttpError('unavailable', 503, {
                detail: {
                    code: 'IMAGE_MODERATION_UNAVAILABLE',
                    mensaje: 'No se pudo validar la imagen en este momento. Intente nuevamente',
                },
            })
        );
        expect(mapped.code).toBe('IMAGE_MODERATION_UNAVAILABLE');
        expect(mapped.message).toBe(
            'No se pudo validar la imagen en este momento. Intente nuevamente'
        );
    });

    it('maps TYC_ACCEPTANCE_REQUIRED by typed detail.code', () => {
        const mapped = toApiDomainError(
            new ApiHttpError('tyc', 403, {
                detail: {
                    code: 'TYC_ACCEPTANCE_REQUIRED',
                    mensaje: 'Debes aceptar los terminos',
                    version_actual: '1.1.0',
                },
            })
        );
        expect(mapped.code).toBe('TYC_ACCEPTANCE_REQUIRED');
    });

    it('maps TYC_VERSION_OUTDATED by typed detail.code', () => {
        const mapped = toApiDomainError(
            new ApiHttpError('outdated', 409, {
                detail: {
                    code: 'TYC_VERSION_OUTDATED',
                    mensaje: 'La version ya no es la actual',
                    version_actual: '1.1.0',
                },
            })
        );
        expect(mapped.code).toBe('TYC_VERSION_OUTDATED');
    });

    it('preserves FastAPI validation errors by field', () => {
        const mapped = toApiDomainError(
            new ApiHttpError('Validation error', 422, {
                detail: [{
                    loc: ['body', 'payer_email'],
                    msg: 'value is not a valid email address',
                }],
            })
        );

        expect(mapped.fieldErrors?.fieldErrors?.payer_email).toEqual([
            'value is not a valid email address',
        ]);
    });
});

describe('hasOwnApiCode', () => {
    it('is false without code or with the generic code of any status', () => {
        for (const code of [
            null,
            undefined,
            '',
            'BAD_REQUEST',
            'UNAUTHENTICATED',
            'FORBIDDEN',
            'NOT_FOUND',
            'METHOD_NOT_ALLOWED',
            'CONFLICT',
            'VALIDATION_ERROR',
            'RATE_LIMITED',
            'INTERNAL_ERROR',
            'SERVICE_UNAVAILABLE',
        ]) {
            expect(hasOwnApiCode(code)).toBe(false);
        }
    });

    it('is true for a code of the catalog', () => {
        expect(hasOwnApiCode('PRODUCT_UNDER_REVIEW')).toBe(true);
        expect(hasOwnApiCode('PAYMENT_PROVIDER_ERROR')).toBe(true);
    });
});
