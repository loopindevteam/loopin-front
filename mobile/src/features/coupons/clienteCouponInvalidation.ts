import type { QueryClient } from '@tanstack/react-query';
import { mobileQueryKeys } from '@loopin/query-core';
import type { GenerateClienteCouponRequest } from '@loopin/api-contracts';

export function invalidateGeneratedClienteCouponQueries(
  queryClient: QueryClient,
  request: GenerateClienteCouponRequest
) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.coupons(1) }),
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.coupons(2) }),
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.credentials() }),
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.redemptionHistory() }),
    queryClient.invalidateQueries({
      queryKey: mobileQueryKeys.commerce.products(`${request.neg_id}:${request.suc_id}`),
    }),
  ]);
}
