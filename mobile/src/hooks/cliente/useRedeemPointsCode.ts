// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-04).
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { RedeemPointsCodeRequest } from '@loopin/api-contracts';
import { useClienteApi } from '@/api/useClienteApi';
import { useRedirectOnClienteInactive } from '@/auth/useRedirectOnClienteInactive';
import { mapRedeemedPointsCode } from '@/features/coupons/clienteCouponMapper';
import {
  buildRedeemPointsCodeRequest,
  invalidateRedeemedPointsCodeQueries,
} from '@/features/coupons/pointsCodeRedemption';
import { requireOnlineForSensitiveAction } from '@/network/sensitiveAction';
import { useNetworkStatus } from '@/network/useNetworkStatus';

type RedeemPointsCodeInput = string | RedeemPointsCodeRequest;

export function useRedeemPointsCode() {
  const api = useClienteApi();
  const queryClient = useQueryClient();
  const networkStatus = useNetworkStatus();
  const redirectOnInactive = useRedirectOnClienteInactive();

  return useMutation({
    mutationFn: async (input: RedeemPointsCodeInput) => {
      requireOnlineForSensitiveAction(networkStatus);
      const request = typeof input === 'string'
        ? buildRedeemPointsCodeRequest(input)
        : buildRedeemPointsCodeRequest(input.cod_pun_publico);
      const response = await api.redeemPointsCode(request);
      return mapRedeemedPointsCode(response);
    },
    retry: 0,
    onSuccess: async () => {
      await invalidateRedeemedPointsCodeQueries(queryClient);
    },
    onError: (error) => {
      redirectOnInactive(error);
    },
  });
}
