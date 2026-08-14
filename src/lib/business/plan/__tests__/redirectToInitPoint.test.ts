import {
    MP_CHECKOUT_WINDOW_NAME,
    navigateCheckoutWindow,
    openCheckoutPlaceholder,
    resolveInitPointRedirect,
} from '../redirectToInitPoint';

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

describe('checkout window helpers', () => {
    const url = 'https://www.mercadopago.com/checkout';
    const originalOpen = window.open;

    afterEach(() => {
        window.open = originalOpen;
    });

    it('opens a named placeholder window', () => {
        const fakeWindow = { closed: false } as Window;
        window.open = jest.fn(() => fakeWindow);

        expect(openCheckoutPlaceholder()).toBe(fakeWindow);
        expect(window.open).toHaveBeenCalledWith(
            'about:blank',
            MP_CHECKOUT_WINDOW_NAME
        );
    });

    it('navigates an existing window', () => {
        const replace = jest.fn();
        const focus = jest.fn();
        const checkoutWindow = {
            closed: false,
            location: { replace },
            focus,
        } as unknown as Window;
        window.open = jest.fn();

        expect(navigateCheckoutWindow(checkoutWindow, url)).toBe(true);
        expect(replace).toHaveBeenCalledWith(url);
        expect(window.open).not.toHaveBeenCalled();
    });

    it('falls back to window.open when placeholder is missing', () => {
        const opened = { closed: false, focus: jest.fn() } as unknown as Window;
        window.open = jest.fn(() => opened);

        expect(navigateCheckoutWindow(null, url)).toBe(true);
        expect(window.open).toHaveBeenCalledWith(url, MP_CHECKOUT_WINDOW_NAME);
    });

    it('returns false when the popup is blocked', () => {
        window.open = jest.fn(() => null);
        expect(navigateCheckoutWindow(null, url)).toBe(false);
    });
});
