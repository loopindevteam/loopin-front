import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { sendEmailVerification, type User } from 'firebase/auth';
import toast from 'react-hot-toast';
import { logger } from '@/utils/logger';
import { setAuthDataSync } from '@/utils/authCookies';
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
                throw new Error('No hay usuario para completar onboarding');
            }

            await new Promise((resolve) => setTimeout(resolve, 2000));

            const freshToken = await user.getIdToken(true);

            setAuthDataSync({
                token: freshToken,
                userEmail: user.email || '',
            });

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
                toast.error('Error: No se pudo asignar rol de usuario', { duration: 4000 });
                await logout();
            }
        } catch (error) {
            logger.error('Error completando onboarding', error, { category: 'auth' });
            toast.error('Error validando usuario. Volviendo al login...', { duration: 4000 });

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
                await sendEmailVerification(user, {
                    url: `${window.location.origin}/login`,
                    handleCodeInApp: false,
                });
                toast.success('Email de verificación reenviado');
            }
        } catch (error) {
            logger.error('Error reenviando email', error, { category: 'auth' });
            toast.error('Error al reenviar email');
        }
    }, [store]);

    return { completeOnboarding, resendVerificationEmail };
}
