import { resolvePlanChangeFlow } from '../resolvePlanChangeFlow';

const INICIAL = 'loopin_plan_inicial';
const EXPERTO = 'loopin_plan_experto';

describe('resolvePlanChangeFlow', () => {
    it('changes plan without cancelling an active subscription', () => {
        expect(resolvePlanChangeFlow('active', INICIAL, EXPERTO)).toBe('change');
    });

    it('does nothing when the active plan is selected again', () => {
        expect(resolvePlanChangeFlow('active', EXPERTO, EXPERTO)).toBe('same_plan');
    });

    it('replaces an unpaid checkout of another plan', () => {
        expect(resolvePlanChangeFlow('pending_checkout', INICIAL, EXPERTO)).toBe('replace_checkout');
    });

    it('asks to regularize payment during grace period', () => {
        expect(resolvePlanChangeFlow('grace_period', INICIAL, EXPERTO)).toBe('regularize_first');
    });

    it('warns before a checkout that leaves paid days of a cancelled subscription unused', () => {
        expect(resolvePlanChangeFlow('cancelled', INICIAL, EXPERTO, true)).toBe(
            'checkout_over_paid_period'
        );
    });

    it('warns before resubscribing to the cancelled plan that still has paid days', () => {
        expect(resolvePlanChangeFlow('cancelled', EXPERTO, EXPERTO, true)).toBe(
            'resubscribe_over_paid_period'
        );
    });

    it('asks to cancel a paused subscription before contracting another plan', () => {
        expect(resolvePlanChangeFlow('paused', INICIAL, EXPERTO, true)).toBe('cancel_paused_first');
        expect(resolvePlanChangeFlow('paused', INICIAL, EXPERTO, false)).toBe('cancel_paused_first');
        expect(resolvePlanChangeFlow('paused', EXPERTO, EXPERTO, true)).toBe('same_plan');
    });

    it('goes straight to checkout when there is no live subscription', () => {
        expect(resolvePlanChangeFlow('cancelled', INICIAL, EXPERTO)).toBe('checkout');
        expect(resolvePlanChangeFlow('cancelled', EXPERTO, EXPERTO, false)).toBe('checkout');
        expect(resolvePlanChangeFlow('none', null, EXPERTO)).toBe('checkout');
        expect(resolvePlanChangeFlow(undefined, undefined, EXPERTO)).toBe('checkout');
    });
});
