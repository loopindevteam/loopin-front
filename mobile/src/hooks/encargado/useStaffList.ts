// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { CreateBusinessUserRequest, UpdateStaffStatusRequest } from '@loopin/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useStaffApi } from '@/api/useStaffApi';
import { usePlanEcosystem } from './usePlanEcosystem';

export function useStaffList() {
  const api = useStaffApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.equipo.list(),
    queryFn: () => api.listStaff(),
    staleTime: mobileStaleTime.encargadoCatalogo,
  });
}

export function useCreateStaff() {
  const api = useStaffApi();
  const queryClient = useQueryClient();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: (data: CreateBusinessUserRequest) => api.createUser(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.equipo.list() });
      await refreshCompliance();
    },
  });
}

export function useUpdateStaffStatus() {
  const api = useStaffApi();
  const queryClient = useQueryClient();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: ({ usuId, data }: { usuId: string; data: UpdateStaffStatusRequest }) =>
      api.updateStaffStatus(usuId, data),
    onSuccess: async (_response, variables) => {
      await queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.equipo.list() });
      if (variables.data.usu_activo) {
        await refreshCompliance();
      }
    },
  });
}
