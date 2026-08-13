import { resolveInitPointRedirect } from '../redirectToInitPoint';

describe('resolveInitPointRedirect', () => {
    it('returns url when init_point is present', () => {
        expect(
            resolveInitPointRedirect('https://www.mercadopago.com/checkout')
        ).toBe('https://www.mercadopago.com/checkout');
    });

    it('returns null for empty values', () => {
        expect(resolveInitPointRedirect(null)).toBeNull();
        expect(resolveInitPointRedirect(undefined)).toBeNull();
        expect(resolveInitPointRedirect('')).toBeNull();
        expect(resolveInitPointRedirect('   ')).toBeNull();
    });
});
