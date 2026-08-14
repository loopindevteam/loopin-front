export const MP_CHECKOUT_WINDOW_NAME = 'loopin-mp-checkout';

export function resolveInitPointRedirect(
    initPoint: string | null | undefined
): string | null {
    if (!initPoint || initPoint.trim().length === 0) {
        return null;
    }
    return initPoint;
}

/** Abrir antes del await para no chocar con el bloqueo de popups. */
export function openCheckoutPlaceholder(): Window | null {
    if (typeof window === 'undefined') return null;
    return window.open('about:blank', MP_CHECKOUT_WINDOW_NAME);
}

export function navigateCheckoutWindow(
    checkoutWindow: Window | null,
    url: string
): boolean {
    if (typeof window === 'undefined') return false;

    if (checkoutWindow && !checkoutWindow.closed) {
        checkoutWindow.location.replace(url);
        checkoutWindow.focus();
        return true;
    }

    const opened = window.open(url, MP_CHECKOUT_WINDOW_NAME);
    if (opened && !opened.closed) {
        opened.focus();
        return true;
    }
    return false;
}
