import { sanitizeAuthReturnPath } from '@/lib/client/authReturnPath';
import { getLoginRedirectTarget } from '@/lib/client/authRedirectTarget';

describe('sanitizeAuthReturnPath', () => {
    it('allows internal dashboard paths', () => {
        expect(sanitizeAuthReturnPath('/res/dashboard')).toBe('/res/dashboard');
    });

    it('blocks auth entry paths', () => {
        expect(sanitizeAuthReturnPath('/login')).toBeNull();
        expect(sanitizeAuthReturnPath('/register/encargado/step3')).toBeNull();
        expect(sanitizeAuthReturnPath('/pagos/resultado')).toBeNull();
    });

    it('blocks external URLs', () => {
        expect(sanitizeAuthReturnPath('//evil.com')).toBeNull();
    });
});

describe('getLoginRedirectTarget with returnPath', () => {
    it('uses safe return path when it matches resolved destination', () => {
        expect(
            getLoginRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                emailNotVerified: false,
                isAuthenticated: true,
                userRole: 'encargado',
                encargadoSetup: 'complete',
                token: 'valid-token',
                returnPath: '/res/dashboard',
            })
        ).toBe('/res/dashboard');
    });
});
