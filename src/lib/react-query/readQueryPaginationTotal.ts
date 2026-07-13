import type { QueryClient } from '@tanstack/react-query';

interface PaginatedPayload {
    productos?: unknown[];
    paginacion?: {
        total?: number;
        count?: number;
    };
}

function normalizeTotal(payload: PaginatedPayload | undefined): number | undefined {
    const pag = payload?.paginacion;
    if (pag) {
        const candidate = pag.total ?? pag.count;
        if (typeof candidate === 'number' && Number.isFinite(candidate) && candidate >= 0) {
            return Math.floor(candidate);
        }
    }

    if (Array.isArray(payload?.productos)) {
        return payload.productos.length;
    }

    return undefined;
}

/**
 * Lee el total de paginación desde entradas cacheadas que comparten un prefijo de queryKey.
 * No dispara fetch: solo observa lo que ya cargaron otras pantallas/hooks.
 */
export function readQueryPaginationTotal(
    queryClient: QueryClient,
    queryKeyPrefix: readonly unknown[]
): number | undefined {
    const entries = queryClient.getQueriesData<PaginatedPayload>({
        queryKey: queryKeyPrefix,
    });

    let best: number | undefined;
    for (const [, data] of entries) {
        const total = normalizeTotal(data);
        if (total === undefined) continue;
        if (best === undefined || total > best) {
            best = total;
        }
    }

    return best;
}
