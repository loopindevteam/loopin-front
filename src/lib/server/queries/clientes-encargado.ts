import type { ClienteApiResponse } from '@/types/clienteCompleto';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

/** El endpoint de clientes aún no usa cursor; se trae el listado completo. */
export async function getClientesEncargado(
    token: string,
    activos: boolean = true
): Promise<ClienteApiResponse> {
    const estado = activos ? '1' : '0';
    const path = `/encargado_sucursal/clientes/${estado}`;

    return serverFetch<ClienteApiResponse>(path, {
        token,
        tags: [CACHE_TAGS.clientes, activos ? 'clientes-activos' : 'clientes-inactivos'],
        revalidate: REVALIDATE_CATALOG,
    });
}
