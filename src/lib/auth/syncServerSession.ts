import type { AuthCookieData, AuthRole, AuthUserProfile } from '@/types/auth';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import type { RegisterTrack } from '@/lib/auth/registerTrack';
import { parseAuthUserProfile } from '@/types/auth';
import { logger } from '@/utils/logger';

export interface SessionSyncResult {
    ok: boolean;
    /** HTTP status del POST; ausente si falló la red. */
    status?: number;
    /** `false` solo si el back confirmó que el usuario no existe (onboarding). */
    userExists?: boolean;
    role?: AuthRole;
    profile?: AuthUserProfile;
    userEmail?: string;
    encargadoSetup?: EncargadoSetupStatus;
    /** El back no pudo devolver el perfil (red o 5xx), distinto de un perfil inexistente. */
    profileUnavailable?: boolean;
    /** Mensaje para el usuario cuando el POST falla (p. ej. back en mantenimiento). */
    detail?: string;
}

let sessionPostInFlight: Promise<SessionSyncResult> | null = null;
let sessionPostKey: string | null = null;

function parseSessionSyncResponse(
    body: Record<string, unknown>
): Omit<SessionSyncResult, 'ok' | 'status'> {
    const profile = parseAuthUserProfile(body.profile);
    return {
        userExists: typeof body.userExists === 'boolean' ? body.userExists : undefined,
        role: typeof body.role === 'string' ? (body.role as AuthRole) : undefined,
        profile,
        userEmail: typeof body.userEmail === 'string' ? body.userEmail : undefined,
        encargadoSetup:
            body.encargadoSetup === 'none' ||
            body.encargadoSetup === 'manager_only' ||
            body.encargadoSetup === 'complete'
                ? body.encargadoSetup
                : undefined,
        profileUnavailable: body.profileUnavailable === true,
    };
}

/** `detail` del error para el usuario; un body no JSON (502 de un proxy) no rompe. */
async function readErrorDetail(response: Response): Promise<string | undefined> {
    try {
        const body = (await response.json()) as { detail?: unknown } | null;
        return typeof body?.detail === 'string' ? body.detail : undefined;
    } catch {
        return undefined;
    }
}

/** Sincroniza sesión Firebase → cookie httpOnly vía Route Handler. */
export async function syncServerSession(
    data: AuthCookieData,
    options: { registerTrack?: RegisterTrack | null } = {}
): Promise<SessionSyncResult> {
    const token = data.token;
    if (!token) return { ok: false };
    const registerTrack = options.registerTrack ?? undefined;
    const key = `${token}|${registerTrack ?? ''}`;

    if (sessionPostInFlight && sessionPostKey === key) {
        return sessionPostInFlight;
    }

    sessionPostKey = key;
    sessionPostInFlight = (async () => {
        try {
            const response = await fetch('/api/auth/session', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'include',
                body: JSON.stringify(registerTrack ? { token, registerTrack } : { token }),
            });

            if (!response.ok) {
                return {
                    ok: false,
                    status: response.status,
                    detail: await readErrorDetail(response),
                };
            }

            const body = (await response.json()) as Record<string, unknown>;
            return { ok: true, status: response.status, ...parseSessionSyncResponse(body) };
        } catch (error) {
            logger.error('syncServerSession failed', error, { category: 'auth' });
            return { ok: false };
        } finally {
            sessionPostInFlight = null;
            sessionPostKey = null;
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
