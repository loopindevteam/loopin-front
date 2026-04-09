/**
 * Paginación por cursor en query strings (FastAPI: `cursor`, `limite`).
 * Reutilizar en otros servicios cuando el backend use el mismo contrato.
 */

export interface CursorPaginationMeta {
    siguiente_cursor: number | null;
    limite: number;
    hay_mas: boolean;
    /** Total de ítems del listado (si el backend lo envía); no confundir con `limite`. */
    total?: number;
}

export interface CursorQueryParams {
    /** Primera página: omitir o `null`. */
    cursor?: number | null;
    limite: number;
}

export function appendCursorPaginationParams(
    searchParams: URLSearchParams,
    { cursor, limite }: CursorQueryParams
): URLSearchParams {
    searchParams.set('limite', String(limite));
    if (cursor != null) {
        searchParams.set('cursor', String(cursor));
    }
    return searchParams;
}

export function createCursorPaginationSearchParams(params: CursorQueryParams): URLSearchParams {
    const sp = new URLSearchParams();
    return appendCursorPaginationParams(sp, params);
}
