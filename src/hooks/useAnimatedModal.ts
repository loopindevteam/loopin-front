import { useEffect, useReducer } from "react";

type ModalAnimState = {
    isMounted: boolean;
    isEntered: boolean;
    isClosing: boolean;
};

type ModalAnimAction =
    | { type: "mount" }
    | { type: "enter" }
    | { type: "start_close" }
    | { type: "unmount" };

function modalAnimReducer(
    state: ModalAnimState,
    action: ModalAnimAction,
): ModalAnimState {
    switch (action.type) {
        case "mount":
            // En DOM con estilos "cerrados" hasta el siguiente frame (enter).
            return { isMounted: true, isEntered: false, isClosing: false };
        case "enter":
            return state.isMounted && !state.isClosing
                ? { ...state, isEntered: true }
                : state;
        case "start_close":
            return state.isMounted && !state.isClosing
                ? { ...state, isClosing: true }
                : state;
        case "unmount":
            return { isMounted: false, isEntered: false, isClosing: false };
        default:
            return state;
    }
}

/**
 * Monta el modal, pinta un frame en estado cerrado, y recién después aplica
 * las clases abiertas (doble rAF) para que el CSS transition de apertura corra.
 */
export function useAnimatedModal(
    isOpen: boolean,
    onClose: () => void,
    duration = 300,
) {
    const [state, dispatch] = useReducer(modalAnimReducer, {
        isMounted: false,
        isEntered: false,
        isClosing: false,
    });

    useEffect(() => {
        if (!isOpen) return;

        dispatch({ type: "mount" });

        let raf2 = 0;
        const raf1 = window.requestAnimationFrame(() => {
            raf2 = window.requestAnimationFrame(() => {
                dispatch({ type: "enter" });
            });
        });

        return () => {
            window.cancelAnimationFrame(raf1);
            window.cancelAnimationFrame(raf2);
        };
    }, [isOpen]);

    useEffect(() => {
        if (isOpen || !state.isMounted) return;

        if (!state.isClosing) {
            dispatch({ type: "start_close" });
            return;
        }

        const timer = window.setTimeout(
            () => dispatch({ type: "unmount" }),
            duration,
        );
        return () => clearTimeout(timer);
    }, [isOpen, state.isMounted, state.isClosing, duration]);

    const handleClose = () => {
        if (!state.isClosing) {
            onClose();
        }
    };

    // Mientras está montado pero aún no "entered", los consumidores que usan
    // `isMounted && !isClosing` deben ver estado cerrado (animación de entrada).
    const visuallyOpen = state.isMounted && state.isEntered && !state.isClosing;
    const visuallyClosing =
        state.isClosing || (state.isMounted && !state.isEntered);

    return {
        isMounted: state.isMounted,
        isClosing: visuallyClosing,
        handleClose,
        isVisible: visuallyOpen,
    };
}
