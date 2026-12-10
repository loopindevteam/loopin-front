// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09).
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useClienteApi } from '@/api/useClienteApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { mapClienteProfile } from '@/features/profile/profileMapper';

export function useClienteProfile() {
  const api = useClienteApi();
  const { status } = useMobileAuthSession();

  const query = useQuery({
    queryKey: mobileQueryKeys.auth.profile(),
    queryFn: () => api.getProfile(),
    enabled: status === 'cliente',
    staleTime: mobileStaleTime.profile,
    select: mapClienteProfile,
  });

  return {
    ...query,
    profile: query.data ?? null,
    isInitialLoading: query.isLoading && !query.data,
    isRefreshing: query.isRefetching,
    hasCachedData: Boolean(query.data),
    errorMessage:
      query.error instanceof Error
        ? query.error.message
        : query.error
          ? 'No se pudo cargar tu perfil.'
          : null,
  };
}
