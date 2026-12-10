// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import { type QueryClient } from '@tanstack/react-query';
import type { PublicProductsResponse } from '@loopin/api-contracts';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { createClienteApi, createCommerceApi } from '@/api/client';
import { getFirebaseIdToken } from '@/auth/authService';
import { queryClient } from './client';

const HOME_FEED_LIMIT = 20;

type BootstrapResult = PromiseSettledResult<unknown>;

export async function prefetchClienteBootstrap(
  targetQueryClient: QueryClient = queryClient
) {
  const api = createClienteApi(() => getFirebaseIdToken());
  const commerceApi = createCommerceApi(() => getFirebaseIdToken());

  const results = await Promise.allSettled([
    targetQueryClient.fetchQuery({
      queryKey: mobileQueryKeys.auth.profile(),
      queryFn: () => api.getProfile(),
      staleTime: mobileStaleTime.profile,
    }),
    targetQueryClient.fetchQuery({
      queryKey: mobileQueryKeys.cliente.birthdayCoupons(),
      queryFn: () => api.getBirthdayCoupons(),
      staleTime: mobileStaleTime.coupons,
    }),
    targetQueryClient.fetchQuery({
      queryKey: mobileQueryKeys.commerce.list(),
      queryFn: () => commerceApi.getPublicSucursales(),
      staleTime: mobileStaleTime.commerceList,
    }),
    targetQueryClient.fetchQuery({
      queryKey: mobileQueryKeys.lookups.rubros(),
      queryFn: () => commerceApi.getRubros(),
      staleTime: mobileStaleTime.lookups,
    }),
    targetQueryClient.prefetchInfiniteQuery({
      queryKey: mobileQueryKeys.commerce.publicProducts(HOME_FEED_LIMIT),
      queryFn: ({ pageParam }: { pageParam: number | undefined }) =>
        commerceApi.getPublicProducts({
          limite: HOME_FEED_LIMIT,
          cursor: pageParam,
        }),
      initialPageParam: undefined as number | undefined,
      getNextPageParam: (lastPage: PublicProductsResponse) => {
        if (!lastPage.paginacion.hay_mas) return undefined;
        return lastPage.paginacion.siguiente_cursor ?? undefined;
      },
      staleTime: mobileStaleTime.publicProducts,
    }),
    targetQueryClient.fetchQuery({
      queryKey: mobileQueryKeys.commerce.publicPromotions(HOME_FEED_LIMIT),
      queryFn: () => commerceApi.getPublicPromotions(HOME_FEED_LIMIT),
      staleTime: mobileStaleTime.publicPromotions,
    }),
  ]);

  const unauthenticatedError = results.find(isUnauthenticatedRejection);
  if (unauthenticatedError?.status === 'rejected') {
    throw unauthenticatedError.reason;
  }
}

function isUnauthenticatedRejection(
  result: BootstrapResult
): result is PromiseRejectedResult {
  return (
    result.status === 'rejected' &&
    typeof result.reason === 'object' &&
    result.reason !== null &&
    'status' in result.reason &&
    result.reason.status === 401
  );
}
