import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { parseAuthUserProfile } from '@/types/auth';
import {
    clearSessionCookies,
    readSessionFromCookies,
    setSessionCookies,
} from '@/lib/server/auth/session-cookie';
import { getJwtEmail, isJwtExpired } from '@/lib/server/auth/jwt';
import { resolveApiAccess, type ApiAccess } from '@/lib/server/auth/resolveApiRole';
import { getEncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { isApiHttpError, toUserFacingMessage } from '@/types/api-error';
import { sessionSyncRequestSchema } from '@/lib/server/auth/session-contract';
import { rejectCrossSite } from '@/lib/server/auth/same-origin';
import { logger } from '@/utils/logger';

/**
 * Perfil para el login: `unavailable` distingue un back caído (red, timeout,
 * 5xx) de un perfil inexistente o inválido, que el cliente trata distinto.
 * Nunca rechaza; el error vuelve en `error` y lo loguea quien lo use.
 */
async function fetchProfileForSession(token: string): Promise<{
    profile: ReturnType<typeof parseAuthUserProfile>;
    unavailable: boolean;
    error?: unknown;
}> {
    try {
        const data = await serverFetch<unknown>('/usuarios/ver_perfil', {
            method: 'GET',
            token,
            cache: 'no-store',
        });
        return { profile: parseAuthUserProfile(data), unavailable: false };
    } catch (error) {
        const unavailable = !isApiHttpError(error) || error.status >= 500;
        return { profile: undefined, unavailable, error };
    }
}

function logProfileError(error: unknown) {
    logger.error('Failed to load profile during session sync', error, {
        category: 'auth',
    });
}

async function fetchProfileSafe(token: string) {
    const result = await fetchProfileForSession(token);
    if (result.error) logProfileError(result.error);
    return result.profile;
}

export async function GET() {
    const session = await readSessionFromCookies();
    if (!session?.token || isJwtExpired(session.token)) {
        await clearSessionCookies();
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    let profile = session.profile;
    if (session.role && !profile) {
        profile = await fetchProfileSafe(session.token);
    }

    let encargadoSetup = session.encargadoSetup;
    if (session.role === 'encargado') {
        encargadoSetup = await getEncargadoSetupStatus(session.token);
        if (encargadoSetup !== session.encargadoSetup) {
            await setSessionCookies(session.token, {
                role: session.role,
                profile,
                userEmail: session.userEmail,
                isGoogleUser: session.isGoogleUser,
                encargadoSetup,
            });
        }
    }

    return NextResponse.json({
        authenticated: true,
        token: session.token,
        role: session.role,
        userEmail: session.userEmail,
        isGoogleUser: session.isGoogleUser,
        profile,
        encargadoSetup,
    });
}

export async function POST(request: NextRequest) {
    const forbidden = rejectCrossSite(request);
    if (forbidden) return forbidden;

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    const parsedBody = sessionSyncRequestSchema.safeParse(body);
    if (!parsedBody.success) {
        return NextResponse.json(
            { error: 'invalid session payload' },
            { status: 400 }
        );
    }
    const { token, registerTrack } = parsedBody.data;

    if (isJwtExpired(token)) {
        await clearSessionCookies();
        return NextResponse.json({ error: 'token expired' }, { status: 401 });
    }

    // El perfil sale junto con la resolución del rol (ver_perfil acepta
    // cualquier rol activo) y se descarta si no hay rol: ahorra una ida y
    // vuelta al back en cada login.
    const profileRequest = fetchProfileForSession(token);

    let access: ApiAccess;
    try {
        access = await resolveApiAccess(token, { registerTrack });
    } catch (error) {
        if (isApiHttpError(error) && error.status === 401) {
            await clearSessionCookies();
            return NextResponse.json({ error: 'invalid token' }, { status: 401 });
        }
        logger.error('session validation failed', error, { category: 'auth' });
        // El detalle de un 5xx del back (p. ej. "en mantenimiento") llega al usuario.
        const detail =
            isApiHttpError(error) && error.status >= 500
                ? toUserFacingMessage(error.message, '')
                : '';
        return NextResponse.json(
            detail
                ? { error: 'session validation failed', detail }
                : { error: 'session validation failed' },
            { status: 502 }
        );
    }
    const { userExists, role } = access;

    const [profileResult, encargadoSetup] = role
        ? await Promise.all([
              profileRequest,
              role === 'encargado'
                  ? getEncargadoSetupStatus(token, undefined, { roleVerified: true })
                  : Promise.resolve(undefined),
          ])
        : [undefined, undefined];
    if (profileResult?.error) logProfileError(profileResult.error);
    const profile = profileResult?.profile;
    const profileUnavailable = profileResult?.unavailable ?? false;

    const userEmail = getJwtEmail(token);

    await setSessionCookies(token, { role, profile, userEmail, encargadoSetup });

    return NextResponse.json({
        ok: true,
        userExists,
        role,
        profile,
        profileUnavailable,
        userEmail,
        encargadoSetup,
    });
}
