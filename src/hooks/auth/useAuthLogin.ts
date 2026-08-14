import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { auth, googleProvider } from '@/auth/firebase';
import { signInWithEmailAndPassword, signInWithPopup, type User } from 'firebase/auth';
import { countLogin, validateUser } from '@/api/usuariosFetch';
import { logger } from '@/utils/logger';
import { getRegisterTrack, clearEncargadoRegisterIntent } from '@/lib/auth/registerTrack';
import { resolvePostLoginTarget } from '@/lib/register/resolvePostLoginTarget';
import { AUTH_DESTINATION } from '@/lib/auth/resolveAuthDestination';
import { sanitizeAuthReturnPath } from '@/lib/client/authReturnPath';
import type { useAuthStore } from '@/stores/useAuthStore';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

interface UseAuthLoginOptions {
    store: AuthStore;
    processFirebaseUser: (firebaseUser: User) => Promise<void>;
}

async function redirectAfterAuth(
    store: AuthStore,
    router: ReturnType<typeof useRouter>,
    returnPath?: string | null
) {
    const registerTrack = typeof window !== 'undefined' ? getRegisterTrack() : null;
    const userRole = store.getRole();
    const encargadoSetup = store.getEncargadoSetup();

    const target = resolvePostLoginTarget({
        registerTrack,
        emailNotVerified: store.emailNotVerified(),
        needsOnboarding: store.needsOnboarding(),
        isFullyAuthenticated: store.isAuthenticated(),
        userRole,
        encargadoSetup,
    });

    const safeReturn = sanitizeAuthReturnPath(returnPath);
    const destination =
        safeReturn && target && safeReturn === target ? safeReturn : target;

    if (destination) {
        if (
            destination === AUTH_DESTINATION.DASHBOARD ||
            destination === AUTH_DESTINATION.HOME
        ) {
            clearEncargadoRegisterIntent();
        }
        router.replace(destination);
    }
}

export function useAuthLogin({ store, processFirebaseUser }: UseAuthLoginOptions) {
    const router = useRouter();

    const login = useCallback(
        async (
            email: string,
            password: string,
            returnPath?: string | null
        ): Promise<boolean> => {
            try {
                store.setIsLogginIn(true);

                const userCredential = await signInWithEmailAndPassword(
                    auth,
                    email,
                    password
                );
                const token = await userCredential.user.getIdToken(true);

                await processFirebaseUser(userCredential.user);

                if (typeof window !== 'undefined') {
                    sessionStorage.setItem('recentLogin', 'true');
                }

                await redirectAfterAuth(store, router, returnPath);

                try {
                    const userExistsResponse = await validateUser(token);
                    if (userExistsResponse.data === true) {
                        await countLogin(token);
                    }
                } catch (error) {
                    logger.error('Error contabilizando login', error, {
                        category: 'auth',
                    });
                }

                return true;
            } catch (error: unknown) {
                throw error;
            } finally {
                store.setIsLogginIn(false);
            }
        },
        [store, processFirebaseUser, router]
    );

    const loginWithGoogle = useCallback(
        async (returnPath?: string | null): Promise<boolean> => {
            try {
                googleProvider.addScope('email');
                googleProvider.addScope('profile');
                // Open the popup in the same user-gesture turn. Setting
                // loading first re-renders/disables the button and Chrome
                // treats window.open as not user-initiated (first click no-op).
                const popupPromise = signInWithPopup(auth, googleProvider);
                store.setIsLoggingInWithGoogle(true);
                const result = await popupPromise;
                await result.user.getIdToken(true);

                await processFirebaseUser(result.user);

                if (typeof window !== 'undefined') {
                    sessionStorage.setItem('recentLogin', 'true');
                }

                await redirectAfterAuth(store, router, returnPath);

                try {
                    const token = store.getToken();
                    if (token) await countLogin(token);
                } catch (error) {
                    logger.error('Error contabilizando login con Google', error, {
                        category: 'auth',
                    });
                }

                return true;
            } catch (error: unknown) {
                logger.error('Error en login con Google', error, { category: 'auth' });
                throw error;
            } finally {
                store.setIsLoggingInWithGoogle(false);
            }
        },
        [store, processFirebaseUser, router]
    );

    return { login, loginWithGoogle };
}
