import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import { createUser } from '@/api/usuariosFetch';
import { auth } from '@/auth/firebase';
import {
    useRegisterStep2Submit,
    type RegisterStep2SubmitCallbacks,
} from '@/hooks/register/step2/useRegisterStep2Submit';
import type { Step2Data } from '@/hooks/register/step2/useRegisterStep2Form';
import { apiProblem } from '@/test-utils/apiProblem';

const mockClearData = jest.fn();

jest.mock('@/api/usuariosFetch', () => ({ createUser: jest.fn() }));
jest.mock('@/auth/firebase', () => ({
    auth: { authStateReady: jest.fn(), currentUser: null },
}));
jest.mock('@/context/RegisterContext', () => ({
    useRegister: () => ({
        data: { firebaseUID: 'uid-1' },
        updateStep2Data: jest.fn(),
        clearData: mockClearData,
    }),
}));
jest.mock('react-hot-toast', () => ({
    __esModule: true,
    default: { loading: jest.fn(() => 't'), success: jest.fn(), error: jest.fn(), dismiss: jest.fn() },
}));

const mockedCreateUser = createUser as jest.MockedFunction<typeof createUser>;
const mockedAuth = auth as unknown as {
    authStateReady: jest.Mock;
    currentUser: { uid: string; getIdToken: jest.Mock; delete: jest.Mock } | null;
};

const formData: Step2Data = {
    nombre: 'Ana',
    apellido: 'López',
    dni: '30111222',
    celular: '1123456789',
    provincia: 1,
    localidad: 2,
    fechaNacimiento: '2000-01-01',
};

function makeCallbacks(): jest.Mocked<RegisterStep2SubmitCallbacks> {
    return {
        onSuccess: jest.fn(),
        onSessionLost: jest.fn(),
        onFieldError: jest.fn(),
        onAlreadyRegistered: jest.fn(),
        onTermsRejected: jest.fn(),
    };
}

async function submit(callbacks: RegisterStep2SubmitCallbacks) {
    const { result } = renderHook(() => useRegisterStep2Submit());
    await act(async () => {
        await result.current.submit(formData, callbacks, {
            tycVersion: '3',
            acceptedTerms: true,
        });
    });
}

describe('useRegisterStep2Submit', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockedAuth.authStateReady.mockResolvedValue(undefined);
        mockedAuth.currentUser = {
            uid: 'uid-1',
            getIdToken: jest.fn().mockResolvedValue('token'),
            delete: jest.fn(),
        };
    });

    it('marks the DNI and keeps the Firebase account when the DNI is taken', async () => {
        const mensaje = 'Ya hay una cuenta registrada con este DNI.';
        mockedCreateUser.mockResolvedValue({
            ok: false,
            status: 400,
            data: apiProblem(400, 'DNI_ALREADY_REGISTERED', mensaje, {
                errors: [{ campo: 'usu_dni', code: 'DNI_ALREADY_REGISTERED', detail: mensaje }],
            }),
        } as never);
        const callbacks = makeCallbacks();

        await submit(callbacks);

        expect(callbacks.onFieldError).toHaveBeenCalledWith('dni', mensaje);
        expect(mockedAuth.currentUser?.delete).not.toHaveBeenCalled();
        expect(callbacks.onSuccess).not.toHaveBeenCalled();
        // Sin foco ni scroll en este paso, el toast acompaña al campo marcado.
        expect(toast.error).toHaveBeenCalledWith(mensaje, expect.anything());
    });

    it('sends to the login when the back rejects the session', async () => {
        mockedCreateUser.mockResolvedValue({
            ok: false,
            status: 401,
            data: { detail: 'Token invalido o expirado' },
        } as never);
        const callbacks = makeCallbacks();

        await submit(callbacks);

        expect(callbacks.onSessionLost).toHaveBeenCalled();
        expect(callbacks.onFieldError).not.toHaveBeenCalled();
    });

    it('sends an already registered account to the login', async () => {
        mockedCreateUser.mockResolvedValue({
            ok: false,
            status: 400,
            data: apiProblem(400, 'USER_ALREADY_REGISTERED', 'Ya terminaste tu registro.'),
        } as never);
        const callbacks = makeCallbacks();

        await submit(callbacks);

        expect(callbacks.onAlreadyRegistered).toHaveBeenCalled();
        expect(mockClearData).toHaveBeenCalled();
        expect(mockedAuth.currentUser?.delete).not.toHaveBeenCalled();
    });

    it('asks to accept the terms again when they changed', async () => {
        mockedCreateUser.mockResolvedValue({
            ok: false,
            status: 409,
            data: apiProblem(409, 'TYC_VERSION_OUTDATED', 'x'),
        } as never);
        const callbacks = makeCallbacks();

        await submit(callbacks);

        expect(callbacks.onTermsRejected).toHaveBeenCalledWith(expect.any(String));
        expect(callbacks.onFieldError).not.toHaveBeenCalled();
    });

    it('sends to the login when Firebase says the session is no longer valid', async () => {
        mockedAuth.currentUser?.getIdToken.mockRejectedValue({ code: 'auth/user-token-expired' });
        const callbacks = makeCallbacks();

        await submit(callbacks);

        expect(callbacks.onSessionLost).toHaveBeenCalled();
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });

    it('stays on the form for transient Firebase errors so the user can retry', async () => {
        mockedAuth.currentUser?.getIdToken.mockRejectedValue({ code: 'auth/network-request-failed' });
        const callbacks = makeCallbacks();

        await submit(callbacks);

        expect(callbacks.onSessionLost).not.toHaveBeenCalled();
        expect(toast.error).toHaveBeenCalled();
    });

    it('sends to the login when there is no Firebase session', async () => {
        mockedAuth.currentUser = null;
        const callbacks = makeCallbacks();

        await submit(callbacks);

        expect(callbacks.onSessionLost).toHaveBeenCalled();
        expect(mockedCreateUser).not.toHaveBeenCalled();
    });
});
