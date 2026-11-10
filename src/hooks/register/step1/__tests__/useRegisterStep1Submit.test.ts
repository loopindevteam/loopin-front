import { act, renderHook } from '@testing-library/react';
import { createUserWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { useRegisterStep1Submit } from '@/hooks/register/step1/useRegisterStep1Submit';
import type { Step1Data } from '@/hooks/register/step1/useRegisterStep1Form';

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@/auth/firebase', () => ({ auth: { currentUser: null } }));
jest.mock('firebase/auth', () => ({
    createUserWithEmailAndPassword: jest.fn(),
    sendEmailVerification: jest.fn(),
    signOut: jest.fn().mockResolvedValue(undefined),
}));
jest.mock('react-hot-toast', () => ({
    __esModule: true,
    default: { loading: jest.fn(() => 't'), success: jest.fn(), error: jest.fn() },
}));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));

const mockedCreate = createUserWithEmailAndPassword as jest.MockedFunction<typeof createUserWithEmailAndPassword>;
const mockedSend = sendEmailVerification as jest.MockedFunction<typeof sendEmailVerification>;

const formData = { email: 'nuevo@test.com', password: 'Secret123!' } as Step1Data;

async function register(options?: { loginPath?: string }) {
    const { result } = renderHook(() => useRegisterStep1Submit(options));
    await act(async () => {
        await result.current.submit(formData);
    });
}

describe('useRegisterStep1Submit', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockedCreate.mockResolvedValue({ user: { email: formData.email } } as never);
        mockedSend.mockResolvedValue(undefined);
    });

    it('links the verification email to the plain login for clientes', async () => {
        await register();

        expect(mockedSend).toHaveBeenCalledWith(expect.anything(), {
            url: `${window.location.origin}/login`,
            handleCodeInApp: false,
        });
    });

    it('keeps the encargado flow in the verification link', async () => {
        await register({ loginPath: '/login?flow=encargado' });

        expect(mockedSend).toHaveBeenCalledWith(expect.anything(), {
            url: `${window.location.origin}/login?flow=encargado`,
            handleCodeInApp: false,
        });
    });
});
