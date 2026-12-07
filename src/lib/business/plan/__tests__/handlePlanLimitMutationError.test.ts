import { ApiDomainError } from '@/types/api/domain-error';
import {
    isPlanLimitMutationError,
    resolvePlanLimitMutationMessage,
    resolvePlanUpgradeRequiredPrompt,
} from '../handlePlanLimitMutationError';
import { PLAN_UPGRADE_REQUIRED_COPY } from '../planCopy';

describe('handlePlanLimitMutationError', () => {
    it('ignores a 409 or 403 whose back code is not a plan code', () => {
        const conflict = new ApiDomainError({
            code: 'CONFLICT',
            message: 'Los datos cambiaron.',
            status: 409,
            apiCode: 'CONFLICT',
        });
        const forbidden = new ApiDomainError({
            code: 'FORBIDDEN',
            message: 'No tenés permisos.',
            status: 403,
            apiCode: 'FORBIDDEN',
        });

        expect(isPlanLimitMutationError(conflict)).toBe(false);
        expect(isPlanLimitMutationError(forbidden)).toBe(false);
    });

    it('uses the limit reported by the back in params', () => {
        const message = resolvePlanLimitMutationMessage(
            new ApiDomainError({
                code: 'PLAN_LIMIT_REACHED',
                message: 'Alcanzaste el límite de tu plan.',
                status: 409,
                apiCode: 'PLAN_LIMIT_REACHED',
                params: { limite_codigo: 'cupones_puntos_activos_max', limite_valor: 3 },
            }),
            'producto'
        );

        expect(message).toContain('Cupones de puntos');
    });

    it('keeps the context label when params has an unknown limit', () => {
        const message = resolvePlanLimitMutationMessage(
            new ApiDomainError({
                code: 'PLAN_LIMIT_REACHED',
                message: 'Alcanzaste el límite de tu plan.',
                status: 409,
                apiCode: 'PLAN_LIMIT_REACHED',
                params: { limite_codigo: 'otro_limite' },
            }),
            'venta'
        );

        expect(message).toContain('Ventas por mes');
    });

    it('detects plan limit errors', () => {
        expect(
            isPlanLimitMutationError(
                new ApiDomainError({
                    code: 'PLAN_LIMIT_REACHED',
                    message: 'limite',
                    status: 409,
                    apiCode: 'PLAN_LIMIT_REACHED',
                })
            )
        ).toBe(true);
    });

    it('does not read plan errors from the text of a plain Error', () => {
        expect(
            isPlanLimitMutationError(
                new Error('Esta funcionalidad no esta disponible en tu plan')
            )
        ).toBe(false);
        expect(
            isPlanLimitMutationError(
                new ApiDomainError({ code: 'PLAN_LIMIT_REACHED', message: 'limite', status: 409 })
            )
        ).toBe(false);
    });

    it('returns contextual message for venta', () => {
        const message = resolvePlanLimitMutationMessage(
            new ApiDomainError({
                code: 'PLAN_LIMIT_REACHED',
                message: 'Se alcanzo el limite',
                status: 409,
                apiCode: 'PLAN_LIMIT_REACHED',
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
                apiCode: 'PLAN_FEATURE_NOT_AVAILABLE',
            }),
            'staff'
        );

        expect(message).toBe('No disponible en tu plan');
    });

    it('builds upgrade prompt for feature block', () => {
        const prompt = resolvePlanUpgradeRequiredPrompt(
            new ApiDomainError({
                code: 'FEATURE_NOT_INCLUDED',
                message: 'Esta funcionalidad no está disponible en tu plan.',
                status: 403,
                apiCode: 'PLAN_FEATURE_NOT_AVAILABLE',
            }),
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
                apiCode: 'PLAN_LIMIT_REACHED',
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
