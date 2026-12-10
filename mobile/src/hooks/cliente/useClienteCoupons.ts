// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-09).
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { ClienteCouponStatusId } from '@loopin/api-contracts';
import { useClienteApi } from '@/api/useClienteApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { mapClienteCoupons } from '@/features/coupons/clienteCouponMapper';

export function useClienteCoupons(status: ClienteCouponStatusId) {
  const api = useClienteApi();
  const { status: authStatus } = useMobileAuthSession();

  const query = useQuery({
    queryKey: mobileQueryKeys.cliente.coupons(status),
    queryFn: () => api.getClienteCoupons(status),
    enabled: authStatus === 'cliente',
    staleTime: mobileStaleTime.coupons,
    select: mapClienteCoupons,
  });

  return {
    ...query,
    coupons: query.data?.coupons ?? [],
    message: query.data?.message ?? null,
    isInitialLoading: query.isLoading && !query.data,
    isRefreshing: query.isRefetching,
    hasCachedData: Boolean(query.data),
    isEmpty: query.data ? query.data.coupons.length === 0 : false,
    errorMessage:
      query.error instanceof Error
        ? query.error.message
        : query.error
          ? 'No se pudieron cargar tus cupones.'
          : null,
  };
}
