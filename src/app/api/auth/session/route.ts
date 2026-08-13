import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { AuthCookieData } from '@/types/auth';
import { parseAuthUserProfile } from '@/types/auth';
import {
    clearSessionCookies,
    readSessionFromCookies,
    setSessionCookies,
} from '@/lib/server/auth/session-cookie';
import { getJwtEmail, isJwtExpired } from '@/lib/server/auth/jwt';
import { resolveApiRole } from '@/lib/server/auth/resolveApiRole';
import { getEncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { isApiHttpError } from '@/types/api-error';
import { sessionSyncRequestSchema } from '@/lib/server/auth/session-contract';
import { logger } from '@/utils/logger';

async function fetchProfileSafe(token: string) {
    try {
        const data = await serverFetch<unknown>('/usuarios/ver_perfil', {
            method: 'GET',
            token,
            cache: 'no-store',
        });
        return parseAuthUserProfile(data);
    } catch (error) {
        logger.error('Failed to load profile during session sync', error, {
            category: 'auth',
        });
        return undefined;
    }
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
    let body: Pick<AuthCookieData, 'token'>;
    try {
        body = (await request.json()) as Pick<AuthCookieData, 'token'>;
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
    const { token } = parsedBody.data;

    if (isJwtExpired(token)) {
        await clearSessionCookies();
        return NextResponse.json({ error: 'token expired' }, { status: 401 });
    }

    let role;
    try {
        role = await resolveApiRole(token);
    } catch (error) {
        if (isApiHttpError(error) && error.status === 401) {
            await clearSessionCookies();
            return NextResponse.json({ error: 'invalid token' }, { status: 401 });
        }
        logger.error('session validation failed', error, { category: 'auth' });
        return NextResponse.json({ error: 'session validation failed' }, { status: 502 });
    }
    let profile: ReturnType<typeof parseAuthUserProfile>;

    if (role) {
        profile = await fetchProfileSafe(token);
    }

    const userEmail = getJwtEmail(token);
    const encargadoSetup =
        role === 'encargado' ? await getEncargadoSetupStatus(token) : undefined;

    await setSessionCookies(token, { role, profile, userEmail, encargadoSetup });

    return NextResponse.json({ ok: true, role, profile, userEmail, encargadoSetup });
}
