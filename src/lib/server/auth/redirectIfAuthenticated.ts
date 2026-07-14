import { redirect } from 'next/navigation';
import { getEncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import {
    isFinishedAuthDestination,
    resolveAuthDestinationForSession,
} from '@/lib/auth/resolveAuthDestination';
import { getServerSession } from './getServerSession';

/** Solo saca de login/register si la sesión ya tiene destino de app operativa. */
export async function redirectIfAuthenticated(): Promise<void> {
    const session = await getServerSession();
    if (!session?.token) return;

    const encargadoSetup =
        session.role === 'encargado'
            ? await getEncargadoSetupStatus(session.token)
            : session.encargadoSetup;

    const target = resolveAuthDestinationForSession({
        userRole: session.role,
        encargadoSetup,
    });

    if (isFinishedAuthDestination(target)) {
        redirect(target);
    }
}
