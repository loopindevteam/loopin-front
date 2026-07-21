import { useEffect, useReducer } from 'react';

type ModalAnimState = {
    isMounted: boolean;
    isClosing: boolean;
};

type ModalAnimAction =
    | { type: 'open' }
    | { type: 'start_close' }
    | { type: 'unmount' };

function modalAnimReducer(state: ModalAnimState, action: ModalAnimAction): ModalAnimState {
    switch (action.type) {
        case 'open':
            return { isMounted: true, isClosing: false };
        case 'start_close':
            return state.isMounted && !state.isClosing
                ? { ...state, isClosing: true }
                : state;
        case 'unmount':
            return { isMounted: false, isClosing: false };
        default:
            return state;
    }
}

export function useAnimatedModal(isOpen: boolean, onClose: () => void, duration = 300) {
    const [state, dispatch] = useReducer(modalAnimReducer, {
        isMounted: false,
        isClosing: false,
    });

    useEffect(() => {
        if (isOpen) {
            dispatch({ type: 'open' });
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen || !state.isMounted) return;

        if (!state.isClosing) {
            dispatch({ type: 'start_close' });
            return;
        }

        const timer = window.setTimeout(() => dispatch({ type: 'unmount' }), duration);
        return () => clearTimeout(timer);
    }, [isOpen, state.isMounted, state.isClosing, duration]);

    const handleClose = () => {
        if (!state.isClosing) {
            onClose();
        }
    };

    const isVisible = state.isMounted && !state.isClosing;

    return {
        isMounted: state.isMounted,
        isClosing: state.isClosing,
        handleClose,
        isVisible,
    };
}
