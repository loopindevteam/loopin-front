export const AUTH_TOKEN_COOKIE = 'loopin_token';
export const AUTH_META_COOKIE = 'loopin_meta';

/** Segundos — Firebase ID token ~1h; cookie se renueva en cada sync */
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7;

export const PUBLIC_PATH_PREFIXES = [
    '/',
    '/login',
    '/register',
    '/forgot-password',
    '/auth',
    '/pagos',
] as const;

export const CLIENTE_PATH_PREFIXES = [
    '/home',
    '/explorar',
    '/comercios',
    '/cupones',
    '/promociones',
    '/perfil',
    '/onboarding',
] as const;

export const ENCARGADO_PATH_PREFIX = '/res';

import type { AuthRole } from '@/types/auth';
import type { EncargadoSetupStatus } from '@/lib/auth/encargadoSetup';
import { resolveAuthDestinationForSession } from '@/lib/auth/resolveAuthDestination';

export function homePathForRole(
    role?: AuthRole,
    encargadoSetup?: EncargadoSetupStatus
): string {
    return (
        resolveAuthDestinationForSession({
            userRole: role,
            encargadoSetup,
        }) ?? '/home'
    );
}
