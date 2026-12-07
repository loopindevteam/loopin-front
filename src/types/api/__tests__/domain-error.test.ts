import { ApiHttpError } from '@/types/api-error';
import { toApiDomainError } from '@/types/api/domain-error';
import { resolvePlanUpgradeRequiredPrompt } from '@/lib/business/plan/handlePlanLimitMutationError';
import { apiProblemError } from '@/test-utils/apiProblem';

describe('toApiDomainError', () => {
    it.each([
        [401, 'UNAUTHENTICATED', 'UNAUTHENTICATED'],
        [403, 'PLAN_FEATURE_NOT_AVAILABLE', 'FEATURE_NOT_INCLUDED'],
        [409, 'PLAN_LIMIT_REACHED', 'PLAN_LIMIT_REACHED'],
        [422, 'VALIDATION_ERROR', 'VALIDATION_ERROR'],
        [429, 'RATE_LIMITED', 'RATE_LIMITED'],
        [502, 'PAYMENT_PROVIDER_ERROR', 'PAYMENT_PROVIDER_ERROR'],
    ] as const)('maps HTTP %s with %s to %s', (status, apiCode, code) => {
        const mapped = toApiDomainError(apiProblemError(status, apiCode, 'Motivo.'));
        expect(mapped.code).toBe(code);
        expect(mapped.status).toBe(status);
        expect(mapped.apiCode).toBe(apiCode);
    });

    it('categorizes by status when the body is not Problem Details', () => {
        const mapped = toApiDomainError(new ApiHttpError('Bad Gateway', 502, { error: 'Bad Gateway' }));
        expect(mapped.code).toBe('PAYMENT_PROVIDER_ERROR');
        expect(mapped.apiCode).toBeNull();
    });

    it('does not read the category from the text', () => {
        const message = 'Se alcanzo el limite de tu plan';
        const mapped = toApiDomainError(new ApiHttpError(message, 409, { detail: message }));
        expect(mapped.code).toBe('CONFLICT');
    });

    it('maps the unverified email 403 without treating it as a plan error', () => {
        const mensaje =
            'Verificá tu email antes de continuar: abrí el enlace que te mandamos por correo.';
        const error = apiProblemError(403, 'EMAIL_NOT_VERIFIED', mensaje);

        const mapped = toApiDomainError(error);

        expect(mapped.code).toBe('EMAIL_NOT_VERIFIED');
        expect(mapped.message).toBe(mensaje);
        expect(resolvePlanUpgradeRequiredPrompt(error, 'cupon_promocion')).toBeNull();
    });

    it.each([
        [422, 'IMAGE_CONTENT_REJECTED'],
        [503, 'IMAGE_MODERATION_UNAVAILABLE'],
        [403, 'TYC_ACCEPTANCE_REQUIRED'],
        [409, 'TYC_VERSION_OUTDATED'],
    ] as const)('maps %s %s to its own category', (status, apiCode) => {
        const mapped = toApiDomainError(
            apiProblemError(status, apiCode, 'Motivo.', { params: { version_actual: '1.1.0' } })
        );
        expect(mapped.code).toBe(apiCode);
        expect(mapped.message).toBe('Motivo.');
    });

    it('keeps the rejected fields', () => {
        const mapped = toApiDomainError(
            apiProblemError(422, 'VALIDATION_ERROR', 'Ingresá un email válido.', {
                errors: [
                    { campo: 'payer_email', code: 'VALIDATION_ERROR', detail: 'Ingresá un email válido.' },
                ],
            })
        );

        expect(mapped.fieldErrors?.fieldErrors?.payer_email).toEqual(['Ingresá un email válido.']);
    });
});
