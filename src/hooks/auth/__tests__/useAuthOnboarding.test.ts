import { act, renderHook } from '@testing-library/react';
import type { User } from 'firebase/auth';
import { sendEmailVerification } from 'firebase/auth';
import { useAuthOnboarding } from '@/hooks/auth/useAuthOnboarding';
import { useAuthStore } from '@/stores/useAuthStore';
import {
    clearPostLoginNavigation,
    isPostLoginNavigationPending,
} from '@/lib/auth/postLoginNavigation';
import type { AuthUserProfile } from '@/types/auth';

const router = { push: jest.fn() };

jest.mock('next/navigation', () => ({ useRouter: () => router }));
jest.mock('firebase/auth', () => ({ sendEmailVerification: jest.fn() }));
jest.mock('react-hot-toast', () => ({
    __esModule: true,
    default: { error: jest.fn(), success: jest.fn() },
}));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

const user = {
    email: 'nuevo@test.com',
    getIdToken: jest.fn().mockResolvedValue('tok'),
} as unknown as User;

function renderOnboarding(processFirebaseUser: (u: User) => Promise<void>) {
    useAuthStore.getState().setState({ type: 'NEEDS_ONBOARDING', firebaseUser: user, token: 'old' });
    const { result } = renderHook(() =>
        useAuthOnboarding({
            store: useAuthStore.getState(),
            processFirebaseUser,
            logout: jest.fn().mockResolvedValue(undefined),
        })
    );
    return result.current;
}

describe('useAuthOnboarding.completeOnboarding', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
        clearPostLoginNavigation();
        useAuthStore.setState(useAuthStore.getInitialState(), true);
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('marks its own navigation before the store becomes authenticated', async () => {
        let pendingWhenProcessed: boolean | undefined;
        const { completeOnboarding } = renderOnboarding(async () => {
            pendingWhenProcessed = isPostLoginNavigationPending();
            useAuthStore.getState().setState({
                type: 'AUTHENTICATED',
                firebaseUser: user,
                token: 'tok',
                role: 'cliente',
                profile: { usuario: {} } as unknown as AuthUserProfile,
            });
        });

        const done = completeOnboarding();
        await act(async () => {
            await jest.advanceTimersByTimeAsync(2000);
            await done;
        });

        expect(pendingWhenProcessed).toBe(true);
        expect(router.push).toHaveBeenCalledTimes(1);
        expect(router.push).toHaveBeenCalledWith('/home');
    });

    it.each([
        ['encargado', '/login?flow=encargado'],
        [null, '/login'],
    ])('resends the verification keeping the register flow (%s)', async (track, path) => {
        sessionStorage.clear();
        if (track) sessionStorage.setItem('loopin_register_intent', track);
        const { resendVerificationEmail } = renderOnboarding(async () => {});

        await act(async () => {
            await resendVerificationEmail();
        });

        expect(sendEmailVerification).toHaveBeenCalledWith(user, {
            url: `${window.location.origin}${path}`,
            handleCodeInApp: false,
        });
    });

    it('clears the mark when processing fails', async () => {
        const { completeOnboarding } = renderOnboarding(async () => {
            throw new Error('Usuario sin permisos válidos');
        });

        const done = completeOnboarding().catch(() => undefined);
        await act(async () => {
            await jest.advanceTimersByTimeAsync(2000);
            await done;
        });

        expect(isPostLoginNavigationPending()).toBe(false);
        expect(router.push).not.toHaveBeenCalled();
    });
});
