import type { SubscriptionStatus } from '@/types/domain/billing';

const SUBSCRIPTION_POLL_INTERVAL = 5_000;

export function getSubscriptionPollingInterval(
    status: SubscriptionStatus | undefined,
    polling = true
): number | false {
    if (!polling) return false;
    return status === 'pending_checkout' || status === 'grace_period'
        ? SUBSCRIPTION_POLL_INTERVAL
        : false;
}

