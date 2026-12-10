// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCanjeApi } from '@/api/useCanjeApi';

export function useHistorialTarjeta(tarjetaId: number) {
  const api = useCanjeApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.clientes.historialTarjeta(tarjetaId),
    queryFn: () => api.getHistorialTarjetaEncargado(tarjetaId),
    staleTime: mobileStaleTime.encargadoCatalogo,
    enabled: Number.isFinite(tarjetaId) && tarjetaId > 0,
  });
}

export function useUpdateEstadoTarjeta() {
  const api = useCanjeApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ cliId, estado }: { cliId: number; estado: 0 | 1 }) => api.updateEstadoTarjeta(cliId, estado),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.clientes.list(true) });
      queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.clientes.list(false) });
    },
  });
}
