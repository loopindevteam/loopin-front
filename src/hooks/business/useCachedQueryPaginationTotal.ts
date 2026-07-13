'use client';

import { startTransition, useEffect, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { readQueryPaginationTotal } from '@/lib/react-query/readQueryPaginationTotal';

/**
 * Total de paginación reactivo desde cache RQ (sin fetch propio).
 * Devuelve `undefined` hasta que otra query llene el cache.
 *
 * No usa `useSyncExternalStore`: cuando un hijo monta `useQuery`, React Query
 * notifica el cache de forma síncrona y eso re-renderizaría al provider padre
 * durante el render del hijo (warning de React).
 */
export function useCachedQueryPaginationTotal(
    queryKeyPrefix: readonly unknown[]
): number | undefined {
    const queryClient = useQueryClient();
    const [total, setTotal] = useState<number | undefined>(() =>
        readQueryPaginationTotal(queryClient, queryKeyPrefix)
    );

    useEffect(() => {
        const sync = () => {
            const next = readQueryPaginationTotal(queryClient, queryKeyPrefix);
            startTransition(() => {
                setTotal((prev) => (prev === next ? prev : next));
            });
        };

        sync();
        return queryClient.getQueryCache().subscribe(sync);
    }, [queryClient, queryKeyPrefix]);

    return total;
}
