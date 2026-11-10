import { resolveVerifyEmailLoginPath } from '@/lib/client/verifyEmailLoginPath';

describe('resolveVerifyEmailLoginPath', () => {
    const origin = 'https://loopin.com.ar';

    it('keeps the encargado flow from the email continueUrl', () => {
        expect(
            resolveVerifyEmailLoginPath('https://loopin.com.ar/login?flow=encargado', origin)
        ).toBe('/login?flow=encargado');
    });

    it('keeps the plain login of the cliente email', () => {
        expect(resolveVerifyEmailLoginPath('https://loopin.com.ar/login', origin)).toBe('/login');
    });

    it.each([
        null,
        '',
        'https://evil.example/login?flow=encargado',
        'https://loopin.com.ar/res/dashboard',
        '//evil.example/login',
        'not a url::',
    ])('falls back to /login for %p', (continueUrl) => {
        expect(resolveVerifyEmailLoginPath(continueUrl, origin)).toBe('/login');
    });
});
