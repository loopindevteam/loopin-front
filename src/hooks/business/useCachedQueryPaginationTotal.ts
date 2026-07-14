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
 *
 * El subscribe también puede dispararse en ese momento; diferimos el setState
 * con queueMicrotask para salir de la fase de render del hijo.
 */
export function useCachedQueryPaginationTotal(
    queryKeyPrefix: readonly unknown[]
): number | undefined {
    const queryClient = useQueryClient();
    const [total, setTotal] = useState<number | undefined>(() =>
        readQueryPaginationTotal(queryClient, queryKeyPrefix)
    );

    useEffect(() => {
        let cancelled = false;

        const sync = () => {
            const next = readQueryPaginationTotal(queryClient, queryKeyPrefix);
            queueMicrotask(() => {
                if (cancelled) return;
                startTransition(() => {
                    setTotal((prev) => (prev === next ? prev : next));
                });
            });
        };

        sync();
        const unsubscribe = queryClient.getQueryCache().subscribe(sync);
        return () => {
            cancelled = true;
            unsubscribe();
        };
    }, [queryClient, queryKeyPrefix]);

    return total;
}
