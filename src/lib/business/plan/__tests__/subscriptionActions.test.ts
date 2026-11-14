import {
    canUndoPendingPlanChange,
    isSubscriptionCancellable,
    isSubscriptionSyncable,
    subscriptionActionErrorMessage,
} from '../subscriptionActions';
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
});
