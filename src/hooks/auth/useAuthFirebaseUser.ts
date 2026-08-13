import { useCallback, useRef, type MutableRefObject } from 'react';
import { auth } from '@/auth/firebase';
import { signOut, type User } from 'firebase/auth';
import { getUserProfile, validateUser } from '@/api/usuariosFetch';
import { logger } from '@/utils/logger';
import { authCookies } from '@/utils/authCookies';
import { parseAuthUserProfile } from '@/types/auth';
import { getEncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { isJwtExpired } from '@/lib/server/auth/jwt';
import {
    AuthBackendUnavailableError,
    AUTH_BACKEND_UNAVAILABLE_MESSAGE,
} from '@/lib/auth/authBackendError';
import type { useAuthStore } from '@/stores/useAuthStore';
import type { AuthRoleResult } from './types';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

interface UseAuthFirebaseUserOptions {
    store: AuthStore;
    processingUsersRef: MutableRefObject<Set<string>>;
    validateUserRole: (token: string) => Promise<AuthRoleResult>;
}

function isExplicitUserMissing(response: {
    ok: boolean;
    status: number;
    data: unknown;
}): boolean {
    if (response.data === false) return true;
    if (response.status === 404) return true;
    return response.ok && response.data !== true;
}

export function useAuthFirebaseUser({
    store,
    processingUsersRef,
    validateUserRole,
}: UseAuthFirebaseUserOptions) {
    const validateUserRoleRef = useRef(validateUserRole);
    validateUserRoleRef.current = validateUserRole;

    return useCallback(async (firebaseUser: User) => {
        const userEmail = firebaseUser.email || '';

        if (processingUsersRef.current.has(userEmail)) {
            return;
        }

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
            const userExistsResponse = await validateUser(token);

            if (isExplicitUserMissing(userExistsResponse)) {
                await authCookies.setAuthData({
                    token,
                    userEmail: firebaseUser.email || '',
                });

                store.setState({
                    type: 'NEEDS_ONBOARDING',
                    firebaseUser,
                    token,
                });
                return;
            }

            if (!userExistsResponse.ok || userExistsResponse.data !== true) {
                throw new Error(
                    'No pudimos validar tu cuenta. Intentá nuevamente.'
                );
            }

            const userRole = await validateUserRoleRef.current(token);

            if (!userRole) {
                logger.error('Usuario existe pero sin rol válido', undefined, { category: 'auth' });
                await signOut(auth);
                throw new Error('Usuario sin permisos válidos');
            }

            const profileResponse = await getUserProfile(token);
            if (profileResponse.status >= 500) {
                throw new AuthBackendUnavailableError(
                    AUTH_BACKEND_UNAVAILABLE_MESSAGE,
                    profileResponse.status
                );
            }

            const profile = profileResponse.ok
                ? parseAuthUserProfile(profileResponse.data)
                : undefined;

            if (!profile) {
                logger.error('No se pudo cargar el perfil del usuario', undefined, { category: 'auth' });
                await signOut(auth);
                throw new Error('Error al cargar tu perfil. Intentá nuevamente.');
            }

            const encargadoSetup =
                userRole === 'encargado'
                    ? await getEncargadoSetupStatus(token)
                    : null;
            store.setEncargadoSetup(encargadoSetup);

            await authCookies.setAuthData({
                token,
                role: userRole,
                profile,
                userEmail: firebaseUser.email || '',
                encargadoSetup: encargadoSetup ?? undefined,
            });

            store.setState({
                type: 'AUTHENTICATED',
                firebaseUser,
                token,
                role: userRole,
                profile,
            });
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
}
