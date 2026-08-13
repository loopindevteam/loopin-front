import { getSubscriptionPollingInterval } from '@/hooks/business/billingPolling';

describe('billing subscription polling', () => {
    it.each(['pending_checkout', 'grace_period'] as const)(
        'polls while subscription is %s',
        (status) => {
            expect(getSubscriptionPollingInterval(status)).toBe(5_000);
        }
    );

    it.each(['none', 'active', 'payment_failed', 'cancelled', 'expired'] as const)(
        'stops polling for %s',
        (status) => {
            expect(getSubscriptionPollingInterval(status)).toBe(false);
        }
    );

    it('can be disabled explicitly', () => {
        expect(getSubscriptionPollingInterval('pending_checkout', false)).toBe(false);
    });
});
