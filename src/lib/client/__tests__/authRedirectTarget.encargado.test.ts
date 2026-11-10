import {
    getLoginRedirectTarget,
    getOnboardingRedirectTarget,
} from '@/lib/client/authRedirectTarget';

const ENCARGADO_REGISTER_INTENT_KEY = 'loopin_register_intent';

describe('getLoginRedirectTarget', () => {
    beforeEach(() => {
        sessionStorage.clear();
        document.cookie = `${ENCARGADO_REGISTER_INTENT_KEY}=; path=/; max-age=0`;
    });

    it('does not auto-redirect needsOnboarding encargado users', () => {
        sessionStorage.setItem(ENCARGADO_REGISTER_INTENT_KEY, 'encargado');

        expect(
            getLoginRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                emailNotVerified: false,
                isAuthenticated: false,
                userRole: null,
            })
        ).toBeNull();
    });

    it('redirects fully authenticated cliente to home', () => {
        expect(
            getLoginRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                emailNotVerified: false,
                isAuthenticated: true,
                userRole: 'cliente',
                token: 'valid-token',
            })
        ).toBe('/home');
    });

    it('does not auto-redirect encargado with pending business setup from login', () => {
        sessionStorage.setItem(ENCARGADO_REGISTER_INTENT_KEY, 'encargado');

        expect(
            getLoginRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                emailNotVerified: false,
                isAuthenticated: true,
                userRole: 'encargado',
                encargadoSetup: 'manager_only',
                token: 'valid-token',
            })
        ).toBeNull();
    });

    it('does not auto-redirect encargado with unknown setup from login', () => {
        sessionStorage.setItem(ENCARGADO_REGISTER_INTENT_KEY, 'encargado');

        expect(
            getLoginRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                emailNotVerified: false,
                isAuthenticated: true,
                userRole: 'encargado',
                token: 'valid-token',
            })
        ).toBeNull();
    });

    it('redirects fully authenticated encargado to dashboard', () => {
        sessionStorage.setItem(ENCARGADO_REGISTER_INTENT_KEY, 'encargado');

        expect(
            getLoginRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                emailNotVerified: false,
                isAuthenticated: true,
                userRole: 'encargado',
                encargadoSetup: 'complete',
                token: 'valid-token',
            })
        ).toBe('/res/dashboard');
    });
});

describe('getOnboardingRedirectTarget', () => {
    beforeEach(() => {
        sessionStorage.clear();
        document.cookie = `${ENCARGADO_REGISTER_INTENT_KEY}=; path=/; max-age=0`;
    });

    it('redirects encargado intent to step2', () => {
        sessionStorage.setItem(ENCARGADO_REGISTER_INTENT_KEY, 'encargado');

        expect(
            getOnboardingRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                needsOnboarding: true,
                user: null,
                token: 'token',
                hasResolvedFirebaseAuth: false,
            })
        ).toBe('/register/encargado/step2');
    });

    it('keeps a cliente with pending onboarding on the page (no self-redirect loop)', () => {
        sessionStorage.setItem(ENCARGADO_REGISTER_INTENT_KEY, 'cliente');

        expect(
            getOnboardingRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                needsOnboarding: true,
                user: { emailVerified: true },
                token: 'token',
                hasResolvedFirebaseAuth: true,
            })
        ).toBeNull();
    });

    it('with the cliente track still waits for firebase', () => {
        sessionStorage.setItem(ENCARGADO_REGISTER_INTENT_KEY, 'cliente');

        expect(
            getOnboardingRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                needsOnboarding: true,
                user: null,
                token: 'token',
                hasResolvedFirebaseAuth: false,
            })
        ).toBeNull();
    });

    it('with the cliente track still sends an unverified user to login', () => {
        sessionStorage.setItem(ENCARGADO_REGISTER_INTENT_KEY, 'cliente');

        expect(
            getOnboardingRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                needsOnboarding: true,
                user: { emailVerified: false },
                token: 'token',
                hasResolvedFirebaseAuth: true,
            })
        ).toBe('/login');
    });

    it('waits for firebase before sending cliente to login', () => {
        expect(
            getOnboardingRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                needsOnboarding: true,
                user: null,
                token: 'token',
                hasResolvedFirebaseAuth: false,
            })
        ).toBeNull();
    });

    it('sends to login when firebase resolved without verified user', () => {
        expect(
            getOnboardingRedirectTarget({
                hasLoadedFromStorage: true,
                authLoading: false,
                needsOnboarding: true,
                user: null,
                token: null,
                hasResolvedFirebaseAuth: true,
            })
        ).toBe('/login');
    });
});
