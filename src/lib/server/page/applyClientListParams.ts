import type { ListSearchParams } from './parseListSearchParams';
import { sliceByCursor, type TableSlicePagination } from '@/lib/pagination/cursorUrlPagination';

export function normalizeSearchText(text: string): string {
    return text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^\w\s]/g, '')
        .trim();
}

export interface FilterClientListOptions<T> {
    items: T[];
    params: Pick<ListSearchParams, 'search' | 'categoria' | 'sort' | 'order'>;
    searchFields?: (item: T) => (string | undefined | null)[];
    categoryField?: (item: T) => number | undefined | null;
    sortCompare?: (a: T, b: T, sort: string, order: 'asc' | 'desc') => number;
}

export interface ApplyClientListParamsOptions<T> extends FilterClientListOptions<T> {
    params: ListSearchParams;
}

function defaultSortCompare<T>(
    a: T,
    b: T,
    sort: string,
    order: 'asc' | 'desc'
): number {
    const record = (value: T) => value as Record<string, unknown>;
    const aVal = record(a)[sort];
    const bVal = record(b)[sort];
    if (aVal == null && bVal == null) return 0;
    if (aVal == null) return 1;
    if (bVal == null) return -1;
    if (aVal === bVal) return 0;
    const cmp = aVal < bVal ? -1 : 1;
    return order === 'desc' ? -cmp : cmp;
}

/** Search, categoría y sort en cliente — sin paginar. */
export function filterClientList<T>({
    items,
    params,
    searchFields,
    categoryField,
    sortCompare,
}: FilterClientListOptions<T>): T[] {
    let filtered = items;

    if (params.categoria != null && categoryField) {
        filtered = filtered.filter((item) => categoryField(item) === params.categoria);
    }

    if (params.search.trim() && searchFields) {
        const term = normalizeSearchText(params.search);
        filtered = filtered.filter((item) =>
            searchFields(item).some((field) => normalizeSearchText(field ?? '').includes(term))
        );
    }

    if (params.sort) {
        filtered = filtered.toSorted((a, b) =>
            sortCompare
                ? sortCompare(a, b, params.sort!, params.order)
                : defaultSortCompare(a, b, params.sort!, params.order)
        );
    }

    return filtered;
}

/**
 * Filtra, ordena y pagina en memoria (listas sin paginación en API).
 * cursor/limit de la URL se aplican localmente vía sliceByCursor.
 */
export function applyClientListParams<T>({
    items,
    params,
    searchFields,
    categoryField,
    sortCompare,
}: ApplyClientListParamsOptions<T>): { items: T[]; paginacion: TableSlicePagination } {
    const filtered = filterClientList({
        items,
        params,
        searchFields,
        categoryField,
        sortCompare,
    });

    const { items: pageItems, paginacion } = sliceByCursor(filtered, params);
    return { items: pageItems, paginacion };
}
