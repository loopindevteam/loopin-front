export type CatalogSortOrder = 'none' | 'asc' | 'desc';

export type CuponesTab = 'activos' | 'inactivos';

export function parseNameOrderParam(value: string | undefined): CatalogSortOrder {
    if (value === 'asc' || value === 'desc') return value;
    return 'none';
}

export function parseSortPointsParam(value: string | undefined): CatalogSortOrder {
    if (value === 'asc' || value === 'desc') return value;
    return 'none';
}

export function parseCategoriaParam(value: string | undefined): number | null {
    if (!value) return null;
    const id = Number(value);
    return Number.isFinite(id) && id > 0 ? id : null;
}

export function parseCuponesTabParam(value: string | undefined): CuponesTab {
    return value === 'inactivos' ? 'inactivos' : 'activos';
}

export function nextSortOrder(current: CatalogSortOrder): CatalogSortOrder {
    if (current === 'none') return 'asc';
    if (current === 'asc') return 'desc';
    return 'none';
}
