import type { Sucursal } from '@/types/sucursal';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

interface SucursalApiResponse {
    sucursales: Sucursal[];
    mensaje?: string;
}

export async function getSucursalesPublicas(token: string): Promise<Sucursal[]> {
    const response = await serverFetch<SucursalApiResponse>('/sucursales', {
        token,
        tags: [CACHE_TAGS.sucursales],
        revalidate: REVALIDATE_CATALOG,
    });
    return response.sucursales ?? [];
}

export async function getSucursalesCliente(token: string): Promise<Sucursal[]> {
    const response = await serverFetch<SucursalApiResponse>('/cliente/sucursales', {
        token,
        tags: [CACHE_TAGS.sucursalesCliente],
        revalidate: REVALIDATE_CATALOG,
    });
    return response.sucursales ?? [];
}

export function findSucursalByName(
    sucursales: Sucursal[],
    rawName: string
): Sucursal | undefined {
    const normalizedSearchName = decodeURIComponent(rawName)
        .toLowerCase()
        .replace(/-/g, ' ')
        .trim();

    return sucursales.find((sucursal) => {
        const normalizedSucName = sucursal.suc_nom.toLowerCase().trim();
        return normalizedSucName === normalizedSearchName;
    });
}
