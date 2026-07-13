import type { CodigoCliente } from '@/types/codigos';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

interface CodigosClienteResponse {
    cupones: CodigoCliente[];
}

export async function getCodigosActivosCliente(token: string): Promise<CodigoCliente[]> {
    const response = await serverFetch<CodigosClienteResponse>('/codigos_clientes/1', {
        token,
        tags: [CACHE_TAGS.cuponesCliente],
        revalidate: REVALIDATE_CATALOG,
    });
    return response.cupones ?? [];
}

export async function getCodigosInactivosCliente(token: string): Promise<CodigoCliente[]> {
    const response = await serverFetch<CodigosClienteResponse>('/codigos_clientes/2', {
        token,
        tags: [CACHE_TAGS.cuponesCliente],
        revalidate: REVALIDATE_CATALOG,
    });
    return response.cupones ?? [];
}
