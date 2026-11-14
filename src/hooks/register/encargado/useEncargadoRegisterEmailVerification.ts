"use client";

import { useState } from 'react';
import { User } from 'firebase/auth';
import toast from 'react-hot-toast';
import { sendEmailVerification } from 'firebase/auth';
import { logger } from '@/utils/logger';
import { asFirebaseAuthError } from '@/types/api-error';
import { useEncargadoRegisterNavigation } from './useEncargadoRegisterNavigation';
import {
    ENCARGADO_REGISTER_LOGIN_PATH,
    setEncargadoRegisterIntent,
} from '@/lib/auth/registerIntent';

export function useEncargadoRegisterEmailVerification(
    user: User | null,
    _email: string
) {
    const { goToLogin } = useEncargadoRegisterNavigation();
    const [isCheckingVerification, setIsCheckingVerification] = useState(false);

    const completeVerifiedSignup = () => {
        setEncargadoRegisterIntent();
        toast.success('¡Email verificado! Iniciá sesión para continuar.');
        setTimeout(() => {
            goToLogin({ registerFlow: true });
        }, 1000);
        return true;
    };

    const checkEmailVerification = async () => {
        if (!user) {
            toast.error('No hay usuario para verificar');
            return false;
        }

        if (user.emailVerified) {
            return completeVerifiedSignup();
        }

        setIsCheckingVerification(true);

        try {
            await user.reload();
        } catch (error) {
            logger.error('Error verificando email', error, { category: 'auth' });
            toast.error('Error al verificar el email. Intentá nuevamente.');
            return false;
        } finally {
            setIsCheckingVerification(false);
        }

        if (user.emailVerified) {
            return completeVerifiedSignup();
        }

        toast('Todavía no detectamos la verificación. Revisá tu email.', {
            icon: '📧',
            duration: 4000,
        });
        return false;
    };

    const resendVerificationEmail = async (
        markEmailSent: () => void,
        forceCooldown: (duration?: number) => void
    ): Promise<{ success: boolean; shouldForceCooldown?: boolean }> => {
        if (!user) {
            toast.error('No hay usuario para reenviar email');
            return { success: false };
        }

        const toastId = toast.loading('Reenviando email...');

        try {
            await sendEmailVerification(user, {
                url: `${window.location.origin}${ENCARGADO_REGISTER_LOGIN_PATH}`,
                handleCodeInApp: false,
            });

            markEmailSent();
            toast.success('Email de verificación reenviado.', { id: toastId, duration: 5000 });
            return { success: true };
        } catch (error: unknown) {
            const authError = asFirebaseAuthError(error);
            logger.error('Error reenviando email', error, { category: 'auth' });

            let errorMessage = 'Error al reenviar el email';
            let shouldForceCooldown = false;

            if (authError.code === 'auth/too-many-requests') {
                errorMessage = 'Demasiados intentos. Esperá unos minutos.';
                shouldForceCooldown = true;
            }

            toast.error(errorMessage, { id: toastId, duration: 6000 });

            if (shouldForceCooldown) {
                forceCooldown(5 * 60 * 1000);
            }

            return { success: false, shouldForceCooldown };
        }
    };

    return {
        checkEmailVerification,
        resendVerificationEmail,
        isCheckingVerification,
    };
}
