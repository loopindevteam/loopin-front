import { getEncargadoStepAccess } from '@/lib/register/encargado/encargadoStepAccess';

describe('getEncargadoStepAccess', () => {
    it('waits while auth is loading', () => {
        expect(
            getEncargadoStepAccess({
                hasLoadedFromStorage: false,
                authLoading: true,
                token: null,
                emailNotVerified: false,
            })
        ).toBe('loading');
    });

    it('requires login without token', () => {
        expect(
            getEncargadoStepAccess({
                hasLoadedFromStorage: true,
                authLoading: false,
                token: null,
                emailNotVerified: false,
            })
        ).toBe('login');
    });

    it('requires login when email is not verified', () => {
        expect(
            getEncargadoStepAccess({
                hasLoadedFromStorage: true,
                authLoading: false,
                token: 'token',
                emailNotVerified: true,
            })
        ).toBe('login');
    });

    it('allows form with token and verified email state', () => {
        expect(
            getEncargadoStepAccess({
                hasLoadedFromStorage: true,
                authLoading: false,
                token: 'token',
                emailNotVerified: false,
            })
        ).toBe('ready');
    });
});
