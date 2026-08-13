import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';

export interface TableSlicePagination {
    limite: number;
    hay_mas: boolean;
    siguiente_cursor: number | null;
    total: number;
    count: number;
}

export interface CursorSliceResult<T> {
    items: T[];
    paginacion: TableSlicePagination;
}

/**
 * Pagina un array en memoria usando cursor como offset.
 * Para módulos sin paginación en API (canjes, cupones, clientes).
 */
export function sliceByCursor<T>(
    items: T[],
    params: Pick<ListSearchParams, 'cursor' | 'limite'>
): CursorSliceResult<T> {
    const limite = params.limite;
    const start = params.cursor ?? 0;
    const slice = items.slice(start, start + limite);
    const total = items.length;
    const hay_mas = start + limite < total;
    const siguiente_cursor = hay_mas ? start + limite : null;

    return {
        items: slice,
        paginacion: {
            limite,
            hay_mas,
            siguiente_cursor,
            total,
            count: slice.length,
        },
    };
}

export function listParamsMatch(
    a: ListSearchParams,
    b: ListSearchParams,
    extraKeys: (keyof ListSearchParams)[] = []
): boolean {
    const base =
        a.limite === b.limite &&
        a.search === b.search &&
        (a.cursor ?? undefined) === (b.cursor ?? undefined) &&
        (a.categoria ?? undefined) === (b.categoria ?? undefined) &&
        (a.sort ?? undefined) === (b.sort ?? undefined) &&
        a.order === b.order;

    if (!base) return false;
    for (const key of extraKeys) {
        if (a[key] !== b[key]) return false;
    }
    return true;
}
