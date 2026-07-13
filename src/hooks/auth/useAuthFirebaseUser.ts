import { useCallback, useRef, type MutableRefObject } from 'react';
import { auth } from '@/auth/firebase';
import { signOut, type User } from 'firebase/auth';
import { getUserProfile, validateUser } from '@/api/usuariosFetch';
import toast from 'react-hot-toast';
import { logger } from '@/utils/logger';
import { authCookies } from '@/utils/authCookies';import { parseAuthUserProfile } from '@/types/auth';
import { getEncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { isJwtExpired } from '@/lib/server/auth/jwt';
import type { useAuthStore } from '@/stores/useAuthStore';
import type { AuthRoleResult } from './types';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

interface UseAuthFirebaseUserOptions {
    store: AuthStore;
    processingUsersRef: MutableRefObject<Set<string>>;
    validateUserRole: (token: string) => Promise<AuthRoleResult>;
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

            if (!userExistsResponse.ok || userExistsResponse.data !== true) {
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

            const userRole = await validateUserRoleRef.current(token);

            if (!userRole) {
                logger.error('Usuario existe pero sin rol válido', undefined, { category: 'auth' });
                toast.error('Error: Usuario sin permisos válidos', { duration: 3000 });
                await signOut(auth);
                return;
            }

            const profileResponse = await getUserProfile(token);
            const profile = profileResponse.ok
                ? parseAuthUserProfile(profileResponse.data)
                : undefined;

            if (!profile) {
                logger.error('No se pudo cargar el perfil del usuario', undefined, { category: 'auth' });
                toast.error('Error al cargar tu perfil. Intentá nuevamente.', { duration: 3000 });
                await signOut(auth);
                return;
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
            toast.error('Error procesando usuario', { duration: 3000 });

            try {
                await signOut(auth);
            } catch (signOutError) {
                logger.error('Error en signOut tras fallo de procesamiento', signOutError, { category: 'auth' });
            }

            await authCookies.clearAuth();
            store.setState({ type: 'UNAUTHENTICATED' });
        } finally {
            setTimeout(() => {
                processingUsersRef.current.delete(userEmail);
            }, 1000);
        }
    }, [store, processingUsersRef]);
}
