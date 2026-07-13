import { redirect } from 'next/navigation';
import { getEncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { resolveAuthDestinationForSession } from '@/lib/auth/resolveAuthDestination';
import { getServerSession } from './getServerSession';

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

    if (target) {
        redirect(target);
    }
}
