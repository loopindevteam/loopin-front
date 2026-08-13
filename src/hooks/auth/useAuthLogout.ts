import { useCallback, type MutableRefObject } from 'react';
import { auth } from '@/auth/firebase';
import { signOut } from 'firebase/auth';
import { logger } from '@/utils/logger';
import { authCookies } from '@/utils/authCookies';
import { clearEncargadoSetupStatusCache } from '@/lib/auth/encargadoSetup';
import type { useAuthStore } from '@/stores/useAuthStore';
import { LOGOUT_IN_PROGRESS_KEY } from './types';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

interface UseAuthLogoutOptions {
    store: AuthStore;
    processingUsersRef: MutableRefObject<Set<string>>;
}

export function useAuthLogout({ store, processingUsersRef }: UseAuthLogoutOptions) {
    return useCallback(async () => {
        try {
            processingUsersRef.current.clear();
            processingUsersRef.current.add(LOGOUT_IN_PROGRESS_KEY);
            store.setIsLoggingOut(true);
            clearEncargadoSetupStatusCache();
            await authCookies.clearAuth();
            store.reset({ loggingOut: true });

            await signOut(auth);
            // Hard nav: remount limpio de /login (sin residuales del form / soft cache)
            window.location.href = '/login';
        } catch (error) {
            logger.error('Error en logout', error, { category: 'auth' });
            store.setIsLoggingOut(true);
            clearEncargadoSetupStatusCache();
            await authCookies.clearAuth();
            store.reset({ loggingOut: true });
            window.location.href = '/login';
        }
    }, [store, processingUsersRef]);
}
