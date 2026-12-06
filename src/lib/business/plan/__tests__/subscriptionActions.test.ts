import {
    canUndoPendingPlanChange,
    isSubscriptionCancellable,
    isSubscriptionSyncable,
    planChangeErrorMessage,
    subscriptionActionErrorMessage,
    subscriptionCheckoutErrorMessage,
} from '../subscriptionActions';
import {
    SUBSCRIPTION_CHECKOUT,
    SUBSCRIPTION_PANEL_FEEDBACK,
    SUBSCRIPTION_PLAN_CHANGE,
} from '../subscriptionCopy';
import { ApiDomainError } from '@/types/api/domain-error';

describe('subscriptionActions', () => {
    it('offers undoing a pending plan change only while the subscription is active', () => {
        expect(canUndoPendingPlanChange('active')).toBe(true);
        expect(canUndoPendingPlanChange('grace_period')).toBe(false);
        expect(canUndoPendingPlanChange('payment_failed')).toBe(false);
        expect(canUndoPendingPlanChange('paused')).toBe(false);
    });

    it('offers syncing a paused subscription so a reactivation in MP can be picked up', () => {
        expect(isSubscriptionSyncable('paused')).toBe(true);
        expect(isSubscriptionSyncable('grace_period')).toBe(true);
        expect(isSubscriptionSyncable('active')).toBe(false);
        expect(isSubscriptionSyncable('cancelled')).toBe(false);
    });

    it('offers cancelling only while the subscription is still alive', () => {
        expect(isSubscriptionCancellable('active')).toBe(true);
        expect(isSubscriptionCancellable('grace_period')).toBe(true);
        expect(isSubscriptionCancellable('paused')).toBe(true);
        expect(isSubscriptionCancellable('pending_checkout')).toBe(false);
        expect(isSubscriptionCancellable('payment_failed')).toBe(false);
        expect(isSubscriptionCancellable('cancelled')).toBe(false);
        expect(isSubscriptionCancellable('expired')).toBe(false);
    });

    it('explains rate limits and otherwise shows the error message or the fallback', () => {
        const rateLimited = new ApiDomainError({
            code: 'RATE_LIMITED',
            message: 'Too many',
            status: 429,
        });
        expect(subscriptionActionErrorMessage(rateLimited, 'fallback')).toBe(
            'Demasiados intentos. Esperá un minuto e intentá de nuevo.'
        );
        const provider = new ApiDomainError({
            code: 'PAYMENT_PROVIDER_ERROR',
            message: 'No se pudo cancelar la suscripcion en Mercado Pago. Intenta nuevamente',
            status: 502,
        });
        expect(subscriptionActionErrorMessage(provider, 'fallback')).toBe(
            'Mercado Pago no respondió como esperábamos. Intentá de nuevo en unos minutos.'
        );
        const conflict = new ApiDomainError({ code: 'CONFLICT', message: 'No se puede', status: 409 });
        expect(subscriptionActionErrorMessage(conflict, 'fallback')).toBe('No se puede');
        expect(subscriptionActionErrorMessage(new Error('Falló'), 'fallback')).toBe('Falló');
        expect(subscriptionActionErrorMessage('raro', 'fallback')).toBe('fallback');
    });

    it('shows what failed in Mercado Pago when the back sends the code', () => {
        const provider = new ApiDomainError({
            code: 'PAYMENT_PROVIDER_ERROR',
            message: 'No pudimos cancelar la suscripción en Mercado Pago. Intentá de nuevo en unos minutos.',
            status: 502,
            apiCode: 'PAYMENT_PROVIDER_ERROR',
        });
        expect(subscriptionActionErrorMessage(provider, 'fallback')).toBe(provider.message);
        // Un 502 con el código genérico del status es un back anterior.
        const legacy = new ApiDomainError({
            code: 'PAYMENT_PROVIDER_ERROR',
            message: 'No se pudo cancelar',
            status: 502,
            apiCode: 'SERVICE_UNAVAILABLE',
        });
        expect(subscriptionActionErrorMessage(legacy, 'fallback')).toBe(
            SUBSCRIPTION_PANEL_FEEDBACK.providerError
        );
    });

    it('explains why a checkout was blocked instead of a generic conflict', () => {
        const paused = new ApiDomainError({
            code: 'CONFLICT',
            message: 'Tenés una suscripción pausada en Mercado Pago. Cancelala antes de contratar otro plan.',
            status: 409,
            apiCode: 'SUBSCRIPTION_PAUSED',
        });
        expect(subscriptionCheckoutErrorMessage(paused)).toBe(paused.message);

        const legacy = new ApiDomainError({
            code: 'CONFLICT',
            message: 'La sucursal ya tiene una suscripcion activa o pendiente',
            status: 409,
        });
        expect(subscriptionCheckoutErrorMessage(legacy)).toBe(SUBSCRIPTION_CHECKOUT.alreadySubscribed);
        expect(subscriptionCheckoutErrorMessage('raro')).toBe(SUBSCRIPTION_CHECKOUT.failed);
    });

    it('shows the reason of a rejected plan change', () => {
        const notActive = new ApiDomainError({
            code: 'CONFLICT',
            message: 'Solo podés cambiar de plan con una suscripción activa.',
            status: 409,
            apiCode: 'SUBSCRIPTION_NOT_ACTIVE',
        });
        expect(planChangeErrorMessage(notActive)).toBe(notActive.message);
        const legacyProvider = new ApiDomainError({
            code: 'PAYMENT_PROVIDER_ERROR',
            message: 'No se pudo actualizar',
            status: 502,
        });
        expect(planChangeErrorMessage(legacyProvider)).toBe(SUBSCRIPTION_PLAN_CHANGE.providerError);
    });
});
