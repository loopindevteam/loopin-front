import { act, renderHook } from '@testing-library/react';
import toast from 'react-hot-toast';
import {
    ENTERING_FALLBACK_MS,
    useLoginEnteringFeedback,
} from '@/hooks/useLoginEnteringFeedback';

jest.mock('react-hot-toast', () => ({
    __esModule: true,
    default: {
        loading: jest.fn(() => 'toast-1'),
        success: jest.fn(),
        dismiss: jest.fn(),
    },
}));

const mockedToast = toast as jest.Mocked<typeof toast>;

describe('useLoginEnteringFeedback', () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useFakeTimers();
    });

    afterEach(() => {
        jest.useRealTimers();
    });

    it('keeps "Entrando…" until the login page unmounts, then shows success', () => {
        const { result, unmount } = renderHook(() => useLoginEnteringFeedback());

        act(() => result.current.startEntering('login-toast'));

        expect(result.current.isEntering).toBe(true);
        // Infinity: el duration global del Toaster (4 s) no lo cierra antes de llegar.
        expect(mockedToast.loading).toHaveBeenCalledWith('Entrando…', {
            id: 'login-toast',
            duration: Infinity,
        });

        unmount();

        expect(mockedToast.success).toHaveBeenCalledWith('Sesión iniciada', expect.objectContaining({ id: 'toast-1' }));
        // La clave tiene que estar presente para pisar el Infinity heredado.
        const successOptions = mockedToast.success.mock.calls[0]?.[1] ?? {};
        expect(Object.prototype.hasOwnProperty.call(successOptions, 'duration')).toBe(true);
        expect(successOptions.duration).toBeUndefined();
    });

    it('uses the custom success message (onboarding)', () => {
        const { result, unmount } = renderHook(() =>
            useLoginEnteringFeedback('¡Perfil completado! Bienvenido a Loopin')
        );

        act(() => result.current.startEntering('onboarding-toast'));
        unmount();

        expect(mockedToast.success).toHaveBeenCalledWith(
            '¡Perfil completado! Bienvenido a Loopin',
            expect.objectContaining({ id: 'toast-1' })
        );
    });

    it('releases the button if the page is still mounted after the fallback', () => {
        const { result, unmount } = renderHook(() => useLoginEnteringFeedback());

        act(() => result.current.startEntering());
        act(() => {
            jest.advanceTimersByTime(ENTERING_FALLBACK_MS);
        });

        expect(result.current.isEntering).toBe(false);
        expect(mockedToast.dismiss).toHaveBeenCalledWith('toast-1');

        unmount();
        expect(mockedToast.success).not.toHaveBeenCalled();
    });
});
