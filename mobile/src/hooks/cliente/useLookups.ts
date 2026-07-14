import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useLookupsApi } from '@/api/useLookupsApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';

export function useProfileLookups() {
  const api = useLookupsApi();
  const { status } = useMobileAuthSession();
  const enabled = status === 'cliente';

  const provinciasQuery = useQuery({
    queryKey: mobileQueryKeys.lookups.provincias(),
    queryFn: () => api.getProvincias(),
    enabled,
    staleTime: mobileStaleTime.lookups,
    select: (response) => response.provincias,
  });

  const localidadesQuery = useQuery({
    queryKey: mobileQueryKeys.lookups.localidades(),
    queryFn: () => api.getLocalidades(),
    enabled,
    staleTime: mobileStaleTime.lookups,
    select: (response) => response.localidades,
  });

  const error = provinciasQuery.error ?? localidadesQuery.error;

  return {
    provincias: provinciasQuery.data ?? [],
    localidades: localidadesQuery.data ?? [],
    isLoading: provinciasQuery.isLoading || localidadesQuery.isLoading,
    isRefreshing: provinciasQuery.isRefetching || localidadesQuery.isRefetching,
    hasCachedData: Boolean(provinciasQuery.data || localidadesQuery.data),
    errorMessage:
      error instanceof Error
        ? error.message
        : error
          ? 'No se pudieron cargar provincias/localidades.'
          : null,
    refetch: async () => {
      await Promise.all([provinciasQuery.refetch(), localidadesQuery.refetch()]);
    },
  };
}
