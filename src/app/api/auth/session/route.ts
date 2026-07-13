import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { AuthCookieData } from '@/types/auth';
import { parseAuthUserProfile } from '@/types/auth';
import { getUserProfile } from '@/api/usuariosFetch';
import {
    clearSessionCookies,
    readSessionFromCookies,
    setSessionCookies,
} from '@/lib/server/auth/session-cookie';
import { getJwtEmail, isJwtExpired } from '@/lib/server/auth/jwt';
import { resolveApiRole } from '@/lib/server/auth/resolveApiRole';
import { getEncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { isApiHttpError } from '@/types/api-error';
import { sessionSyncRequestSchema } from '@/lib/server/auth/session-contract';

export async function GET() {
    const session = await readSessionFromCookies();
    if (!session?.token || isJwtExpired(session.token)) {
        await clearSessionCookies();
        return NextResponse.json({ authenticated: false }, { status: 401 });
    }

    let profile = session.profile;
    if (session.role && !profile) {
        const profileResponse = await getUserProfile(session.token);
        if (profileResponse.ok) {
            profile = parseAuthUserProfile(profileResponse.data);
        }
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
        return NextResponse.json({ error: 'session validation failed' }, { status: 502 });
    }
    let profile: ReturnType<typeof parseAuthUserProfile>;

    if (role) {
        const profileResponse = await getUserProfile(token);
        if (profileResponse.ok) {
            profile = parseAuthUserProfile(profileResponse.data);
        }
    }

    const userEmail = getJwtEmail(token);
    const encargadoSetup =
        role === 'encargado' ? await getEncargadoSetupStatus(token) : undefined;

    await setSessionCookies(token, { role, profile, userEmail, encargadoSetup });

    return NextResponse.json({ ok: true, role, profile, userEmail, encargadoSetup });
}
