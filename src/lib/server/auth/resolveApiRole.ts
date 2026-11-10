import type { AuthRole } from '@/types/auth';
import type { RegisterTrack } from '@/lib/auth/registerTrack';
import { isApiHttpError } from '@/types/api-error';
import { serverFetch } from '@/lib/server/api/serverFetch';

async function validateRoleEndpoint(path: string, token: string): Promise<boolean> {
    try {
        return (await serverFetch<boolean>(path, {
            method: 'GET',
            token,
            cache: 'no-store',
        })) === true;
    } catch {
        return false;
    }
}

const ROLE_PROBES: Record<AuthRole, string> = {
    admin: '/usuarios/validate_admin',
    cliente: '/usuarios/validate_cliente',
    encargado: '/usuarios/validate_encargado',
    operativo: '/usuarios/validate_negocio',
};

/**
 * Roles a probar, en orden de prioridad. La marca de registro solo achica la
 * lista: con `cliente` una cuenta de encargado no entra, y viceversa.
 */
function rolesForTrack(registerTrack?: RegisterTrack | null): AuthRole[] {
    if (registerTrack === 'encargado') return ['encargado', 'operativo'];
    if (registerTrack === 'cliente') return ['cliente'];
    return ['admin', 'cliente', 'encargado', 'operativo'];
}

/**
 * `exists` es `true`/`false` si el back respondió y `undefined` si no se pudo
 * saber (red/CF/5xx); en ese caso `error` conserva la causa.
 */
async function validateUserExists(
    token: string
): Promise<{ exists: boolean | undefined; error?: unknown }> {
    try {
        const exists = await serverFetch<unknown>('/usuarios/validate', {
            method: 'GET',
            token,
            cache: 'no-store',
        });
        return { exists: exists === true };
    } catch (error) {
        if (isApiHttpError(error) && error.status === 401) {
            throw error;
        }
        if (isApiHttpError(error) && error.status === 404) {
            return { exists: false };
        }
        return { exists: undefined, error };
    }
}

export interface ApiAccess {
    userExists: boolean;
    role: AuthRole | undefined;
}

/**
 * Resuelve si el usuario existe y su rol via API, con todas las consultas en
 * paralelo. `/usuarios/validate` puede fallar por red/CF; en ese caso decide
 * el rol que haya respondido. Solo se propaga 401 (token inválido).
 */
export async function resolveApiAccess(
    token: string,
    { registerTrack }: { registerTrack?: RegisterTrack | null } = {}
): Promise<ApiAccess> {
    const roles = rolesForTrack(registerTrack);
    const [validation, ...probes] = await Promise.all([
        validateUserExists(token),
        ...roles.map((role) => validateRoleEndpoint(ROLE_PROBES[role], token)),
    ]);

    if (validation.exists === false) {
        return { userExists: false, role: undefined };
    }

    const role = roles.find((_, index) => probes[index]);

    if (validation.exists === undefined && !role) {
        // Un 5xx del back (p. ej. modo mantenimiento) se propaga con su detalle.
        if (isApiHttpError(validation.error) && validation.error.status >= 500) {
            throw validation.error;
        }
        throw new Error('API unreachable while resolving role');
    }

    return { userExists: true, role };
}

export async function resolveApiRole(token: string): Promise<AuthRole | undefined> {
    return (await resolveApiAccess(token)).role;
}
