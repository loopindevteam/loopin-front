// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, D-04).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { ProductoFormData } from '@loopin/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEncargadoProductoApi } from '@/api/useEncargadoProductoApi';
import { usePlanEcosystem } from './usePlanEcosystem';

export function useProductos() {
  const api = useEncargadoProductoApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.productos.negocioSucursal(),
    queryFn: () => api.getProductosNegocioSucursal(),
    staleTime: mobileStaleTime.encargadoCatalogo,
  });
}

function useInvalidateProductos() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.productos.negocioSucursal() });
}

export function useCreateProducto() {
  const api = useEncargadoProductoApi();
  const invalidate = useInvalidateProductos();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: (formData: FormData) => api.createProducto(formData),
    onSuccess: async () => {
      invalidate();
      await refreshCompliance();
    },
  });
}

export function useUpdateProductoData() {
  const api = useEncargadoProductoApi();
  const invalidate = useInvalidateProductos();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProductoFormData }) => api.updateProductoData(id, data),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateProducto() {
  const api = useEncargadoProductoApi();
  const invalidate = useInvalidateProductos();

  return useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) => api.updateProducto(id, formData),
    onSuccess: () => invalidate(),
  });
}

export function useDeleteProducto() {
  const api = useEncargadoProductoApi();
  const invalidate = useInvalidateProductos();

  return useMutation({
    mutationFn: (id: number) => api.deleteProducto(id),
    onSuccess: () => invalidate(),
  });
}
