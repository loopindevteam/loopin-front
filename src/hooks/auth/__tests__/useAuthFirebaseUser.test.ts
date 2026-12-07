import { renderHook } from '@testing-library/react';
import type { User } from 'firebase/auth';
import { signOut } from 'firebase/auth';
import { useAuthFirebaseUser } from '@/hooks/auth/useAuthFirebaseUser';
import { useAuthStore } from '@/stores/useAuthStore';
import { syncServerSession, type SessionSyncResult } from '@/lib/auth/syncServerSession';
import { AuthBackendUnavailableError } from '@/lib/auth/authBackendError';

jest.mock('@/auth/firebase', () => ({ auth: {} }));
jest.mock('firebase/auth', () => ({ signOut: jest.fn() }));
jest.mock('@/lib/auth/syncServerSession', () => ({ syncServerSession: jest.fn() }));
jest.mock('@/utils/authCookies', () => ({ authCookies: { clearAuth: jest.fn() } }));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn(), warn: jest.fn() } }));

const mockedSync = syncServerSession as jest.MockedFunction<typeof syncServerSession>;
const PROFILE = { usuario: { usu_id: 'uid' } } as unknown as NonNullable<SessionSyncResult['profile']>;

function fakeUser(overrides: Partial<User> = {}): User {
    return {
        email: 'user@test.com',
        emailVerified: true,
        getIdToken: jest.fn().mockResolvedValue('tok'),
        ...overrides,
    } as unknown as User;
}

function renderProcess() {
    const { result } = renderHook(() =>
        useAuthFirebaseUser({
            store: useAuthStore.getState(),
            processingUsersRef: { current: new Set<string>() },
        })
    );
    return result.current;
}

describe('useAuthFirebaseUser', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        sessionStorage.clear();
        useAuthStore.setState(useAuthStore.getInitialState(), true);
    });

    it('shares one in-flight run between concurrent calls (login + onAuthStateChanged)', async () => {
        let resolveSync!: (value: SessionSyncResult) => void;
        mockedSync.mockReturnValue(new Promise((resolve) => { resolveSync = resolve; }));
        const processFirebaseUser = renderProcess();
        const user = fakeUser();

        const fromListener = processFirebaseUser(user);
        const fromLogin = processFirebaseUser(user);
        expect(fromLogin).toBe(fromListener);

        resolveSync({ ok: true, userExists: true, role: 'cliente', profile: PROFILE });
        await Promise.all([fromListener, fromLogin]);

        expect(mockedSync).toHaveBeenCalledTimes(1);
        expect(useAuthStore.getState().state).toMatchObject({
            type: 'AUTHENTICATED',
            token: 'tok',
            role: 'cliente',
        });
    });

    it('sends the register track so the server only probes those roles', async () => {
        sessionStorage.setItem('loopin_register_intent', 'encargado');
        mockedSync.mockResolvedValue({
            ok: true,
            userExists: true,
            role: 'encargado',
            profile: PROFILE,
            encargadoSetup: 'manager_only',
        });

        await renderProcess()(fakeUser());

        expect(mockedSync).toHaveBeenCalledWith({ token: 'tok' }, { registerTrack: 'encargado' });
        expect(useAuthStore.getState().getEncargadoSetup()).toBe('manager_only');
    });

    it('moves a user missing in the backend to onboarding', async () => {
        mockedSync.mockResolvedValue({ ok: true, userExists: false });

        await renderProcess()(fakeUser());

        expect(useAuthStore.getState().state.type).toBe('NEEDS_ONBOARDING');
        expect(signOut).not.toHaveBeenCalled();
    });

    it('does not call the server for an unverified email', async () => {
        await renderProcess()(fakeUser({ emailVerified: false }));

        expect(useAuthStore.getState().state.type).toBe('EMAIL_NOT_VERIFIED');
        expect(mockedSync).not.toHaveBeenCalled();
    });

    it('signs out an existing user without a valid role', async () => {
        mockedSync.mockResolvedValue({ ok: true, userExists: true });

        await expect(renderProcess()(fakeUser())).rejects.toThrow('Tu cuenta no tiene acceso a Loopin');
        expect(signOut).toHaveBeenCalled();
        expect(useAuthStore.getState().state.type).toBe('UNAUTHENTICATED');
    });

    it('reports the backend as unavailable when the profile could not be loaded', async () => {
        mockedSync.mockResolvedValue({
            ok: true,
            userExists: true,
            role: 'cliente',
            profileUnavailable: true,
        });

        await expect(renderProcess()(fakeUser())).rejects.toBeInstanceOf(
            AuthBackendUnavailableError
        );
    });

    it('signs out when the profile is missing', async () => {
        mockedSync.mockResolvedValue({ ok: true, userExists: true, role: 'cliente' });

        await expect(renderProcess()(fakeUser())).rejects.toThrow('No pudimos cargar tu perfil');
    });

    it('keeps the invalid-account message for a 401', async () => {
        mockedSync.mockResolvedValue({ ok: false, status: 401 });

        await expect(renderProcess()(fakeUser())).rejects.toThrow('No pudimos validar tu cuenta');
    });

    it('reports the backend as unavailable for a 502', async () => {
        mockedSync.mockResolvedValue({ ok: false, status: 502 });

        await expect(renderProcess()(fakeUser())).rejects.toBeInstanceOf(
            AuthBackendUnavailableError
        );
    });

    it('shows the backend detail (maintenance) when the server sends one', async () => {
        mockedSync.mockResolvedValue({
            ok: false,
            status: 502,
            detail: 'Servicio temporalmente en mantenimiento',
        });

        await expect(renderProcess()(fakeUser())).rejects.toMatchObject({
            name: 'AuthBackendUnavailableError',
            message: 'Servicio temporalmente en mantenimiento',
        });
    });

    it('keeps the invalid-account message for a 401 even with a detail', async () => {
        mockedSync.mockResolvedValue({ ok: false, status: 401, detail: 'invalid token' });

        await expect(renderProcess()(fakeUser())).rejects.toThrow('No pudimos validar tu cuenta');
    });
});
