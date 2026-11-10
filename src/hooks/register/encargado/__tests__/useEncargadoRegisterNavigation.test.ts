import { renderHook } from '@testing-library/react';
import { useEncargadoRegisterNavigation } from '@/hooks/register/encargado/useEncargadoRegisterNavigation';
import { getRegisterTrack, setEncargadoRegisterIntent } from '@/lib/auth/registerTrack';

const router = { push: jest.fn() };

jest.mock('next/navigation', () => ({ useRouter: () => router }));

describe('useEncargadoRegisterNavigation', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
    });

    it('goes back to the cliente onboarding without the encargado mark', () => {
        setEncargadoRegisterIntent();
        const { result } = renderHook(() => useEncargadoRegisterNavigation());

        result.current.goToClienteOnboarding();

        expect(getRegisterTrack()).toBeNull();
        expect(router.push).toHaveBeenCalledWith('/onboarding');
    });

    it('keeps the encargado flow when going to login from the register', () => {
        const { result } = renderHook(() => useEncargadoRegisterNavigation());

        result.current.goToLogin({ registerFlow: true });

        expect(getRegisterTrack()).toBe('encargado');
        expect(router.push).toHaveBeenCalledWith('/login?flow=encargado');
    });
});
