// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, C-04).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { ApiDomainError } from '@loopin/api-client';
import type {
  CreateCuponPromocionRequest,
  CreateCuponPuntosRequest,
  EncargadoProducto,
  PatchCodigoPromocionRequest,
  RecargarCuponRequest,
  RenovarCumpleRequest,
} from '@loopin/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCuponApi } from '@/api/useCuponApi';
import { useEncargadoProductoApi } from '@/api/useEncargadoProductoApi';
import {
  createCumpleanosFromTemplate,
  type CreateCumpleanosCouponInput,
} from '@/features/coupons/createCumpleanosFromTemplate';
import { usePlanEcosystem } from './usePlanEcosystem';

export function useCuponesPromocionales(estado?: number) {
  const api = useCuponApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.cupones.promocionales(estado),
    queryFn: () => api.getCodigosPromocionales(estado),
    staleTime: mobileStaleTime.encargadoCatalogo,
  });
}

export function useCuponesPuntos(estado?: number) {
  const api = useCuponApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.cupones.puntos(estado),
    queryFn: () => api.getCodigosPuntos(estado),
    staleTime: mobileStaleTime.encargadoCatalogo,
  });
}

/** Config cumpleaños: `null` = todavía no configurado (404). */
export function useCumpleEncargado() {
  const api = useCuponApi();

  return useQuery({
    queryKey: mobileQueryKeys.encargado.cupones.cumpleEncargado(),
    queryFn: async () => {
      try {
        const response = await api.getCumpleEncargado();
        return response.data ?? null;
      } catch (error) {
        if (error instanceof ApiDomainError && error.code === 'NOT_FOUND') {
          return null;
        }
        throw error;
      }
    },
    staleTime: mobileStaleTime.encargadoCatalogo,
    retry: (failureCount, error) => {
      if (error instanceof ApiDomainError && error.code === 'NOT_FOUND') return false;
      return failureCount < 2;
    },
  });
}

function useInvalidateCupones() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['mobile', 'encargado', 'cupones', 'promocionales'] });
    queryClient.invalidateQueries({ queryKey: ['mobile', 'encargado', 'cupones', 'puntos'] });
  };
}

function useInvalidateCumpleanos() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.cupones.cumpleEncargado() });
    queryClient.invalidateQueries({ queryKey: mobileQueryKeys.encargado.productos.negocioSucursal() });
  };
}

export function useCreateCuponPromocion() {
  const api = useCuponApi();
  const invalidate = useInvalidateCupones();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: (data: CreateCuponPromocionRequest) => api.createCodigoPromocional(data),
    onSuccess: async () => {
      invalidate();
      await refreshCompliance();
    },
  });
}

export function useCreateCuponPuntos() {
  const api = useCuponApi();
  const invalidate = useInvalidateCupones();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: (data: CreateCuponPuntosRequest) => api.createCodigoPuntos(data),
    onSuccess: async () => {
      invalidate();
      await refreshCompliance();
    },
  });
}

export function useCreateCumpleanosFromTemplate() {
  const cuponApi = useCuponApi();
  const productoApi = useEncargadoProductoApi();
  const invalidateCumple = useInvalidateCumpleanos();
  const invalidateCupones = useInvalidateCupones();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: (input: { template: EncargadoProducto; coupon: CreateCumpleanosCouponInput }) =>
      createCumpleanosFromTemplate({
        productoApi,
        cuponApi,
        template: input.template,
        coupon: input.coupon,
      }),
    onSuccess: async () => {
      invalidateCumple();
      invalidateCupones();
      await refreshCompliance();
    },
  });
}

export function usePatchCuponPromocion() {
  const api = useCuponApi();
  const invalidate = useInvalidateCupones();

  return useMutation({
    mutationFn: ({ codPromId, data }: { codPromId: number; data: PatchCodigoPromocionRequest }) =>
      api.patchCodigoPromocion(codPromId, data),
    onSuccess: () => invalidate(),
  });
}

export function useUpdateEstadoCuponPromocion() {
  const api = useCuponApi();
  const invalidate = useInvalidateCupones();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: ({ codId, nuevoEstado }: { codId: number; nuevoEstado: number }) =>
      api.updateEstadoPromocional(codId, nuevoEstado),
    onSuccess: async () => {
      invalidate();
      await refreshCompliance();
    },
  });
}

export function useUpdateEstadoCuponPuntos() {
  const api = useCuponApi();
  const invalidate = useInvalidateCupones();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: ({ codId, nuevoEstado }: { codId: number; nuevoEstado: number }) =>
      api.updateEstadoPuntos(codId, nuevoEstado),
    onSuccess: async () => {
      invalidate();
      await refreshCompliance();
    },
  });
}

export function useRecargarCuponPromocion() {
  const api = useCuponApi();
  const invalidate = useInvalidateCupones();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: ({ codPromId, data }: { codPromId: number; data: RecargarCuponRequest }) =>
      api.recargarCodigoPromocional(codPromId, data),
    onSuccess: async () => {
      invalidate();
      await refreshCompliance();
    },
  });
}

export function useRecargarCuponPuntos() {
  const api = useCuponApi();
  const invalidate = useInvalidateCupones();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: ({ codPunId, data }: { codPunId: number; data: RecargarCuponRequest }) =>
      api.recargarCodigoPuntos(codPunId, data),
    onSuccess: async () => {
      invalidate();
      await refreshCompliance();
    },
  });
}

export function useRenovarCumple() {
  const api = useCuponApi();
  const invalidateCumple = useInvalidateCumpleanos();
  const invalidateCupones = useInvalidateCupones();
  const { refreshCompliance } = usePlanEcosystem();

  return useMutation({
    mutationFn: (data: RenovarCumpleRequest) => api.renovarCumple(data),
    onSuccess: async () => {
      invalidateCumple();
      invalidateCupones();
      await refreshCompliance();
    },
  });
}
