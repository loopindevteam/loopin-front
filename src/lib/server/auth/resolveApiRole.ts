import type { AuthRole } from '@/types/auth';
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

export async function resolveApiRole(token: string): Promise<AuthRole | undefined> {
    const userExists = await serverFetch<boolean>('/usuarios/validate', {
        method: 'GET',
        token,
        cache: 'no-store',
    });
    if (!userExists) return undefined;

    if (await validateRoleEndpoint('/usuarios/validate_cliente', token)) {
        return 'cliente';
    }

    if (await validateRoleEndpoint('/usuarios/validate_encargado', token)) {
        return 'encargado';
    }

    if (await validateRoleEndpoint('/usuarios/validate_negocio', token)) {
        return 'operativo';
    }

    // FastAPI no expone actualmente validate_admin ni un perfil confiable con tip_id.
    return undefined;
}
