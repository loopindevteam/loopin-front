import { ApiDomainError, hasOwnApiCode } from '@/types/api/domain-error';
import type { SubscriptionStatus } from '@/types/domain/billing';
import {
    SUBSCRIPTION_CHECKOUT,
    SUBSCRIPTION_PANEL_FEEDBACK,
    SUBSCRIPTION_PLAN_CHANGE,
} from './subscriptionCopy';

/** Estados donde tiene sentido ofrecer "sincronizar" contra el proveedor de pago. */
const SYNCABLE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
    'pending_checkout',
    'grace_period',
    'payment_failed',
    // El backend sincroniza una pausada: si MP la reactiva, el sync la vuelve a active.
    'paused',
    'error',
]);

/** Estados donde la suscripción sigue "viva" y se puede cancelar. */
const CANCELLABLE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
    'active',
    'grace_period',
    'paused',
]);

export function isSubscriptionSyncable(status: SubscriptionStatus): boolean {
    return SYNCABLE_STATUSES.has(status);
}

export function isSubscriptionCancellable(status: SubscriptionStatus): boolean {
    return CANCELLABLE_STATUSES.has(status);
}

/**
 * Anular o revertir un cambio pendiente usa cambiar-plan, que el backend solo acepta con la
 * suscripción `active` (en otro estado responde 409). El aviso del cambio se sigue mostrando.
 */
export function canUndoPendingPlanChange(status: SubscriptionStatus): boolean {
    return status === 'active';
}

/**
 * Mensaje del toast cuando falla una acción sobre la suscripción.
 *
 * Con `PAYMENT_PROVIDER_ERROR` el back dice qué no pudo hacer en Mercado Pago. Un 502 sin
 * ese código (back anterior) traía un texto sin tildes: se muestra `providerFallback`.
 */
export function subscriptionActionErrorMessage(
    error: unknown,
    fallback: string,
    providerFallback: string = SUBSCRIPTION_PANEL_FEEDBACK.providerError
): string {
    if (error instanceof ApiDomainError) {
        if (error.code === 'RATE_LIMITED') return SUBSCRIPTION_PANEL_FEEDBACK.rateLimited;
        if (error.code === 'PAYMENT_PROVIDER_ERROR') {
            return error.apiCode === 'PAYMENT_PROVIDER_ERROR' && error.message
                ? error.message
                : providerFallback;
        }
        return error.message || fallback;
    }
    return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Toast de un alta que falló. El back dice el motivo (pausada, pago reciente, cobro en
 * curso...); un 409 sin código propio viene de un back anterior.
 */
export function subscriptionCheckoutErrorMessage(error: unknown): string {
    if (
        error instanceof ApiDomainError &&
        error.code === 'CONFLICT' &&
        !hasOwnApiCode(error.apiCode)
    ) {
        return SUBSCRIPTION_CHECKOUT.alreadySubscribed;
    }
    return subscriptionActionErrorMessage(
        error,
        SUBSCRIPTION_CHECKOUT.failed,
        SUBSCRIPTION_CHECKOUT.providerError
    );
}

/** Toast de un cambio de plan que falló: el back dice el motivo. */
export function planChangeErrorMessage(error: unknown): string {
    return subscriptionActionErrorMessage(
        error,
        SUBSCRIPTION_PLAN_CHANGE.failed,
        SUBSCRIPTION_PLAN_CHANGE.providerError
    );
}
