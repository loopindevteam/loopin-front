import { getUserProfile } from '@/api/usuariosFetch';
import { parseAuthUserProfile } from '@/types/auth';
import { isJwtExpired } from './jwt';
import { readSessionFromCookies, type ServerSession } from './session-cookie';

export async function getServerSession(): Promise<ServerSession | null> {
    const session = await readSessionFromCookies();
    if (!session?.token) return null;
    if (isJwtExpired(session.token)) return null;

    if (session.role && session.profile) {
        return session;
    }

    if (session.role && !session.profile) {
        const profileResponse = await getUserProfile(session.token);
        if (profileResponse.ok) {
            const profile = parseAuthUserProfile(profileResponse.data);
            if (profile) {
                return { ...session, profile };
            }
        }
    }

    return session;
}
