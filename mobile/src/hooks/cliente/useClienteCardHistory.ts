// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09).
import { useQuery, type QueryClient } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useHistoryApi } from '@/api/useHistoryApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { mapCardHistory } from '@/features/history/historyMapper';

type UseClienteCardHistoryParams = {
  cardId: number;
};

export function useClienteCardHistory({ cardId }: UseClienteCardHistoryParams) {
  const api = useHistoryApi();
  const { status } = useMobileAuthSession();
  const enabled = status === 'cliente' && Number.isInteger(cardId) && cardId > 0;

  const query = useQuery({
    queryKey: mobileQueryKeys.cliente.cardHistory(cardId),
    queryFn: () => api.getCardHistory(cardId),
    enabled,
    staleTime: mobileStaleTime.history,
    select: mapCardHistory,
  });

  return {
    ...query,
    movements: query.data?.movements ?? [],
    totalMovements: query.data?.totalMovements ?? 0,
    currentBalance: query.data?.currentBalance ?? 0,
    creditedPoints: query.data?.creditedPoints ?? 0,
    debitedPoints: query.data?.debitedPoints ?? 0,
    message: query.data?.message ?? null,
    isInitialLoading: query.isLoading && !query.data,
    isRefreshing: query.isRefetching,
    hasCachedData: Boolean(query.data),
    isEmpty: query.data ? query.data.movements.length === 0 : false,
    errorMessage:
      query.error instanceof Error
        ? query.error.message
        : query.error
          ? 'No se pudo cargar el historial de la credencial.'
          : null,
  };
}

export async function prefetchClienteCardHistory(
  queryClient: QueryClient,
  api: ReturnType<typeof useHistoryApi>,
  cardId: number
) {
  if (!Number.isInteger(cardId) || cardId <= 0) return;

  await queryClient.prefetchQuery({
    queryKey: mobileQueryKeys.cliente.cardHistory(cardId),
    queryFn: () => api.getCardHistory(cardId),
    staleTime: mobileStaleTime.history,
  });
}
