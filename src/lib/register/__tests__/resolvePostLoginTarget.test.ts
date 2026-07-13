import { resolvePostLoginTarget } from '@/lib/register/resolvePostLoginTarget';

describe('resolvePostLoginTarget', () => {
    it('waits when email is not verified', () => {
        expect(
            resolvePostLoginTarget({
                registerTrack: 'encargado',
                emailNotVerified: true,
                needsOnboarding: true,
                isFullyAuthenticated: false,
                userRole: null,
            })
        ).toBeNull();
    });

    it('sends encargado track with needs onboarding to step2 after login', () => {
        expect(
            resolvePostLoginTarget({
                registerTrack: 'encargado',
                emailNotVerified: false,
                needsOnboarding: true,
                isFullyAuthenticated: false,
                userRole: null,
            })
        ).toBe('/register/encargado/step2');
    });

    it('sends encargado with manager_only setup to step3', () => {
        expect(
            resolvePostLoginTarget({
                registerTrack: 'encargado',
                emailNotVerified: false,
                needsOnboarding: false,
                isFullyAuthenticated: true,
                userRole: 'encargado',
                encargadoSetup: 'manager_only',
            })
        ).toBe('/register/encargado/step3');
    });

    it('sends authenticated encargado to business dashboard', () => {
        expect(
            resolvePostLoginTarget({
                registerTrack: 'encargado',
                emailNotVerified: false,
                needsOnboarding: false,
                isFullyAuthenticated: true,
                userRole: 'encargado',
                encargadoSetup: 'complete',
            })
        ).toBe('/res/dashboard');
    });

    it('sends cliente track with needs onboarding to onboarding', () => {
        expect(
            resolvePostLoginTarget({
                registerTrack: 'cliente',
                emailNotVerified: false,
                needsOnboarding: true,
                isFullyAuthenticated: false,
                userRole: null,
            })
        ).toBe('/onboarding');
    });

    it('sends authenticated cliente to home', () => {
        expect(
            resolvePostLoginTarget({
                registerTrack: 'cliente',
                emailNotVerified: false,
                needsOnboarding: false,
                isFullyAuthenticated: true,
                userRole: 'cliente',
            })
        ).toBe('/home');
    });

    it('sends encargado login without track to step3 when business is pending', () => {
        expect(
            resolvePostLoginTarget({
                registerTrack: null,
                emailNotVerified: false,
                needsOnboarding: false,
                isFullyAuthenticated: true,
                userRole: 'encargado',
                encargadoSetup: 'manager_only',
            })
        ).toBe('/register/encargado/step3');
    });
});