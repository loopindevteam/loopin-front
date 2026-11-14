import { renderHook } from '@testing-library/react';
import type { User } from 'firebase/auth';
import { signInWithEmailAndPassword, signInWithPopup } from 'firebase/auth';
import { useAuthLogin } from '@/hooks/auth/useAuthLogin';
import { useAuthStore } from '@/stores/useAuthStore';
import { countLogin } from '@/api/usuariosFetch';
import type { AuthUserProfile } from '@/types/auth';
import {
    clearPostLoginNavigation,
    isPostLoginNavigationPending,
} from '@/lib/auth/postLoginNavigation';

const router = { replace: jest.fn() };

jest.mock('next/navigation', () => ({ useRouter: () => router }));
jest.mock('@/auth/firebase', () => ({ auth: {}, googleProvider: { addScope: jest.fn() } }));
jest.mock('firebase/auth', () => ({
    signInWithEmailAndPassword: jest.fn(),
    signInWithPopup: jest.fn(),
}));
jest.mock('@/api/usuariosFetch', () => ({ countLogin: jest.fn() }));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn(), warn: jest.fn() } }));

const mockedSignIn = signInWithEmailAndPassword as jest.MockedFunction<typeof signInWithEmailAndPassword>;
const mockedPopup = signInWithPopup as jest.MockedFunction<typeof signInWithPopup>;
const mockedCountLogin = countLogin as jest.MockedFunction<typeof countLogin>;

const user = { email: 'user@test.com' } as unknown as User;
const PROFILE = { usuario: { usu_id: 'uid' } } as unknown as AuthUserProfile;

function authenticateAs(role: 'cliente' | 'admin') {
    useAuthStore.getState().setState({
        type: 'AUTHENTICATED',
        firebaseUser: user,
        token: 'tok',
        role,
        profile: PROFILE,
    });
}

/** Simula que onAuthStateChanged ya está procesando: resuelve más tarde. */
function slowProcess(onDone: () => void) {
    let finish!: () => void;
    const processFirebaseUser = jest.fn(
        () => new Promise<void>((resolve) => {
            finish = () => {
                onDone();
                resolve();
            };
        })
    );
    return { processFirebaseUser, finish: () => finish() };
}

function renderLogin(processFirebaseUser: (u: User) => Promise<void>) {
    const { result } = renderHook(() =>
        useAuthLogin({ store: useAuthStore.getState(), processFirebaseUser })
    );
    return result.current;
}

describe('useAuthLogin', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
        clearPostLoginNavigation();
        useAuthStore.setState(useAuthStore.getInitialState(), true);
        mockedSignIn.mockResolvedValue({ user } as never);
        mockedPopup.mockResolvedValue({ user } as never);
        // Nunca resuelve: el login no tiene que esperarlo.
        mockedCountLogin.mockReturnValue(new Promise(() => {}));
    });

    it('waits for the user to be processed and then navigates', async () => {
        const { processFirebaseUser, finish } = slowProcess(() => authenticateAs('cliente'));
        const { login } = renderLogin(processFirebaseUser);

        const pending = login('user@test.com', 'secret');
        await Promise.resolve();
        expect(router.replace).not.toHaveBeenCalled();

        finish();

        await expect(pending).resolves.toBe(true);
        expect(router.replace).toHaveBeenCalledWith('/home');
        expect(useAuthStore.getState().getIsLogginIn()).toBe(false);
        // useLoginRedirect no repite la navegación.
        expect(isPostLoginNavigationPending()).toBe(true);
    });

    it('counts the login in the background with the session token', async () => {
        const { login } = renderLogin(async () => authenticateAs('cliente'));

        await expect(login('user@test.com', 'secret')).resolves.toBe(true);
        expect(mockedCountLogin).toHaveBeenCalledWith('tok');
    });

    it('counts Google logins too', async () => {
        const { loginWithGoogle } = renderLogin(async () => authenticateAs('admin'));

        await expect(loginWithGoogle()).resolves.toBe(true);
        expect(router.replace).toHaveBeenCalledWith('/admin');
        expect(mockedCountLogin).toHaveBeenCalledWith('tok');
    });

    it('does not navigate nor count when the email is not verified', async () => {
        const { login } = renderLogin(async () => {
            useAuthStore.getState().setState({ type: 'EMAIL_NOT_VERIFIED', firebaseUser: user });
        });

        await expect(login('user@test.com', 'secret')).resolves.toBe(false);
        expect(router.replace).not.toHaveBeenCalled();
        expect(mockedCountLogin).not.toHaveBeenCalled();
        expect(isPostLoginNavigationPending()).toBe(false);
    });
});
