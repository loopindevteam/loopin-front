import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { sendEmailVerification, type User } from 'firebase/auth';
import toast from 'react-hot-toast';
import { logger } from '@/utils/logger';
import { authErrorMessage, resendVerificationFailure } from '@/lib/auth/authErrorMessage';
import {
    clearPostLoginNavigation,
    markPostLoginNavigation,
} from '@/lib/auth/postLoginNavigation';
import {
    ENCARGADO_REGISTER_LOGIN_PATH,
    isEncargadoRegisterIntent,
} from '@/lib/auth/registerIntent';
import type { useAuthStore } from '@/stores/useAuthStore';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

interface UseAuthOnboardingOptions {
    store: AuthStore;
    processFirebaseUser: (firebaseUser: User) => Promise<void>;
    logout: () => Promise<void>;
}

export function useAuthOnboarding({ store, processFirebaseUser, logout }: UseAuthOnboardingOptions) {
    const router = useRouter();

    const completeOnboarding = useCallback(async () => {
        try {
            const user = store.getUser();
            if (!user) {
                throw new Error('Tu sesión se cerró. Iniciá sesión de nuevo.');
            }

            await new Promise((resolve) => setTimeout(resolve, 2000));

            // Refresca el token; processFirebaseUser lo toma del cache de
            // Firebase y hace el único POST /api/auth/session.
            await user.getIdToken(true);

            // Esta función navega al destino. Se marca antes de procesar: el
            // guard de /onboarding reacciona apenas el store queda autenticado
            // y, sin la marca, repetiría la navegación.
            markPostLoginNavigation();
            await processFirebaseUser(user);

            const finalUserRole = store.getRole();
            if (finalUserRole === 'cliente') {
                router.push('/home');
            } else if (finalUserRole === 'encargado' || finalUserRole === 'operativo') {
                router.push('/res/dashboard');
            } else if (finalUserRole === 'admin') {
                router.push('/admin');
            } else {
                logger.error('Usuario completó onboarding pero no tiene rol válido', undefined, { category: 'auth' });
                toast.error('Tu cuenta quedó sin un rol asignado. Escribinos para que lo revisemos.', { duration: 6000 });
                await logout();
            }
        } catch (error) {
            clearPostLoginNavigation();
            logger.error('Error completando onboarding', error, { category: 'auth' });
            toast.error(
                authErrorMessage(error, 'login'),
                { duration: 6000 }
            );

            setTimeout(async () => {
                await logout();
            }, 2000);

            throw error;
        }
    }, [store, processFirebaseUser, logout, router]);

    const resendVerificationEmail = useCallback(async () => {
        try {
            const user = store.getUser();
            if (user) {
                // Desde /login?flow=encargado la marca ya está puesta: el link del
                // mail tiene que conservarla o el login lo trataría como cliente.
                const loginPath = isEncargadoRegisterIntent()
                    ? ENCARGADO_REGISTER_LOGIN_PATH
                    : '/login';
                await sendEmailVerification(user, {
                    url: `${window.location.origin}${loginPath}`,
                    handleCodeInApp: false,
                });
                toast.success('Te reenviamos el email de verificación.');
            }
        } catch (error) {
            logger.error('Error reenviando email', error, { category: 'auth' });
            toast.error(resendVerificationFailure(error).message, { duration: 6000 });
        }
    }, [store]);

    return { completeOnboarding, resendVerificationEmail };
}
