// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { DashboardDateRange } from '@loopin/api-contracts';
import { useQuery } from '@tanstack/react-query';
import { useDashboardApi } from '@/api/useDashboardApi';

export function useDashboard(range: DashboardDateRange) {
  const api = useDashboardApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.dashboard.resumen(range.fecha_desde, range.fecha_hasta),
    queryFn: async () => {
      const [montoGenerado, montoRecurrentes, tasaRetencion, tasaCanje, frecuenciaCompra, topClientes, distribucionVisitas] =
        await Promise.all([
          api.getMontoGenerado(range),
          api.getMontoRecurrentes(range),
          api.getTasaRetencion(),
          api.getTasaCanje(range),
          api.getFrecuenciaCompra(),
          api.getTopClientes(range),
          api.getDistribucionVisitas(range),
        ]);

      return {
        montoGenerado,
        montoRecurrentes,
        tasaRetencion,
        tasaCanje,
        frecuenciaCompra,
        topClientes,
        distribucionVisitas,
      };
    },
    staleTime: mobileStaleTime.encargadoDashboard,
  });
}
