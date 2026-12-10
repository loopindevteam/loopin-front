// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, D-11).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { CanjearCodigoClienteRequest, CanjearCodigoPromocionRequest, CanjearCodigoPuntosRequest } from '@loopin/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCanjeApi } from '@/api/useCanjeApi';

export function useCanjes() {
  const api = useCanjeApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.canjes.unificado(),
    queryFn: () => api.getTodosLosCanjesEncargado(),
    staleTime: mobileStaleTime.encargadoCanjes,
  });
}

export function useValidarCodigoPromocion() {
  const api = useCanjeApi();
  return useMutation({
    mutationFn: ({ codigo, dni }: { codigo: string; dni: string }) => api.validarCodigoPromocion(codigo, dni),
  });
}

export function useValidarCodigoCliente() {
  const api = useCanjeApi();
  return useMutation({
    mutationFn: ({ codigo, dni }: { codigo: string; dni: string }) => api.validarCodigoCliente(codigo, dni),
  });
}

function useInvalidateCanjes() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.canjes.unificado() });
}

export function useCanjearCodigoCliente() {
  const api = useCanjeApi();
  const invalidate = useInvalidateCanjes();

  return useMutation({
    mutationFn: (data: CanjearCodigoClienteRequest) => api.canjearCodigoCliente(data),
    onSuccess: () => invalidate(),
  });
}

export function useCanjearCodigoPromocion() {
  const api = useCanjeApi();
  const invalidate = useInvalidateCanjes();

  return useMutation({
    mutationFn: (data: CanjearCodigoPromocionRequest) => api.canjearCodigoPromocion(data),
    onSuccess: () => invalidate(),
  });
}

export function useCanjearCodigoPuntos() {
  const api = useCanjeApi();
  const invalidate = useInvalidateCanjes();

  return useMutation({
    mutationFn: (data: CanjearCodigoPuntosRequest) => api.canjearCodigoPuntos(data),
    onSuccess: () => invalidate(),
  });
}
