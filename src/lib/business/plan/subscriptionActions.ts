import { ApiDomainError } from '@/types/api/domain-error';
import type { SubscriptionStatus } from '@/types/domain/billing';
import { SUBSCRIPTION_PANEL_FEEDBACK } from './subscriptionCopy';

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

/** Mensaje del toast cuando falla una acción sobre la suscripción. */
export function subscriptionActionErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof ApiDomainError && error.code === 'RATE_LIMITED') {
        return SUBSCRIPTION_PANEL_FEEDBACK.rateLimited;
    }
    // El detail de un 502 viene del backend, sin tildes ni voseo.
    if (error instanceof ApiDomainError && error.code === 'PAYMENT_PROVIDER_ERROR') {
        return SUBSCRIPTION_PANEL_FEEDBACK.providerError;
    }
    if (error instanceof ApiDomainError) return error.message;
    return error instanceof Error ? error.message : fallback;
}
