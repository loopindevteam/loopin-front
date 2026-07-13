import {
    AUTH_DESTINATION,
    resolveAuthDestination,
    resolveAuthDestinationForSession,
    resolveEncargadoDestination,
} from '@/lib/auth/resolveAuthDestination';

describe('resolveEncargadoDestination', () => {
    it('sends complete encargado to dashboard', () => {
        expect(resolveEncargadoDestination('complete')).toBe(AUTH_DESTINATION.DASHBOARD);
    });

    it('sends manager_only to step3', () => {
        expect(resolveEncargadoDestination('manager_only')).toBe(
            AUTH_DESTINATION.ENCARGADO_STEP3
        );
    });

    it('sends none to step2', () => {
        expect(resolveEncargadoDestination('none')).toBe(AUTH_DESTINATION.ENCARGADO_STEP2);
        expect(resolveEncargadoDestination(undefined)).toBe(AUTH_DESTINATION.ENCARGADO_STEP2);
    });
});

describe('resolveAuthDestinationForSession', () => {
    it('ignores encargado register track and goes to dashboard when complete', () => {
        expect(
            resolveAuthDestinationForSession({
                userRole: 'encargado',
                encargadoSetup: 'complete',
            })
        ).toBe(AUTH_DESTINATION.DASHBOARD);
    });

    it('resumes encargado at step3 when sucursal is pending', () => {
        expect(
            resolveAuthDestinationForSession({
                userRole: 'encargado',
                encargadoSetup: 'manager_only',
            })
        ).toBe(AUTH_DESTINATION.ENCARGADO_STEP3);
    });

    it('sends cliente to home', () => {
        expect(
            resolveAuthDestinationForSession({
                userRole: 'cliente',
            })
        ).toBe(AUTH_DESTINATION.HOME);
    });

    it('waits when email is not verified', () => {
        expect(
            resolveAuthDestinationForSession({
                emailNotVerified: true,
                userRole: 'cliente',
            })
        ).toBeNull();
    });
});

describe('resolveAuthDestination with registerTrack', () => {
    it('sends encargado signup with needs onboarding to step2', () => {
        expect(
            resolveAuthDestination({
                registerTrack: 'encargado',
                needsOnboarding: true,
            })
        ).toBe(AUTH_DESTINATION.ENCARGADO_STEP2);
    });

    it('sends cliente signup with needs onboarding to onboarding', () => {
        expect(
            resolveAuthDestination({
                registerTrack: 'cliente',
                needsOnboarding: true,
            })
        ).toBe(AUTH_DESTINATION.ONBOARDING);
    });
});
