import type { CursorPaginationMeta } from '@/api/cursorPagination';

import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';

import {

    filterClientList,

    type FilterClientListOptions,

} from '@/lib/server/page/applyClientListParams';

import {

    sliceByCursor,

    type TableSlicePagination,

} from '@/lib/pagination/cursorUrlPagination';



/** El backend respetó el `limite` pedido en la URL y devolvió una página real. */

export function apiPaginationIsTrusted(

    rawCount: number,

    requestedLimite: number,

    apiPag?: CursorPaginationMeta | null

): boolean {

    if (!apiPag) return false;

    if (rawCount > requestedLimite) return false;

    if (apiPag.limite != null && apiPag.limite !== requestedLimite) return false;

    return typeof apiPag.hay_mas === 'boolean';

}



export interface FilterApiPageLocalOptions<T> {

    items: T[];

    params: Pick<

        ListSearchParams,

        'search' | 'categoria' | 'sort' | 'order' | 'limite' | 'cursor'

    >;

    apiPag?: CursorPaginationMeta | null;

    filterOptions: Omit<FilterClientListOptions<T>, 'items' | 'params'>;

}



/**

 * Filtra en cliente (search/categoría/sort).

 * Si el API paginó bien → confía en `paginacion` del API.

 * Si el API devolvió de más → slice local por cursor/limite de la URL (sin refetch).

 */

export function filterApiPageLocal<T>({

    items,

    params,

    apiPag,

    filterOptions,

}: FilterApiPageLocalOptions<T>): { data: T[]; paginacion: TableSlicePagination } {

    const filtered = filterClientList({

        items,

        params,

        ...filterOptions,

    });



    const limite = params.limite;



    if (apiPaginationIsTrusted(items.length, limite, apiPag)) {

        return {

            data: filtered,

            paginacion: {

                limite,

                hay_mas: apiPag!.hay_mas,

                siguiente_cursor: apiPag!.siguiente_cursor,

                total: apiPag!.total ?? filtered.length,

                count: filtered.length,

            },

        };

    }



    const { items: pageItems, paginacion } = sliceByCursor(filtered, params);

    return { data: pageItems, paginacion };

}


