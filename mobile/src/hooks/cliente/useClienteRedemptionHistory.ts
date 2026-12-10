// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-09).
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useHistoryApi } from '@/api/useHistoryApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { mapRedemptionHistory } from '@/features/history/historyMapper';

export function useClienteRedemptionHistory() {
  const api = useHistoryApi();
  const { status } = useMobileAuthSession();

  const query = useQuery({
    queryKey: mobileQueryKeys.cliente.redemptionHistory(),
    queryFn: () => api.getRedemptionHistory(),
    enabled: status === 'cliente',
    staleTime: mobileStaleTime.history,
    select: mapRedemptionHistory,
  });

  return {
    ...query,
    redemptions: query.data?.redemptions ?? [],
    totalRedemptions: query.data?.totalRedemptions ?? 0,
    message: query.data?.message ?? null,
    isInitialLoading: query.isLoading && !query.data,
    isRefreshing: query.isRefetching,
    hasCachedData: Boolean(query.data),
    isEmpty: query.data ? query.data.redemptions.length === 0 : false,
    errorMessage:
      query.error instanceof Error
        ? query.error.message
        : query.error
          ? 'No se pudo cargar el historial de canjes.'
          : null,
  };
}
