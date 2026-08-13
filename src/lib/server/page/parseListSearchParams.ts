export type SearchParamsInput =
    | Record<string, string | string[] | undefined>
    | Promise<Record<string, string | string[] | undefined>>;

/** Params de lista en URL — nombres alineados con el API (`cursor`, `limite`). */
export interface ListSearchParams {
    /** Primera página: undefined. Siguientes: `siguiente_cursor` del API. */
    cursor?: number;
    limite: number;
    search: string;
    categoria?: number;
    sort?: string;
    order: 'asc' | 'desc';
}

export interface ListSearchDefaults {
    limite?: number;
    maxLimite?: number;
    search?: string;
    categoria?: number;
}

function pickString(
    params: Record<string, string | string[] | undefined>,
    key: string
): string | undefined {
    const value = params[key];
    if (Array.isArray(value)) return value[0];
    return value;
}

function parseOptionalInt(raw: string | undefined): number | undefined {
    if (raw == null || raw === '') return undefined;
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
}

/** Parseo compartido servidor/cliente. Solo `cursor` + `limite` para paginación. */
export function parseListSearchParamsSync(
    resolved: Record<string, string | string[] | undefined>,
    defaults: ListSearchDefaults = {}
): ListSearchParams {
    const maxLimite = defaults.maxLimite ?? 100;
    const limiteRaw =
        pickString(resolved, 'limite') ?? pickString(resolved, 'limit');
    const limite = Math.min(
        maxLimite,
        Math.max(1, Number(limiteRaw) || defaults.limite || 50)
    );
    const search = pickString(resolved, 'search')?.trim() ?? defaults.search ?? '';
    const sort = pickString(resolved, 'sort');
    const orderRaw = pickString(resolved, 'order');
    const order: 'asc' | 'desc' = orderRaw === 'desc' ? 'desc' : 'asc';
    const categoriaRaw = parseOptionalInt(pickString(resolved, 'categoria'));
    const categoria = categoriaRaw ?? defaults.categoria;

    const cursor = parseOptionalInt(pickString(resolved, 'cursor'));

    return {
        cursor,
        limite,
        search,
        ...(categoria != null ? { categoria } : {}),
        sort,
        order,
    };
}

export async function parseListSearchParams(
    searchParams: SearchParamsInput | undefined,
    defaults: ListSearchDefaults = {}
): Promise<ListSearchParams> {
    const resolved = searchParams ? await Promise.resolve(searchParams) : {};
    return parseListSearchParamsSync(resolved, defaults);
}
