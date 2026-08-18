import {
    getInAppProvider,
    isInAppBrowser,
    isInAppProvider,
} from '@/lib/inAppBrowser';

describe('inAppBrowser', () => {
    test('detecta Instagram', () => {
        const ua =
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Instagram 312.0.0.0.0';
        expect(getInAppProvider(ua)).toBe('Instagram');
        expect(isInAppBrowser(ua)).toBe(true);
    });

    test('detecta Facebook', () => {
        const ua =
            'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 FBAV/456.0.0.0.0';
        expect(getInAppProvider(ua)).toBe('Facebook');
    });

    test('detecta TikTok', () => {
        const ua =
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) musical_ly_32.0.0';
        expect(getInAppProvider(ua)).toBe('TikTok');
    });

    test('detecta WhatsApp', () => {
        const ua =
            'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/122.0.0.0 Mobile Safari/537.36 WhatsApp/2.24.8.76';
        expect(getInAppProvider(ua)).toBe('WhatsApp');
        expect(isInAppBrowser(ua)).toBe(true);
    });

    test('ignora navegadores normales', () => {
        const ua =
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Version/17.0 Mobile/15E148 Safari/604.1';
        expect(getInAppProvider(ua)).toBeNull();
        expect(isInAppBrowser(ua)).toBe(false);
    });

    test('valida proveedores permitidos', () => {
        expect(isInAppProvider('Instagram')).toBe(true);
        expect(isInAppProvider('WhatsApp')).toBe(true);
        expect(isInAppProvider(undefined)).toBe(false);
    });
});
