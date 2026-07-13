import { useCallback, type MutableRefObject } from 'react';
import { useRouter } from 'next/navigation';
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
    const router = useRouter();

    return useCallback(async () => {
        try {
            processingUsersRef.current.clear();
            processingUsersRef.current.add(LOGOUT_IN_PROGRESS_KEY);
            clearEncargadoSetupStatusCache();
            await authCookies.clearAuth();
            store.reset();

            await signOut(auth);
            router.push('/login');
        } catch (error) {
            logger.error('Error en logout', error, { category: 'auth' });
            clearEncargadoSetupStatusCache();
            await authCookies.clearAuth();
            store.reset();
            window.location.href = '/login';
        }
    }, [store, processingUsersRef, router]);
}
