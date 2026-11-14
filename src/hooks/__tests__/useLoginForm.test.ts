import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import { useLoginForm } from '@/hooks/useLoginForm';

const login = jest.fn();

jest.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
jest.mock('@/hooks/useAuth', () => ({ useAuth: () => ({ login, isLogginIn: false }) }));
jest.mock('@/utils/logger', () => ({ logger: { error: jest.fn() } }));
jest.mock('react-hot-toast', () => ({
    __esModule: true,
    default: {
        loading: jest.fn(() => 'login-toast'),
        success: jest.fn(),
        error: jest.fn(),
        dismiss: jest.fn(),
    },
}));

const mockedToast = toast as jest.Mocked<typeof toast>;

async function submitWith(result: boolean) {
    login.mockResolvedValue(result);
    const { result: hook } = renderHook(() => useLoginForm());
    act(() => {
        hook.current.handleInputChange({ target: { name: 'email', value: 'a@b.com' } } as React.ChangeEvent<HTMLInputElement>);
    });
    act(() => {
        hook.current.handleInputChange({ target: { name: 'password', value: 'secret' } } as React.ChangeEvent<HTMLInputElement>);
    });
    await act(async () => {
        await hook.current.handleSubmit();
    });
    return hook;
}

describe('useLoginForm', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('keeps the form busy with "Entrando…" when login navigates', async () => {
        const hook = await submitWith(true);

        expect(mockedToast.loading).toHaveBeenLastCalledWith('Entrando…', expect.objectContaining({ id: 'login-toast' }));
        expect(hook.current.isSubmitting).toBe(true);
        expect(mockedToast.success).not.toHaveBeenCalled();
    });

    it('shows no success toast when login does not navigate (email not verified)', async () => {
        const hook = await submitWith(false);

        expect(mockedToast.dismiss).toHaveBeenCalledWith('login-toast');
        expect(mockedToast.success).not.toHaveBeenCalled();
        expect(hook.current.isSubmitting).toBe(false);
    });
});
