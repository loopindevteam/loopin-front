// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-04, C-07).
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mobileQueryKeys } from '@loopin/query-core';
import type { CreateClienteCredentialRequest } from '@loopin/api-contracts';
import { useCredentialsApi } from '@/api/useCredentialsApi';
import { useRedirectOnClienteInactive } from '@/auth/useRedirectOnClienteInactive';
import { requireOnlineForSensitiveAction } from '@/network/sensitiveAction';
import { useNetworkStatus } from '@/network/useNetworkStatus';

export function useCreateClienteCredential() {
  const api = useCredentialsApi();
  const queryClient = useQueryClient();
  const networkStatus = useNetworkStatus();
  const redirectOnInactive = useRedirectOnClienteInactive();

  return useMutation({
    mutationFn: (request: CreateClienteCredentialRequest) => {
      requireOnlineForSensitiveAction(networkStatus);
      return api.createCredential(request);
    },
    retry: 0,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mobileQueryKeys.cliente.credentials() });
    },
    onError: (error) => {
      redirectOnInactive(error);
    },
  });
}
