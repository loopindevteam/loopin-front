import { useCallback } from 'react';

import { useRouter } from 'next/navigation';

import type { User } from 'firebase/auth';

import { authCookies } from '@/utils/authCookies';

import { homePathForRole } from '@/lib/server/auth/constants';
import {
    AUTH_DESTINATION,
    resolveAuthDestinationForSession,
} from '@/lib/auth/resolveAuthDestination';
import { clearEncargadoRegisterIntent } from '@/lib/auth/registerTrack';

import { isJwtExpired } from '@/lib/server/auth/jwt';

import {
    clearEncargadoSetupStatusCache,
    getEncargadoSetupStatus,
} from '@/lib/auth/encargadoSetup';

import { applySyncedSessionToStore } from '@/lib/auth/applySyncedSession';

import { runSessionRefreshMutex } from '@/lib/auth/sessionRefreshMutex';

import { syncServerSession } from '@/lib/auth/syncServerSession';

import type { useAuthStore } from '@/stores/useAuthStore';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

interface UseAuthSessionRefreshOptions {
    store: AuthStore;
    processFirebaseUser: (firebaseUser: User) => Promise<void>;
}

async function resolveFirebaseToken(
    user: User,
    currentToken: string | null
): Promise<string> {
    const forceRefresh = !currentToken || isJwtExpired(currentToken);
    return user.getIdToken(forceRefresh);
}

export function useAuthSessionRefresh({
    store,
    processFirebaseUser,
}: UseAuthSessionRefreshOptions) {
    const router = useRouter();

    const refreshAuthSession = useCallback(async () => {
        return runSessionRefreshMutex(async () => {
            const user = store.getUser();
            if (!user) {
                throw new Error('No hay usuario autenticado');
            }

            const currentToken = store.getToken();
            const freshToken = await resolveFirebaseToken(user, currentToken);
            const sync = await syncServerSession({ token: freshToken });

            if (sync.ok) {
                applySyncedSessionToStore(store, freshToken, sync, user);
            } else if (!store.isAuthenticated() || !store.getRole()) {
                await processFirebaseUser(user);
                return;
            }

            if (freshToken !== currentToken && store.isAuthenticated() && store.getRole()) {
                await authCookies.setAuthData({
                    token: freshToken,
                    role: store.getRole() ?? undefined,
                    profile: store.getProfile() ?? undefined,
                    userEmail: user.email || '',
                });

                store.setState({
                    type: 'AUTHENTICATED',
                    firebaseUser: user,
                    token: freshToken,
                    role: store.getRole()!,
                    profile: store.getProfile()!,
                });
            }
        });
    }, [store, processFirebaseUser]);

    const refreshAuthSessionAndRedirectHome = useCallback(async () => {
        return runSessionRefreshMutex(async () => {
            const user = store.getUser();
            let token = store.getToken();

            if (user) {
                token = await resolveFirebaseToken(user, token);
            }

            if (!token) {
                throw new Error('No hay usuario autenticado');
            }

            const sync = await syncServerSession({ token });
            clearEncargadoSetupStatusCache();

            if (sync.ok) {
                applySyncedSessionToStore(store, token, sync, user);
            } else if (user) {
                await processFirebaseUser(user);
            }

            const finalRole = sync.role ?? store.getRole();
            let finalSetup = sync.encargadoSetup ?? store.getEncargadoSetup();

            if (finalRole === 'encargado') {
                finalSetup = await getEncargadoSetupStatus(token);
                store.setEncargadoSetup(finalSetup);
            }

            const target =
                resolveAuthDestinationForSession({
                    userRole: finalRole ?? undefined,
                    encargadoSetup: finalSetup ?? undefined,
                }) ?? homePathForRole(finalRole ?? undefined, finalSetup ?? undefined);

            if (
                target === AUTH_DESTINATION.DASHBOARD ||
                target === AUTH_DESTINATION.HOME
            ) {
                clearEncargadoRegisterIntent();
            }

            router.replace(target);
        });
    }, [processFirebaseUser, router, store]);

    return { refreshAuthSession, refreshAuthSessionAndRedirectHome };
}
