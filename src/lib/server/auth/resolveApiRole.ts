import type { AuthRole } from '@/types/auth';
import { isApiHttpError } from '@/types/api-error';
import { serverFetch } from '@/lib/server/api/serverFetch';

async function validateRoleEndpoint(path: string, token: string): Promise<boolean> {
    try {
        return await serverFetch<boolean>(path, {
            method: 'GET',
            token,
            cache: 'no-store',
        });
    } catch {
        return false;
    }
}

/**
 * Resuelve el rol via API.
 * `/usuarios/validate` puede fallar por red/CF; en ese caso se intentan los
 * endpoints de rol. Solo se propaga 401 (token inválido).
 */
export async function resolveApiRole(token: string): Promise<AuthRole | undefined> {
    let userExists: boolean | undefined;
    try {
        userExists = await serverFetch<boolean>('/usuarios/validate', {
            method: 'GET',
            token,
            cache: 'no-store',
        });
    } catch (error) {
        if (isApiHttpError(error) && error.status === 401) {
            throw error;
        }
        userExists = undefined;
    }

    if (userExists === false) return undefined;

    if (await validateRoleEndpoint('/usuarios/validate_admin', token)) {
        return 'admin';
    }

    if (await validateRoleEndpoint('/usuarios/validate_cliente', token)) {
        return 'cliente';
    }

    if (await validateRoleEndpoint('/usuarios/validate_encargado', token)) {
        return 'encargado';
    }

    if (await validateRoleEndpoint('/usuarios/validate_negocio', token)) {
        return 'operativo';
    }

    if (userExists === undefined) {
        throw new Error('API unreachable while resolving role');
    }

    return undefined;
}
