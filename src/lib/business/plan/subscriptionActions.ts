import type { SubscriptionStatus } from '@/types/domain/billing';

/** Estados donde tiene sentido ofrecer "sincronizar" contra el proveedor de pago. */
const SYNCABLE_STATUSES: ReadonlySet<SubscriptionStatus> = new Set([
    'pending_checkout',
    'grace_period',
    'payment_failed',
    // El backend sincroniza una pausada: si MP la reactiva, el sync la vuelve a active.
    'paused',
    'error',
]);

export function isSubscriptionSyncable(status: SubscriptionStatus): boolean {
    return SYNCABLE_STATUSES.has(status);
}

/**
 * Anular o revertir un cambio pendiente usa cambiar-plan, que el backend solo acepta con la
 * suscripción `active` (en otro estado responde 409). El aviso del cambio se sigue mostrando.
 */
export function canUndoPendingPlanChange(status: SubscriptionStatus): boolean {
    return status === 'active';
}
