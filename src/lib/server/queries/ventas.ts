import type { Compra, ComprasHistorialResponse } from '@/types/venta';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { serverFetch } from '@/lib/server/api/serverFetch';
import {
    createCursorPaginationSearchParams,
    type CursorPaginationMeta,
} from '@/api/cursorPagination';
import { filterApiPageLocal } from '@/lib/pagination/filterApiPageLocal';
import { compraSearchFields } from '@/lib/ventas/ventasListUtils';
import {
    CACHE_TAGS,
    REVALIDATE_DASHBOARD,
} from '@/lib/server/cache/tags';

export interface ComprasHistorialApiResponse {
    compras: Compra[];
    mensaje: string;
    paginacion?: CursorPaginationMeta & { total?: number };
}

async function fetchVentasPage(
    token: string,
    cursor: number | null | undefined,
    limite: number
): Promise<ComprasHistorialApiResponse> {
    const params = createCursorPaginationSearchParams({
        cursor: cursor ?? undefined,
        limite,
    });
    return serverFetch<ComprasHistorialApiResponse>(
        `/compras/historial?${params.toString()}`,
        {
            token,
            tags: [CACHE_TAGS.ventas, `ventas-cursor-${cursor ?? 'start'}-${limite}`],
            revalidate: REVALIDATE_DASHBOARD,
        }
    );
}

export interface VentasEncargadoPageData {
    apiPage: ComprasHistorialApiResponse;
    historial: ComprasHistorialResponse;
}

export async function getVentasEncargado(
    token: string,
    listParams: ListSearchParams = {
        limite: 50,
        search: '',
        order: 'asc',
    }
): Promise<VentasEncargadoPageData> {
    const apiPage = await fetchVentasPage(
        token,
        listParams.cursor ?? null,
        listParams.limite
    );

    const { data, paginacion } = filterApiPageLocal({
        items: apiPage.compras ?? [],
        params: listParams,
        apiPag: apiPage.paginacion,
        filterOptions: { searchFields: compraSearchFields },
    });

    return {
        apiPage,
        historial: {
            compras: data,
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
