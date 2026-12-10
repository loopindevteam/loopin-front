// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09).
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useLookupsApi } from '@/api/useLookupsApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { getCurrentFirebaseUser } from '@/auth/authService';

type UseLocationLookupsOptions = {
  /** Defaults to cliente session. Pass true on register profile step when Firebase user exists. */
  enabled?: boolean;
};

export function useLocationLookups(options?: UseLocationLookupsOptions) {
  const api = useLookupsApi();
  const { status, user } = useMobileAuthSession();
  const hasFirebaseUser = Boolean(user ?? getCurrentFirebaseUser());
  const enabled =
    options?.enabled ?? (status === 'cliente' && hasFirebaseUser);

  const provinciasQuery = useQuery({
    queryKey: mobileQueryKeys.lookups.provincias(),
    queryFn: () => api.getProvincias(),
    enabled: enabled && hasFirebaseUser,
    staleTime: mobileStaleTime.lookups,
    select: (response) => response.provincias,
  });

  const localidadesQuery = useQuery({
    queryKey: mobileQueryKeys.lookups.localidades(),
    queryFn: () => api.getLocalidades(),
    enabled: enabled && hasFirebaseUser,
    staleTime: mobileStaleTime.lookups,
    select: (response) => response.localidades,
  });

  const error = provinciasQuery.error ?? localidadesQuery.error;

  const isInitialLoading =
    enabled &&
    hasFirebaseUser &&
    ((provinciasQuery.isLoading && !provinciasQuery.data) ||
      (localidadesQuery.isLoading && !localidadesQuery.data));

  return {
    provincias: provinciasQuery.data ?? [],
    localidades: localidadesQuery.data ?? [],
    isLoading: isInitialLoading,
    isInitialLoading,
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

export function useProfileLookups() {
  const { status } = useMobileAuthSession();
  return useLocationLookups({ enabled: status === 'cliente' });
}
