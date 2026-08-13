import { redirect } from 'next/navigation';
import type { AuthRole } from '@/types/auth';
import { hasCapability, type AuthCapability } from '@/lib/auth/capabilities';
import {
    clearEncargadoSetupStatusCache,
    ENCARGADO_REGISTER_STEP2,
    getEncargadoSetupStatus,
} from '@/lib/auth/encargadoSetup';
import { resolveEncargadoDestination } from '@/lib/auth/resolveAuthDestination';
import { resolveApiRole } from './resolveApiRole';
import type { ServerSession } from './session-cookie';
import { getServerSession } from './getServerSession';
import { setSessionCookies } from './session-cookie';

export async function requireAuth(redirectTo = '/login'): Promise<ServerSession> {
    const session = await getServerSession();
    if (!session?.token) {
        redirect(redirectTo);
    }
    return session;
}

export async function requireRole(
    role: AuthRole,
    redirectTo?: string
): Promise<ServerSession> {
    const session = await requireAuth();

    if (session.role === role) {
        return session;
    }

    const resolvedRole = await resolveApiRole(session.token);
    if (resolvedRole === role) {
        const encargadoSetup =
            role === 'encargado'
                ? await getEncargadoSetupStatus(session.token)
                : session.encargadoSetup;

        await setSessionCookies(session.token, {
            role: resolvedRole,
            profile: session.profile,
            userEmail: session.userEmail,
            isGoogleUser: session.isGoogleUser,
            encargadoSetup,
        });

        return { ...session, role: resolvedRole, encargadoSetup };
    }

    redirect(
        redirectTo ??
            (role === 'encargado'
                ? ENCARGADO_REGISTER_STEP2
                : '/res/dashboard')
    );
}

export async function requireAnyRole(
    roles: readonly AuthRole[],
    redirectTo = '/login'
): Promise<ServerSession> {
    const session = await requireAuth();
    if (!session.role || !roles.includes(session.role)) {
        redirect(redirectTo);
    }
    return session;
}

export async function requireCapability(
    capability: AuthCapability,
    redirectTo = '/login'
): Promise<ServerSession> {
    const session = await requireAuth();
    if (!hasCapability(session.role, capability)) {
        redirect(redirectTo);
    }
    return session;
}

/** Bloquea el panel /res/* si el encargado no completó el alta de negocio (step 3). */
export async function requireEncargadoPanelReady(): Promise<ServerSession> {
    const session = await requireAnyRole(['encargado', 'operativo']);

    if (session.role === 'operativo') {
        return session;
    }

    const setup = await getEncargadoSetupStatus(session.token);

    if (setup !== 'complete') {
        clearEncargadoSetupStatusCache();
        const target = resolveEncargadoDestination(setup);
        redirect(target);    }

    return { ...session, encargadoSetup: setup };
}
