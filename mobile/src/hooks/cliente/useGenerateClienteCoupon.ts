import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { GenerateClienteCouponRequest } from '@loopin/api-contracts';
import { useClienteApi } from '@/api/useClienteApi';
import { invalidateGeneratedClienteCouponQueries } from '@/features/coupons/clienteCouponInvalidation';
import { mapGeneratedClienteCoupon } from '@/features/coupons/clienteCouponMapper';
import { requireOnlineForSensitiveAction } from '@/network/sensitiveAction';
import { useNetworkStatus } from '@/network/useNetworkStatus';

export function useGenerateClienteCoupon() {
  const api = useClienteApi();
  const queryClient = useQueryClient();
  const networkStatus = useNetworkStatus();

  return useMutation({
    mutationFn: async (request: GenerateClienteCouponRequest) => {
      requireOnlineForSensitiveAction(networkStatus);
      const response = await api.generateClienteCoupon(request);
      return mapGeneratedClienteCoupon(response);
    },
    retry: 0,
    onSuccess: async (_response, request) => {
      await invalidateGeneratedClienteCouponQueries(queryClient, request);
    },
  });
}
