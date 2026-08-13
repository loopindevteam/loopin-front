import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { sliceByCursor } from '@/lib/pagination/cursorUrlPagination';

/** @deprecated Usar sliceByCursor / applyClientListParams directamente. */
export interface OffsetPaginationMeta {
    limite: number;
    hay_mas: boolean;
    siguiente_cursor: number | null;
    total: number;
    count: number;
}

export function paginateList<T>(
    items: T[],
    listParams: ListSearchParams,
    filter?: (item: T) => boolean
): { items: T[]; paginacion: OffsetPaginationMeta } {
    const filtered = filter ? items.filter(filter) : items;
    const { items: pageItems, paginacion } = sliceByCursor(filtered, listParams);

    return {
        items: pageItems,
        paginacion,
    };
}
