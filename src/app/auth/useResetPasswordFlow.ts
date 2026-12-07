'use client';

import { useEffect, useReducer } from 'react';
import { useRouter } from 'next/navigation';
import { confirmPasswordReset, verifyPasswordResetCode } from 'firebase/auth';
import toast from 'react-hot-toast';
import { auth } from '@/auth/firebase';
import { logger } from '@/utils/logger';
import { isUnusableActionLinkError } from '@loopin/auth-core';
import { authErrorMessage } from '@/lib/auth/authErrorMessage';
import type { AuthFlowStatus } from './authFlowTypes';

type ResetPasswordState = {
    status: AuthFlowStatus;
    error: string;
    newPassword: string;
    showPassword: boolean;
    showPasswordForm: boolean;
    isLoading: boolean;
    /** El enlace venció o ya se usó: hay que pedir uno nuevo. */
    linkExpired: boolean;
};

type ResetPasswordAction =
    | { type: 'start_processing' }
    | { type: 'show_password_form' }
    | { type: 'done' }
    | { type: 'error'; message: string; linkExpired: boolean }
    | { type: 'set_password'; value: string }
    | { type: 'toggle_password' }
    | { type: 'set_loading'; value: boolean };

function resetPasswordReducer(state: ResetPasswordState, action: ResetPasswordAction): ResetPasswordState {
    switch (action.type) {
        case 'start_processing':
            return { ...state, status: 'processing', error: '' };
        case 'show_password_form':
            return { ...state, showPasswordForm: true, status: 'idle' };
        case 'done':
            return { ...state, status: 'done', isLoading: false };
        case 'error':
            return {
                ...state,
                status: 'error',
                error: action.message,
                isLoading: false,
                linkExpired: action.linkExpired,
            };
        case 'set_password':
            return { ...state, newPassword: action.value };
        case 'toggle_password':
            return { ...state, showPassword: !state.showPassword };
        case 'set_loading':
            return { ...state, isLoading: action.value };
        default:
            return state;
    }
}

const INITIAL_STATE: ResetPasswordState = {
    status: 'idle',
    error: '',
    newPassword: '',
    showPassword: false,
    showPasswordForm: false,
    isLoading: false,
    linkExpired: false,
};

export function useResetPasswordFlow(oobCode: string | null) {
    const router = useRouter();
    const [state, dispatch] = useReducer(resetPasswordReducer, INITIAL_STATE);

    useEffect(() => {
        if (!oobCode) return;

        dispatch({ type: 'start_processing' });

        verifyPasswordResetCode(auth, oobCode)
            .then(() => {
                dispatch({ type: 'show_password_form' });
            })
            .catch((err) => {
                logger.error('Error verificando el enlace de cambio de contraseña', err, { category: 'auth' });
                // La pantalla muestra el motivo: sin toast.
                dispatch({
                    type: 'error',
                    message: authErrorMessage(err, 'passwordResetConfirm'),
                    linkExpired: isUnusableActionLinkError(err),
                });
            });
    }, [oobCode]);

    const setPassword = (value: string) => dispatch({ type: 'set_password', value });
    const togglePassword = () => dispatch({ type: 'toggle_password' });

    const submit = async () => {
        if (!state.newPassword) {
            toast.error('Ingresá una contraseña nueva.');
            return;
        }

        if (state.newPassword.length < 6) {
            toast.error('La contraseña tiene que tener al menos 6 caracteres.');
            return;
        }

        dispatch({ type: 'set_loading', value: true });
        const toastId = toast.loading('Restableciendo contraseña...');

        try {
            await confirmPasswordReset(auth, oobCode!, state.newPassword);
            dispatch({ type: 'done' });
            toast.success('Contraseña restablecida correctamente', { id: toastId });

            setTimeout(() => {
                router.push('/login');
            }, 3000);
        } catch (err: unknown) {
            logger.error('Error cambiando la contraseña', err, { category: 'auth' });
            const errorMessage = authErrorMessage(err, 'passwordResetConfirm');
            dispatch({ type: 'error', message: errorMessage, linkExpired: isUnusableActionLinkError(err) });
            toast.error(errorMessage, { id: toastId, duration: 6000 });
        }
    };

    return { ...state, setPassword, togglePassword, submit };
}
