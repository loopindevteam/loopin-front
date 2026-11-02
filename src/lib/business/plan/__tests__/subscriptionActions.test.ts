import { canUndoPendingPlanChange, isSubscriptionSyncable } from '../subscriptionActions';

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
});
