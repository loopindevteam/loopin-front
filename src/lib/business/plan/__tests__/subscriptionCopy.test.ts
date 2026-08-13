import {
    SUBSCRIPTION_DETAILS,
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

    it('distinguishes operating plan from subscription plan in detail labels', () => {
        expect(SUBSCRIPTION_DETAILS.operatingPlan).toMatch(/operás/i);
        expect(SUBSCRIPTION_DETAILS.subscriptionPlan).toMatch(/suscripción/i);
        expect(SUBSCRIPTION_DETAILS.panelTitle).toMatch(/Mercado Pago/i);
    });
});
