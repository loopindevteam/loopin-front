'use client';

import { useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { BusinessApi } from '@/api/endpoints/business';
import { encargadoQueryKeys } from '@/lib/react-query/encargadoQueryKeys';
import { STALE_HISTORIAL } from '@/lib/react-query/queryConfig';
import { toApiDomainError } from '@/types/api/domain-error';

const businessApi = new BusinessApi();

async function domainCall<T>(call: () => Promise<T>): Promise<T> {
    try {
        return await call();
    } catch (error) {
        throw toApiDomainError(error);
    }
}

export function invalidateSidebarCounts(queryClient: QueryClient) {
    return queryClient.invalidateQueries({
        queryKey: encargadoQueryKeys.sidebarCounts,
    });
}

export function useSidebarCounts(enabled = true) {
    return useQuery({
        queryKey: encargadoQueryKeys.sidebarCounts,
        queryFn: () => domainCall(() => businessApi.getSidebarCounts()),
        enabled,
        staleTime: STALE_HISTORIAL,
    });
}

export function useInvalidateSidebarCounts() {
    const queryClient = useQueryClient();
    return () => invalidateSidebarCounts(queryClient);
}
