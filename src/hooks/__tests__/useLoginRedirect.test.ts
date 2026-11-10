import { renderHook } from '@testing-library/react';
import { useLoginRedirect } from '@/hooks/useLoginRedirect';
import { markPostLoginNavigation } from '@/lib/auth/postLoginNavigation';

const router = { replace: jest.fn() };
const authState = {
    isLoading: false,
    isAuthenticated: true,
    emailNotVerified: false,
    userRole: 'cliente',
    hasLoadedFromStorage: true,
    encargadoSetup: null,
    token: 'tok',
    isLogginIn: true,
    isLoggingInWithGoogle: false,
};

jest.mock('next/navigation', () => ({
    useRouter: () => router,
    useSearchParams: () => new URLSearchParams(),
}));
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => authState }));
jest.mock('@/lib/server/auth/jwt', () => ({ isJwtExpired: () => false }));

describe('useLoginRedirect', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
        authState.isLogginIn = true;
    });

    it('does not repeat the navigation that login() already started', () => {
        const { rerender } = renderHook(() => useLoginRedirect());

        // login() navegó y después liberó isLogginIn.
        markPostLoginNavigation();
        authState.isLogginIn = false;
        rerender();

        expect(router.replace).not.toHaveBeenCalled();
    });

    it('still redirects an authenticated user that lands on /login', () => {
        markPostLoginNavigation(); // marca vieja de un login anterior
        authState.isLogginIn = false;

        renderHook(() => useLoginRedirect());

        expect(router.replace).toHaveBeenCalledWith('/home');
    });
});
