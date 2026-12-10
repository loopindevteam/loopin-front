// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { mobileQueryKeys } from '@loopin/query-core';
import type { EncargadoProfileUpdateRequest, SucursalUpdateFormValues } from '@loopin/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useBusinessStatusApi } from '@/api/useBusinessStatusApi';
import { usePlanEcosystem } from './usePlanEcosystem';

export function useBusinessConfig() {
  const api = useBusinessStatusApi();
  const queryClient = useQueryClient();
  const ecosystem = usePlanEcosystem();

  const contextQuery = useQuery({
    queryKey: mobileQueryKeys.encargado.businessStatus.context(),
    queryFn: () => api.getBusinessContext(),
  });

  const updateSucursalMutation = useMutation({
    mutationFn: (data: SucursalUpdateFormValues) => api.updateSucursal(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.businessStatus.sucursal() });
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: EncargadoProfileUpdateRequest) => api.updateEncargadoProfile(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.businessStatus.context() });
    },
  });

  return {
    ...ecosystem,
    encargado: contextQuery.data?.encargado ?? null,
    isLoadingContext: contextQuery.isLoading,
    updateSucursal: updateSucursalMutation.mutateAsync,
    isUpdatingSucursal: updateSucursalMutation.isPending,
    updateProfile: updateProfileMutation.mutateAsync,
    isUpdatingProfile: updateProfileMutation.isPending,
  };
}
