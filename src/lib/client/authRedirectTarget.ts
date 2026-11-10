import type { AuthRole } from '@/types/auth';
import { getRegisterTrack } from '@/lib/auth/registerTrack';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import {
    AUTH_DESTINATION,
    isFinishedAuthDestination,
    resolveAuthDestinationForSession,
} from '@/lib/auth/resolveAuthDestination';
import { sanitizeAuthReturnPath } from '@/lib/client/authReturnPath';

export interface LoginRedirectInput {
    hasLoadedFromStorage: boolean;
    authLoading: boolean;
    emailNotVerified: boolean;
    isAuthenticated: boolean;
    userRole: AuthRole | null;
    encargadoSetup?: EncargadoSetupStatus | null;
    token?: string | null;
    returnPath?: string | null;
}

/** Solo saca del login a usuarios ya registrados en backend. Sin auto-redirect por needsOnboarding. */
export function getLoginRedirectTarget(input: LoginRedirectInput): string | null {
    const {
        hasLoadedFromStorage,
        authLoading,
        emailNotVerified,
        isAuthenticated,
        userRole,
        encargadoSetup,
        token,
        returnPath,
    } = input;

    if (!hasLoadedFromStorage || authLoading || emailNotVerified) {
        return null;
    }

    if (!isAuthenticated || !userRole || !token) {
        return null;
    }

    const destination = resolveAuthDestinationForSession({
        emailNotVerified,
        userRole,
        encargadoSetup,
    });

    if (!isFinishedAuthDestination(destination)) {
        return null;
    }

    const safeReturn = sanitizeAuthReturnPath(returnPath);
    if (safeReturn && safeReturn === destination) {
        return safeReturn;
    }

    return destination;
}

export interface OnboardingAccessInput {
    hasLoadedFromStorage: boolean;
    authLoading: boolean;
    needsOnboarding: boolean;
    user: { emailVerified?: boolean } | null;
    token: string | null;
    hasResolvedFirebaseAuth: boolean;
}

export function getOnboardingRedirectTarget(input: OnboardingAccessInput): string | null {
    const {
        hasLoadedFromStorage,
        authLoading,
        needsOnboarding,
        user,
        token,
        hasResolvedFirebaseAuth,
    } = input;

    if (!hasLoadedFromStorage || authLoading) {
        return null;
    }

    const registerTrack = typeof window !== 'undefined' ? getRegisterTrack() : null;

    if (needsOnboarding && registerTrack === 'encargado') {
        return AUTH_DESTINATION.ENCARGADO_STEP2;
    }

    // Un cliente con onboarding pendiente ya está en /onboarding (esta función
    // solo la usa esa página): redirigirlo ahí mismo la pedía en loop.

    if (!needsOnboarding) {
        return AUTH_DESTINATION.HOME;
    }

    if (!hasResolvedFirebaseAuth) {
        return null;
    }

    if (!token || !user?.emailVerified) {
        return '/login';
    }

    return null;
}
