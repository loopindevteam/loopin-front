// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09).
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useCredentialsApi } from '@/api/useCredentialsApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { mapClienteCredentials } from '@/features/credentials/credentialMapper';

export function useClienteCredentials() {
  const api = useCredentialsApi();
  const { status } = useMobileAuthSession();

  const query = useQuery({
    queryKey: mobileQueryKeys.cliente.credentials(),
    queryFn: () => api.getActiveCredentials(),
    enabled: status === 'cliente',
    staleTime: mobileStaleTime.credentials,
    select: mapClienteCredentials,
  });

  return {
    ...query,
    credentials: query.data?.credentials ?? [],
    totalPoints: query.data?.totalPoints ?? 0,
    message: query.data?.message ?? null,
    isInitialLoading: query.isLoading && !query.data,
    isRefreshing: query.isRefetching,
    hasCachedData: Boolean(query.data),
    isEmpty: query.data ? query.data.credentials.length === 0 : false,
    errorMessage:
      query.error instanceof Error
        ? query.error.message
        : query.error
          ? 'No se pudieron cargar tus credenciales.'
          : null,
  };
}
