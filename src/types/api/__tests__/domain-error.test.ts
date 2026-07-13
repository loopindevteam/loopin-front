import { ApiHttpError } from '@/types/api-error';
import { toApiDomainError } from '@/types/api/domain-error';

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
