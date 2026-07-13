import type { AuthRole } from '@/types/auth';
import type { RegisterTrack } from '@/lib/auth/registerTrack';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import {
    AUTH_DESTINATION,
    resolveAuthDestinationForSession,
} from '@/lib/auth/resolveAuthDestination';

export interface PostLoginTargetInput {
    registerTrack: RegisterTrack | null;
    emailNotVerified: boolean;
    needsOnboarding: boolean;
    isFullyAuthenticated: boolean;
    userRole: AuthRole | null;
    encargadoSetup?: EncargadoSetupStatus | null;
}

/** Único redirect después de login exitoso. */
export function resolvePostLoginTarget(input: PostLoginTargetInput): string | null {
    const {
        registerTrack,
        emailNotVerified,
        needsOnboarding,
        userRole,
        encargadoSetup,
    } = input;

    if (emailNotVerified) return null;

    if (needsOnboarding) {
        if (registerTrack === 'encargado') {
            return AUTH_DESTINATION.ENCARGADO_STEP2;
        }
        return AUTH_DESTINATION.ONBOARDING;
    }

    return resolveAuthDestinationForSession({
        userRole,
        encargadoSetup,
    });
}
