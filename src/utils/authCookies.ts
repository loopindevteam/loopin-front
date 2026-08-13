import { logger } from './logger';
import type { AuthCookieData, AuthRole, AuthUserProfile } from '@/types/auth';
import { parseAuthUserProfile } from '@/types/auth';
import {
    AuthBackendUnavailableError,
    AUTH_BACKEND_UNAVAILABLE_MESSAGE,
} from '@/lib/auth/authBackendError';
import {
    clearServerSession,
    fetchServerSession,
    syncServerSession,
} from '@/lib/auth/syncServerSession';

export type { AuthCookieData };

/**
 * Persistencia de sesión vía cookie httpOnly (Route Handler /api/auth/session).
 * Ya no usa sessionStorage.
 */
export const authCookies = {
    async setAuthData(data: AuthCookieData): Promise<void> {
        const sync = await syncServerSession(data);
        if (!sync.ok) {
            throw new AuthBackendUnavailableError(
                AUTH_BACKEND_UNAVAILABLE_MESSAGE,
                502
            );
        }
    },

    async getAuthData(): Promise<Partial<AuthCookieData>> {
        const session = await fetchServerSession();
        if (!session.authenticated || !session.token) {
            return {};
        }
        return {
            token: session.token,
            role: session.role as AuthRole | undefined,
            profile: session.profile as AuthUserProfile | undefined,
            userEmail: session.userEmail,
            isGoogleUser: session.isGoogleUser,
            encargadoSetup: session.encargadoSetup,
        };
    },

    async clearAuth(): Promise<void> {
        await clearServerSession();
    },

    /** Hidrata datos de sesión desde cookie (usado al montar AuthProvider). */
    async loadSessionFromServer(): Promise<Partial<AuthCookieData>> {
        return this.getAuthData();
    },

    parseProfile(value: unknown): AuthUserProfile | undefined {
        return parseAuthUserProfile(value);
    },
};

// Fire-and-forget wrapper para call sites sync existentes
export function setAuthDataSync(data: AuthCookieData): void {
    void authCookies.setAuthData(data).catch((error) => {
        logger.error('setAuthDataSync failed', error, { category: 'auth' });
    });
}
