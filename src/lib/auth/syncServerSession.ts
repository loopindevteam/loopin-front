import type { AuthCookieData, AuthRole, AuthUserProfile } from '@/types/auth';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { parseAuthUserProfile } from '@/types/auth';
import { logger } from '@/utils/logger';

export interface SessionSyncResult {
    ok: boolean;
    role?: AuthRole;
    profile?: AuthUserProfile;
    userEmail?: string;
    encargadoSetup?: EncargadoSetupStatus;
}

let sessionPostInFlight: Promise<SessionSyncResult> | null = null;
let sessionPostToken: string | null = null;

function parseSessionSyncResponse(
    body: Record<string, unknown>
): Omit<SessionSyncResult, 'ok'> {
    const profile = parseAuthUserProfile(body.profile);
    return {
        role: typeof body.role === 'string' ? (body.role as AuthRole) : undefined,
        profile,
        userEmail: typeof body.userEmail === 'string' ? body.userEmail : undefined,
        encargadoSetup:
            body.encargadoSetup === 'none' ||
            body.encargadoSetup === 'manager_only' ||
            body.encargadoSetup === 'complete'
                ? body.encargadoSetup
                : undefined,
    };
}

/** Sincroniza sesión Firebase → cookie httpOnly vía Route Handler. */
export async function syncServerSession(
    data: AuthCookieData
): Promise<SessionSyncResult> {
    const token = data.token;
    if (!token) return { ok: false };

    if (sessionPostInFlight && sessionPostToken === token) {
        return sessionPostInFlight;
    }

    sessionPostToken = token;
    sessionPostInFlight = (async () => {
        try {
            const response = await fetch('/api/auth/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify({ token }),
            });

            if (!response.ok) {
                return { ok: false };
            }

            const body = (await response.json()) as Record<string, unknown>;
            return { ok: true, ...parseSessionSyncResponse(body) };
        } catch (error) {
            logger.error('syncServerSession failed', error, { category: 'auth' });
            return { ok: false };
        } finally {
            sessionPostInFlight = null;
            sessionPostToken = null;
        }
    })();

    return sessionPostInFlight;
}

export async function clearServerSession(): Promise<void> {
    try {
        await fetch('/api/auth/logout', {
            method: 'POST',
            credentials: 'include',
        });
    } catch (error) {
        logger.error('clearServerSession failed', error, { category: 'auth' });
    }
}

export async function fetchServerSession(): Promise<{
    authenticated: boolean;
    token?: string;
    role?: AuthCookieData['role'];
    userEmail?: string;
    isGoogleUser?: boolean;
    profile?: AuthCookieData['profile'];
    encargadoSetup?: EncargadoSetupStatus;
}> {
    try {
        const response = await fetch('/api/auth/session', {
            credentials: 'include',
            cache: 'no-store',
        });
        if (!response.ok) {
            return { authenticated: false };
        }
        return (await response.json()) as Awaited<ReturnType<typeof fetchServerSession>>;
    } catch (error) {
        logger.error('fetchServerSession failed', error, { category: 'auth' });
        return { authenticated: false };
    }
}
