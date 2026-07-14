import type { AuthRole } from '@/types/auth';
import type { RegisterTrack } from '@/lib/auth/registerTrack';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import {
    ENCARGADO_REGISTER_STEP2,
    ENCARGADO_REGISTER_STEP3,
} from '@/lib/auth/encargadoSetup';

export const AUTH_DESTINATION = {
    HOME: '/home',
    DASHBOARD: '/res/dashboard',
    ADMIN: '/admin',
    ONBOARDING: '/onboarding',
    ENCARGADO_STEP2: ENCARGADO_REGISTER_STEP2,
    ENCARGADO_STEP3: ENCARGADO_REGISTER_STEP3,
} as const;

export interface ResolveAuthDestinationInput {
    emailNotVerified?: boolean;
    needsOnboarding?: boolean;
    userRole?: AuthRole | null;
    encargadoSetup?: EncargadoSetupStatus | null;
    /** Solo para pantallas del wizard de alta; el login genérico no lo usa */
    registerTrack?: RegisterTrack | null;
}

export function resolveEncargadoDestination(
    setup: EncargadoSetupStatus | null | undefined
): string {
    if (setup === 'complete') return AUTH_DESTINATION.DASHBOARD;
    if (setup === 'manager_only') return AUTH_DESTINATION.ENCARGADO_STEP3;
    return AUTH_DESTINATION.ENCARGADO_STEP2;
}

/**
 * Decide a qué ruta enviar al usuario según rol y progreso de onboarding.
 * - Login / sesión existente: usar resolveAuthDestinationForSession (ignora registerTrack).
 * - Wizard de registro: pasar registerTrack cuando corresponda.
 */
export function resolveAuthDestination(
    input: ResolveAuthDestinationInput
): string | null {
    if (input.emailNotVerified) return null;

    const { needsOnboarding, userRole, encargadoSetup, registerTrack } = input;

    if (userRole === 'operativo') return AUTH_DESTINATION.DASHBOARD;
    if (userRole === 'admin') return AUTH_DESTINATION.ADMIN;

    if (userRole === 'encargado') {
        return resolveEncargadoDestination(encargadoSetup);
    }

    if (needsOnboarding) {
        if (registerTrack === 'encargado') {
            return AUTH_DESTINATION.ENCARGADO_STEP2;
        }
        return AUTH_DESTINATION.ONBOARDING;
    }

    if (userRole === 'cliente') {
        return AUTH_DESTINATION.HOME;
    }

    if (registerTrack === 'encargado') {
        return AUTH_DESTINATION.ENCARGADO_STEP2;
    }

    return null;
}

/** Login y “ya autenticado”: destino final (home/dashboard) o paso pendiente; sin cookie de registro. */
export function resolveAuthDestinationForSession(
    input: Omit<ResolveAuthDestinationInput, 'registerTrack'>
): string | null {
    return resolveAuthDestination({ ...input, registerTrack: null });
}

/**
 * Destinos de app ya operativa. En /login solo auto-redirigimos a estos;
 * wizard (step2/step3/onboarding) se reanuda tras login explícito o al entrar a /res.
 */
export function isFinishedAuthDestination(
    path: string | null | undefined
): path is string {
    return (
        path === AUTH_DESTINATION.HOME ||
        path === AUTH_DESTINATION.DASHBOARD ||
        path === AUTH_DESTINATION.ADMIN
    );
}
