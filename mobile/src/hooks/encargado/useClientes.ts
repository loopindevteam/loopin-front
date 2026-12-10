// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useQuery } from '@tanstack/react-query';
import { useEncargadoClienteApi } from '@/api/useEncargadoClienteApi';

export function useClientes(activo: boolean) {
  const api = useEncargadoClienteApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.clientes.list(activo),
    queryFn: () => api.getClientes(activo),
    staleTime: mobileStaleTime.encargadoCatalogo,
  });
}
