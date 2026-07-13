import type { ProductoApiResponse } from '@/types/product';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

const CATALOG_LIMITE = 20;

export async function getProductosCatalogoGeneral(token: string): Promise<ProductoApiResponse> {
    const params = new URLSearchParams({
        limite: String(CATALOG_LIMITE),
    });

    return serverFetch<ProductoApiResponse>(`/productos?${params.toString()}`, {
        token,
        tags: [CACHE_TAGS.productos],
        revalidate: REVALIDATE_CATALOG,
    });
}

export async function getProductosBySucursal(
    token: string,
    negocioId: number,
    sucursalId: number
): Promise<ProductoApiResponse> {
    const params = new URLSearchParams({
        page: '1',
        limit: '1000',
    });

    return serverFetch<ProductoApiResponse>(
        `/productos/negocio_sucursal/${negocioId}/${sucursalId}?${params.toString()}`,
        {
            token,
            tags: [
                CACHE_TAGS.productos,
                `productos-suc-${negocioId}-${sucursalId}`,
            ],
            revalidate: REVALIDATE_CATALOG,
        }
    );
}
