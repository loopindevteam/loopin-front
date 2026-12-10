// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import type { QueryClient } from '@tanstack/react-query';
import { mobileQueryKeys } from '@loopin/query-core';

/**
 * Refresh coupon-related caches after generating a coupon.
 * Does NOT invalidate commerce products — that caused full-section skeletons
 * and is unnecessary for the generate success UX.
 */
export function invalidateGeneratedClienteCouponQueries(queryClient: QueryClient) {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.coupons(1) }),
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.coupons(2) }),
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.credentials() }),
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.redemptionHistory() }),
  ]);
}
