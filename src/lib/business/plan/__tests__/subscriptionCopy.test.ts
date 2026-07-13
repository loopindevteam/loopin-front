import {
    SUBSCRIPTION_STATUS_DESCRIPTIONS,
    SUBSCRIPTION_STATUS_LABELS,
} from '../subscriptionCopy';
import { subscriptionStatusSchema } from '@/types/domain/billing';

describe('subscriptionCopy', () => {
    it('defines label and description for every subscription status', () => {
        for (const status of subscriptionStatusSchema.options) {
            expect(SUBSCRIPTION_STATUS_LABELS[status]).toBeTruthy();
            expect(SUBSCRIPTION_STATUS_DESCRIPTIONS[status]).toBeTruthy();
        }
    });
});
