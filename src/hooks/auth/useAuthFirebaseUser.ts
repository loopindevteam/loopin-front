import { useCallback, useRef, type MutableRefObject } from 'react';
import { auth } from '@/auth/firebase';
import { signOut, type User } from 'firebase/auth';
import { logger } from '@/utils/logger';
import { authCookies } from '@/utils/authCookies';
import { syncServerSession } from '@/lib/auth/syncServerSession';
import { applySyncedSessionToStore } from '@/lib/auth/applySyncedSession';
import { getRegisterTrack } from '@/lib/auth/registerTrack';
import { isJwtExpired } from '@/lib/server/auth/jwt';
import {
    AuthBackendUnavailableError,
    AUTH_BACKEND_UNAVAILABLE_MESSAGE,
} from '@/lib/auth/authBackendError';
import type { useAuthStore } from '@/stores/useAuthStore';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

interface UseAuthFirebaseUserOptions {
    store: AuthStore;
    processingUsersRef: MutableRefObject<Set<string>>;
}

export function useAuthFirebaseUser({
    store,
    processingUsersRef,
}: UseAuthFirebaseUserOptions) {
    // Procesamiento en curso por email: login() y onAuthStateChanged procesan
    // al mismo usuario a la vez; la segunda llamada espera a la primera en vez
    // de volver con el store todavía vacío.
    const inFlightRef = useRef(new Map<string, Promise<void>>());

    const processUser = useCallback(async (firebaseUser: User) => {
        const userEmail = firebaseUser.email || '';

        processingUsersRef.current.add(userEmail);

        try {
            if (!firebaseUser.emailVerified) {
                store.setState({
                    type: 'EMAIL_NOT_VERIFIED',
                    firebaseUser,
                });
                return;
            }

            const existingToken = store.getToken();
            const token = await firebaseUser.getIdToken(
                !existingToken || isJwtExpired(existingToken)
            );

            // El Route Handler valida existencia, rol, perfil y setup contra el
            // back (en paralelo) y deja la cookie; acá solo se aplica el resultado.
            const sync = await syncServerSession(
                { token },
                { registerTrack: getRegisterTrack() }
            );

            if (!sync.ok) {
                if (sync.status === 401) {
                    throw new Error(
                        'No pudimos validar tu cuenta. Iniciá sesión de nuevo.'
                    );
                }
                throw new AuthBackendUnavailableError(
                    sync.detail ?? AUTH_BACKEND_UNAVAILABLE_MESSAGE,
                    sync.status ?? 502
                );
            }

            if (sync.userExists === false) {
                store.setState({
                    type: 'NEEDS_ONBOARDING',
                    firebaseUser,
                    token,
                });
                return;
            }

            if (!sync.role) {
                logger.error('Usuario existe pero sin rol válido', undefined, { category: 'auth' });
                await signOut(auth);
                throw new Error('Tu cuenta no tiene acceso a Loopin. Escribinos si creés que es un error.');
            }

            if (!sync.profile) {
                if (sync.profileUnavailable) {
                    throw new AuthBackendUnavailableError(
                        AUTH_BACKEND_UNAVAILABLE_MESSAGE,
                        502
                    );
                }
                logger.error('No se pudo cargar el perfil del usuario', undefined, { category: 'auth' });
                await signOut(auth);
                throw new Error('No pudimos cargar tu perfil. Intentá de nuevo en unos minutos.');
            }

            applySyncedSessionToStore(store, token, sync, firebaseUser);
        } catch (error) {
            logger.error('Error procesando usuario', error, { category: 'auth' });

            try {
                await signOut(auth);
            } catch (signOutError) {
                logger.error('Error en signOut tras fallo de procesamiento', signOutError, { category: 'auth' });
            }

            try {
                await authCookies.clearAuth();
            } catch (clearError) {
                logger.error('Error limpiando sesión tras fallo', clearError, { category: 'auth' });
            }

            store.setState({ type: 'UNAUTHENTICATED' });
            throw error;
        } finally {
            setTimeout(() => {
                processingUsersRef.current.delete(userEmail);
            }, 1000);
        }
    }, [store, processingUsersRef]);

    return useCallback((firebaseUser: User): Promise<void> => {
        const userEmail = firebaseUser.email || '';

        const inFlight = inFlightRef.current.get(userEmail);
        if (inFlight) {
            return inFlight;
        }

        // Terminó hace menos de 1 s: no se reprocesa.
        if (processingUsersRef.current.has(userEmail)) {
            return Promise.resolve();
        }

        const promise = processUser(firebaseUser).finally(() => {
            inFlightRef.current.delete(userEmail);
        });
        inFlightRef.current.set(userEmail, promise);
        return promise;
    }, [processUser, processingUsersRef]);
}
