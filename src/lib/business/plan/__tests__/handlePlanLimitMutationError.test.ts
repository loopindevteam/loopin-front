import { ApiDomainError } from '@/types/api/domain-error';
import {
    isPlanLimitMutationError,
    resolvePlanLimitMutationMessage,
} from '../handlePlanLimitMutationError';

describe('handlePlanLimitMutationError', () => {
    it('detects plan limit errors', () => {
        expect(
            isPlanLimitMutationError(
                new ApiDomainError({
                    code: 'PLAN_LIMIT_REACHED',
                    message: 'limite',
                    status: 409,
                })
            )
        ).toBe(true);
    });

    it('returns contextual message for venta', () => {
        const message = resolvePlanLimitMutationMessage(
            new ApiDomainError({
                code: 'PLAN_LIMIT_REACHED',
                message: 'Se alcanzo el limite',
                status: 409,
            }),
            'venta'
        );

        expect(message).toContain('Ventas por mes');
    });

    it('returns feature message for FEATURE_NOT_INCLUDED', () => {
        const message = resolvePlanLimitMutationMessage(
            new ApiDomainError({
                code: 'FEATURE_NOT_INCLUDED',
                message: 'No disponible en tu plan',
                status: 403,
            }),
            'staff'
        );

        expect(message).toBe('No disponible en tu plan');
    });

    it('returns null for unrelated errors', () => {
        expect(
            resolvePlanLimitMutationMessage(new Error('otro'), 'venta')
        ).toBeNull();
    });
});
