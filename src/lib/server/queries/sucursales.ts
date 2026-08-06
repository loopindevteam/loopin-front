import type { Sucursal } from '@/types/sucursal';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

// Nombre distinto de `SucursalApiResponse` (src/api/endpoints/sucursal.ts) a propósito: esa
// es una única forma reusada para 3 endpoints (lista y detalle mezclados); esta acá modela
// solo la respuesta real de los 2 endpoints de lista que usa este archivo.
interface SucursalListApiResponse {
    sucursales: Sucursal[];
    mensaje?: string;
}

export async function getSucursalesPublicas(token: string): Promise<Sucursal[]> {
    const response = await serverFetch<SucursalListApiResponse>('/sucursales', {
        token,
        tags: [CACHE_TAGS.sucursales],
        revalidate: REVALIDATE_CATALOG,
    });
    return response.sucursales ?? [];
}

export async function getSucursalesCliente(token: string): Promise<Sucursal[]> {
    const response = await serverFetch<SucursalListApiResponse>('/cliente/sucursales', {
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
