import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';

/**
 * Combina params en vivo (URL + optimistic), URL y prefetch RSC.
 * Si la URL aún no sincronizó tras router.replace, usa props del servidor.
 */
export function resolveEffectiveListParams(
    live: ListSearchParams,
    url: ListSearchParams,
    server?: ListSearchParams
): ListSearchParams {
    const search =
        live.search !== url.search
            ? live.search
            : (url.search || server?.search || '');
    const limite =
        live.limite !== url.limite
            ? live.limite
            : (url.limite ?? server?.limite ?? live.limite);
    const cursor =
        (live.cursor ?? undefined) !== (url.cursor ?? undefined)
            ? live.cursor
            : (url.cursor ?? server?.cursor);
    const categoria =
        live.categoria !== url.categoria
            ? live.categoria
            : (url.categoria ?? server?.categoria);
    const sort =
        live.sort !== url.sort ? live.sort : (url.sort ?? server?.sort);
    const order =
        live.order !== url.order ? live.order : (url.order ?? server?.order ?? live.order);

    return {
        ...live,
        search,
        limite,
        cursor,
        categoria,
        sort,
        order,
    };
}

/** Clave estable para efectos que dependen de params de lista. */
export function listParamsSignature(params: ListSearchParams): string {
    return [
        params.limite,
        params.cursor ?? '',
        params.search,
        params.categoria ?? '',
        params.sort ?? '',
        params.order,
    ].join('|');
}
