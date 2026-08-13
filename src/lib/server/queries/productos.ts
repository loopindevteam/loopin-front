import type { Product, ProductoApiResponse } from '@/types/product';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { serverFetch } from '@/lib/server/api/serverFetch';
import { filterApiPageLocal } from '@/lib/pagination/filterApiPageLocal';
import {
    productCategoryField,
    productSearchFields,
} from '@/lib/lists/productListUtils';
import {
    CACHE_TAGS,
    REVALIDATE_CATALOG,
} from '@/lib/server/cache/tags';

/** GET `/productos/negocio_sucursal` — lista completa del negocio (encargado/operativo). */
async function fetchProductosNegocioSucursal(
    token: string
): Promise<ProductoApiResponse> {
    return serverFetch<ProductoApiResponse>('/productos/negocio_sucursal', {
        token,
        tags: [CACHE_TAGS.productos, 'productos-negocio-sucursal'],
        revalidate: REVALIDATE_CATALOG,
    });
}

export interface ProductosEncargadoPageData {
    apiPage: ProductoApiResponse;
    table: ProductoApiResponse;
}

export async function getProductosEncargado(
    token: string,
    listParams: ListSearchParams
): Promise<ProductosEncargadoPageData> {
    const apiPage = await fetchProductosNegocioSucursal(token);

    const { data, paginacion } = filterApiPageLocal({
        items: apiPage.productos ?? [],
        params: listParams,
        apiPag: apiPage.paginacion,
        filterOptions: {
            searchFields: productSearchFields,
            categoryField: productCategoryField,
        },
    });

    return {
        apiPage,
        table: {
            productos: data,
            mensaje: apiPage.mensaje ?? '',
            paginacion: {
                limite: paginacion.limite,
                hay_mas: paginacion.hay_mas,
                siguiente_cursor: paginacion.siguiente_cursor,
                total: paginacion.total,
            },
        },
    };
}

/** Lista completa del negocio para mapas de categoría (canjes/códigos). */
export async function fetchAllProductosEncargado(token: string): Promise<Product[]> {
    const raw = await fetchProductosNegocioSucursal(token);
    return raw.productos ?? [];
}

