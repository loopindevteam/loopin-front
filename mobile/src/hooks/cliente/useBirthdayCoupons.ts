// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-09).
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useClienteApi } from '@/api/useClienteApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { mapBirthdayCoupons } from '@/features/coupons/birthdayCouponMapper';

export function useBirthdayCoupons() {
  const api = useClienteApi();
  const { status } = useMobileAuthSession();

  const query = useQuery({
    queryKey: mobileQueryKeys.cliente.birthdayCoupons(),
    queryFn: () => api.getBirthdayCoupons(),
    enabled: status === 'cliente',
    staleTime: mobileStaleTime.coupons,
    select: mapBirthdayCoupons,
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
