import type { User } from 'firebase/auth';
import type { AuthRole, AuthUserProfile } from '@/types/auth';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import type { useAuthStore } from '@/stores/useAuthStore';
import type { SessionSyncResult } from '@/lib/auth/syncServerSession';

type AuthStore = ReturnType<typeof useAuthStore.getState>;

export interface ResolvedSessionState {
    role: AuthRole | null;
    encargadoSetup: EncargadoSetupStatus | null;
    profile: AuthUserProfile | null;
}

/** Aplica la respuesta de POST /api/auth/session al store de cliente. */
export function applySyncedSessionToStore(
    store: AuthStore,
    token: string,
    sync: SessionSyncResult,
    firebaseUser?: User | null
): boolean {
    if (!sync.ok || !sync.role || !sync.profile) {
        return false;
    }

    store.setEncargadoSetup(sync.encargadoSetup ?? null);
    store.setState({
        type: 'AUTHENTICATED',
        firebaseUser: firebaseUser ?? store.getUser(),
        token,
        role: sync.role,
        profile: sync.profile,
    });

    return true;
}
