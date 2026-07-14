import { useMutation, useQueryClient } from '@tanstack/react-query';
import { mobileQueryKeys } from '@loopin/query-core';
import type { ClienteProfileUpdateRequest } from '@loopin/api-contracts';
import { useClienteApi } from '@/api/useClienteApi';

export function useUpdateClienteProfile() {
  const api = useClienteApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ClienteProfileUpdateRequest) => api.updateProfile(request),
    retry: 0,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mobileQueryKeys.auth.profile() });
    },
  });
}
