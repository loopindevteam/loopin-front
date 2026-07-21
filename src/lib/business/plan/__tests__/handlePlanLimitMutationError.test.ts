import { ApiDomainError } from '@/types/api/domain-error';
import {
    isPlanLimitMutationError,
    resolvePlanLimitMutationMessage,
    resolvePlanUpgradeRequiredPrompt,
} from '../handlePlanLimitMutationError';
import { PLAN_UPGRADE_REQUIRED_COPY } from '../planCopy';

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

    it('detects serialized feature-not-included Error from server actions', () => {
        expect(
            isPlanLimitMutationError(
                new Error('Esta funcionalidad no esta disponible en tu plan')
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

    it('builds upgrade prompt for feature block', () => {
        const prompt = resolvePlanUpgradeRequiredPrompt(
            new Error('Esta funcionalidad no esta disponible en tu plan'),
            'cupon_promocion'
        );

        expect(prompt).toEqual({
            kind: 'feature',
            title: PLAN_UPGRADE_REQUIRED_COPY.title,
            message: PLAN_UPGRADE_REQUIRED_COPY.bodyFeature,
        });
    });

    it('builds upgrade prompt for limit block', () => {
        const prompt = resolvePlanUpgradeRequiredPrompt(
            new ApiDomainError({
                code: 'PLAN_LIMIT_REACHED',
                message: 'Se alcanzo el limite',
                status: 409,
            }),
            'cupon_promocion'
        );

        expect(prompt?.kind).toBe('limit');
        expect(prompt?.title).toBe(PLAN_UPGRADE_REQUIRED_COPY.titleLimit);
        expect(prompt?.message).toContain('cupones promocionales');
    });

    it('returns null for unrelated errors', () => {
        expect(
            resolvePlanLimitMutationMessage(new Error('otro'), 'venta')
        ).toBeNull();
        expect(
            resolvePlanUpgradeRequiredPrompt(new Error('otro'), 'venta')
        ).toBeNull();
    });
});
