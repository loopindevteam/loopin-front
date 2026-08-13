import { STALE_DEFAULT } from '@/lib/react-query/queryConfig';

/** Queries de tablas encargado: confían en SSR/staleTime; el botón refresh fuerza refetch. */
export const listTableQueryOptions = {
    staleTime: STALE_DEFAULT,
    refetchOnWindowFocus: false as const,
    refetchOnMount: false as const,
};

export function liveListTableQueryOptions(
    autoRefresh: boolean,
    refreshIntervalMs: number
) {
    return {
        ...listTableQueryOptions,
        staleTime: autoRefresh ? refreshIntervalMs : STALE_DEFAULT,
        refetchInterval: autoRefresh ? refreshIntervalMs : (false as const),
    };
}
