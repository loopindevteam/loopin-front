import type { CursorPaginationMeta } from '@/api/cursorPagination';

export interface TablePaginationMeta {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

interface PageListParams {
    page: number;
    limit: number;
}

/** Deriva totales de tabla desde paginación cursor del API (sin total explícito). */
export function tablePaginationFromCursorApi(
    listParams: PageListParams,
    pageItemCount: number,
    apiPag?: (CursorPaginationMeta & { total?: number }) | null
): TablePaginationMeta {
    const { page, limit } = listParams;

    if (apiPag?.total != null && Number.isFinite(apiPag.total)) {
        return {
            page,
            limit,
            total: apiPag.total,
            totalPages: Math.max(1, Math.ceil(apiPag.total / limit)),
        };
    }

    const total =
        pageItemCount < limit
            ? (page - 1) * limit + pageItemCount
            : apiPag?.hay_mas
              ? page * limit + 1
              : page * limit;

    return {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
    };
}

/** Totales cuando el API usa page/limit sin metadata de total. */
export function tablePaginationFromPageApi(
    listParams: PageListParams,
    pageItemCount: number,
    apiTotal?: number | null
): TablePaginationMeta {
    const { page, limit } = listParams;

    if (apiTotal != null && Number.isFinite(apiTotal)) {
        return {
            page,
            limit,
            total: apiTotal,
            totalPages: Math.max(1, Math.ceil(apiTotal / limit)),
        };
    }

    const total =
        pageItemCount < limit
            ? (page - 1) * limit + pageItemCount
            : page * limit + 1;

    return {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
    };
}
