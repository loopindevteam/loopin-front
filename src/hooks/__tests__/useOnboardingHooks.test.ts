import { renderHook } from '@testing-library/react';
import { useOnboardingHooks } from '@/hooks/useOnboardingHooks';
import {
    clearPostLoginNavigation,
    markPostLoginNavigation,
} from '@/lib/auth/postLoginNavigation';

const router = { replace: jest.fn() };
const authState = {
    isLoading: false,
    needsOnboarding: true,
    user: { emailVerified: true } as { emailVerified: boolean } | null,
    token: 'tok' as string | null,
    hasLoadedFromStorage: true,
    hasResolvedFirebaseAuth: true,
    logout: jest.fn(),
};

jest.mock('next/navigation', () => ({ useRouter: () => router }));
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => authState }));
jest.mock('@/hooks/useLocationForm', () => ({
    useLocationForm: () => ({
        provinciaOptions: [],
        localidadOptions: [],
        selectedProvincia: null,
        selectedLocalidad: null,
        setSelectedProvincia: jest.fn(),
        setSelectedLocalidad: jest.fn(),
        isLoading: false,
    }),
}));
jest.mock('react-hot-toast', () => ({ __esModule: true, default: { error: jest.fn() } }));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

function renderGuard() {
    return renderHook(() => useOnboardingHooks({ setValue: jest.fn() }));
}

describe('useOnboardingHooks guard', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
        clearPostLoginNavigation();
        authState.needsOnboarding = true;
    });

    it('keeps a cliente with pending onboarding on the page', () => {
        sessionStorage.setItem('loopin_register_intent', 'cliente');

        const { result } = renderGuard();

        expect(router.replace).not.toHaveBeenCalled();
        expect(result.current.isRedirecting).toBe(false);
    });

    it('shows the spinner while sending a registered user home', () => {
        authState.needsOnboarding = false;

        const { result } = renderGuard();

        expect(router.replace).toHaveBeenCalledWith('/home');
        expect(result.current.isRedirecting).toBe(true);
    });

    it('a mark left by a previous completeOnboarding does not stop the guard', () => {
        markPostLoginNavigation(); // completeOnboarding navegó y se volvió con "atrás"
        authState.needsOnboarding = false;

        const { result } = renderGuard();

        expect(router.replace).toHaveBeenCalledWith('/home');
        expect(result.current.isRedirecting).toBe(true);
    });

    it('does not repeat the navigation of completeOnboarding', () => {
        const { result, rerender } = renderGuard();

        markPostLoginNavigation(); // completeOnboarding, antes de autenticar
        authState.needsOnboarding = false;
        rerender();

        expect(router.replace).not.toHaveBeenCalled();
        expect(result.current.isRedirecting).toBe(false);
    });
});
