import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { auth, googleProvider } from '@/auth/firebase';
import { signInWithEmailAndPassword, signInWithPopup, type User } from 'firebase/auth';
import { countLogin } from '@/api/usuariosFetch';
import { logger } from '@/utils/logger';
import { getRegisterTrack, clearEncargadoRegisterIntent } from '@/lib/auth/registerTrack';
import { resolvePostLoginTarget } from '@/lib/register/resolvePostLoginTarget';
import { AUTH_DESTINATION } from '@/lib/auth/resolveAuthDestination';
import { sanitizeAuthReturnPath } from '@/lib/client/authReturnPath';
import { markPostLoginNavigation } from '@/lib/auth/postLoginNavigation';
import type { useAuthStore } from '@/stores/useAuthStore';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

interface UseAuthLoginOptions {
    store: AuthStore;
    processFirebaseUser: (firebaseUser: User) => Promise<void>;
}

/** Navega al destino post-login. Devuelve `true` si navegó. */
function redirectAfterAuth(
    store: AuthStore,
    router: ReturnType<typeof useRouter>,
    returnPath?: string | null
): boolean {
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

    if (!destination) {
        return false;
    }

    if (
        destination === AUTH_DESTINATION.DASHBOARD ||
        destination === AUTH_DESTINATION.HOME
    ) {
        clearEncargadoRegisterIntent();
    }
    markPostLoginNavigation();
    router.replace(destination);
    return true;
}

/** Último acceso y cantidad de accesos: no bloquea el cartel ni la navegación. */
function countLoginInBackground(store: AuthStore, errorMessage: string) {
    const token = store.getToken();
    if (!store.isAuthenticated() || !token) {
        return;
    }
    void countLogin(token).catch((error: unknown) => {
        logger.error(errorMessage, error, { category: 'auth' });
    });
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

                // Si onAuthStateChanged ya empezó a procesar al usuario, esto
                // espera a que termine: el store queda listo antes de navegar.
                await processFirebaseUser(userCredential.user);

                if (typeof window !== 'undefined') {
                    sessionStorage.setItem('recentLogin', 'true');
                }

                const navigated = redirectAfterAuth(store, router, returnPath);
                countLoginInBackground(store, 'Error contabilizando login');

                return navigated;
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

                await processFirebaseUser(result.user);

                if (typeof window !== 'undefined') {
                    sessionStorage.setItem('recentLogin', 'true');
                }

                const navigated = redirectAfterAuth(store, router, returnPath);
                countLoginInBackground(store, 'Error contabilizando login con Google');

                return navigated;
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
