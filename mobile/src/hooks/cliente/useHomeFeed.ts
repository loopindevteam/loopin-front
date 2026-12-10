// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-09).
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useClienteApi } from '@/api/useClienteApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { mapHomeFeed } from '@/features/home/homeFeedMapper';

export function useHomeFeed() {
  const api = useClienteApi();
  const { status } = useMobileAuthSession();

  const query = useQuery({
    queryKey: mobileQueryKeys.cliente.home(),
    queryFn: () => api.getHomeFeed(),
    enabled: status === 'cliente',
    staleTime: mobileStaleTime.homeFeed,
    select: mapHomeFeed,
  });

  return {
    sections: query.data?.sections ?? [],
    adhesionesCount: query.data?.adhesionesCount ?? 0,
    message: query.data?.message ?? null,
    isInitialLoading: query.isLoading && !query.data,
    isRefreshing: query.isRefetching,
    hasFatalError: Boolean(query.error) && !query.data,
    errorMessage:
      query.error instanceof Error
        ? query.error.message
        : query.error
          ? 'No pudimos cargar tu inicio. Reintentá en unos minutos.'
          : null,
    refetch: query.refetch,
  };
}
