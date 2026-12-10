// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { ClienteCompraSearchPayload, CompraFormData } from '@loopin/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useVentaApi } from '@/api/useVentaApi';
import { usePlanEcosystem } from './usePlanEcosystem';

export function useVentas() {
  const api = useVentaApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.ventas.list(),
    queryFn: () => api.fetchAllVentas(),
    staleTime: mobileStaleTime.encargadoVentas,
  });
}

export function useBuscarClienteCompra() {
  const api = useVentaApi();

  return useMutation({
    mutationFn: (payload: ClienteCompraSearchPayload) => api.buscarClientes(payload),
  });
}

export function useCreateVenta() {
  const api = useVentaApi();
  const queryClient = useQueryClient();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: (data: CompraFormData) => api.createVenta(data),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.ventas.list() });
      await refreshCompliance();
    },
  });
}

export function useAnularVenta() {
  const api = useVentaApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (idCompra: number) => api.anularVenta(idCompra),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.ventas.list() });
    },
  });
}
