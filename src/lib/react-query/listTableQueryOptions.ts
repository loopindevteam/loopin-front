import { STALE_DEFAULT } from '@/lib/react-query/queryConfig';

/** Queries de tablas encargado: refetch al cambiar page/limit/cursor en el queryKey. */
export const listTableQueryOptions = {
    staleTime: STALE_DEFAULT,
    refetchOnWindowFocus: false as const,
    refetchOnMount: true as const,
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
