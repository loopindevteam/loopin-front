import { cookies } from 'next/headers';
import type { AuthRole, AuthUserProfile } from '@/types/auth';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { parseAuthUserProfile } from '@/types/auth';
import {
    AUTH_META_COOKIE,
    AUTH_TOKEN_COOKIE,
    SESSION_MAX_AGE,
} from './constants';

export interface SessionMeta {
    role?: AuthRole;
    userEmail?: string;
    isGoogleUser?: boolean;
    profile?: AuthUserProfile;
    encargadoSetup?: EncargadoSetupStatus;
}

export interface ServerSession {
    token: string;
    role?: AuthRole;
    userEmail?: string;
    isGoogleUser?: boolean;
    profile?: AuthUserProfile;
    encargadoSetup?: EncargadoSetupStatus;
}

const cookieOptions = {
    httpOnly: true as const,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: SESSION_MAX_AGE,
};

export async function setSessionCookies(
    token: string,
    meta: SessionMeta = {}
): Promise<void> {
    const store = await cookies();
    store.set(AUTH_TOKEN_COOKIE, token, cookieOptions);

    const metaPayload: SessionMeta = {
        role: meta.role,
        userEmail: meta.userEmail,
        isGoogleUser: meta.isGoogleUser,
        profile: meta.profile,
        encargadoSetup: meta.encargadoSetup,
    };

    store.set(AUTH_META_COOKIE, JSON.stringify(metaPayload), cookieOptions);
}

export async function clearSessionCookies(): Promise<void> {
    const store = await cookies();
    store.delete(AUTH_TOKEN_COOKIE);
    store.delete(AUTH_META_COOKIE);
}

export async function readSessionFromCookies(): Promise<ServerSession | null> {
    const store = await cookies();
    const token = store.get(AUTH_TOKEN_COOKIE)?.value;
    if (!token) return null;

    const metaRaw = store.get(AUTH_META_COOKIE)?.value;
    let meta: SessionMeta = {};
    if (metaRaw) {
        try {
            const parsed = JSON.parse(metaRaw) as SessionMeta;
            meta = {
                ...parsed,
                profile: parseAuthUserProfile(parsed.profile),
            };
        } catch {
            meta = {};
        }
    }

    return {
        token,
        role: meta.role,
        userEmail: meta.userEmail,
        isGoogleUser: meta.isGoogleUser,
        profile: meta.profile,
        encargadoSetup: meta.encargadoSetup,
    };
}
