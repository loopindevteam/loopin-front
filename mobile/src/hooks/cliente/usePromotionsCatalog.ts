// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-09).
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useCommerceApi } from '@/api/useCommerceApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import { mapSucursalPromotions } from '@/features/commerce/commerceDetailMapper';

/** No server-side pagination on `/codigos_promocion/publicos` — bring the whole catalog. */
const PROMOTIONS_CATALOG_LIMIT = 500;

/** Full cross-commerce promotions catalog — mirrors web's `/promociones` (`useTodosCodigosPromocionales`). */
export function usePromotionsCatalog() {
  const api = useCommerceApi();
  const { status } = useMobileAuthSession();

  const query = useQuery({
    queryKey: mobileQueryKeys.commerce.publicPromotions(PROMOTIONS_CATALOG_LIMIT),
    queryFn: () => api.getPublicPromotions(PROMOTIONS_CATALOG_LIMIT),
    enabled: status === 'cliente',
    staleTime: mobileStaleTime.publicPromotions,
    select: mapSucursalPromotions,
  });

  return {
    promotions: query.data?.promotions ?? [],
    isInitialLoading: query.isLoading && !query.data,
    isRefreshing: query.isRefetching,
    errorMessage:
      !query.isLoading && query.isError
        ? query.error instanceof Error
          ? query.error.message
          : 'No pudimos cargar las promociones.'
        : null,
    refetch: query.refetch,
  };
}
