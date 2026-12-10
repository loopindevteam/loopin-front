// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02).
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mobileQueryKeys } from '@loopin/query-core';
import type { ClienteProfileUpdateRequest } from '@loopin/api-contracts';
import { useClienteApi } from '@/api/useClienteApi';
import { requireOnlineForSensitiveAction, useNetworkStatus } from '@/network';

export function useUpdateClienteProfile() {
  const api = useClienteApi();
  const queryClient = useQueryClient();
  const networkStatus = useNetworkStatus();

  return useMutation({
    mutationFn: (request: ClienteProfileUpdateRequest) => {
      requireOnlineForSensitiveAction(networkStatus);
      return api.updateProfile(request);
    },
    retry: 0,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mobileQueryKeys.auth.profile() });
    },
  });
}
