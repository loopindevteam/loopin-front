import { createElement } from 'react';
import { act, render, renderHook } from '@testing-library/react';
import toast, { Toaster, useToasterStore } from 'react-hot-toast';

/**
 * react-hot-toast mezcla las opciones de un toast que se reemplaza por id con
 * las del anterior. Los toasts de carga del login usan `duration: Infinity`
 * (el Toaster global corta a los 4 s), así que quien los reemplace tiene que
 * resetear el duration o el resultado no se cierra nunca.
 */
describe('replacing the Infinity loading toasts of the login', () => {
    it('inherits Infinity when the duration is not reset', () => {
        const { result } = renderHook(() => useToasterStore());

        act(() => {
            toast.loading('Entrando…', { id: 'inherits', duration: Infinity });
            toast.success('Sesión iniciada', { id: 'inherits' });
        });

        expect(result.current.toasts.find((t) => t.id === 'inherits')?.duration).toBe(Infinity);
    });

    it('goes back to the default success duration with duration: undefined', () => {
        const { result } = renderHook(() => useToasterStore());

        act(() => {
            toast.loading('Entrando…', { id: 'resets', duration: Infinity });
            toast.success('Sesión iniciada', { id: 'resets', duration: undefined });
        });

        // El store resuelve el default del tipo (success = 2000 sin Toaster;
        // en la app, el duration del Toaster de layout.tsx).
        expect(result.current.toasts.find((t) => t.id === 'resets')?.duration).toBe(2000);
    });

    it('with the 4 s Toaster of layout.tsx, the login toasts last until replaced', () => {
        jest.useFakeTimers();
        // jsdom no trae matchMedia y el Toaster lo usa para prefers-reduced-motion.
        window.matchMedia ??= ((query: string) => ({
            matches: false,
            media: query,
            onchange: null,
            addListener: () => {},
            removeListener: () => {},
            addEventListener: () => {},
            removeEventListener: () => {},
            dispatchEvent: () => false,
        })) as typeof window.matchMedia;
        try {
            render(createElement(Toaster, { toastOptions: { duration: 4000 } }));
            const { result } = renderHook(() => useToasterStore());
            const visible = () => result.current.toasts.find((t) => t.id === 'flow')?.visible;

            act(() => {
                toast.loading('Iniciando sesión...', { id: 'flow', duration: Infinity });
            });
            act(() => { jest.advanceTimersByTime(6000); }); // login lento
            expect(visible()).toBe(true);

            act(() => {
                toast.loading('Entrando…', { id: 'flow', duration: Infinity });
            });
            act(() => { jest.advanceTimersByTime(10_000); }); // compila el destino
            expect(visible()).toBe(true);

            act(() => {
                toast.success('Sesión iniciada', { id: 'flow', duration: undefined });
            });
            act(() => { jest.advanceTimersByTime(4100); });
            expect(visible()).toBe(false);
        } finally {
            jest.useRealTimers();
        }
    });
});
