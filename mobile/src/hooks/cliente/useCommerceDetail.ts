// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-09).
import { useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import type { PublicSucursalesResponse } from '@loopin/api-contracts';
import { useCommerceApi } from '@/api/useCommerceApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  mapPublicSucursales,
  type CommerceListItemViewModel,
} from '@/features/commerce/commerceMapper';
import {
  mapSucursalProducts,
  mapSucursalPromotions,
} from '@/features/commerce/commerceDetailMapper';

type UseCommerceDetailParams = {
  negocioId: number;
  sucursalId: number;
};

export function useCommerceDetail({ negocioId, sucursalId }: UseCommerceDetailParams) {
  const api = useCommerceApi();
  const queryClient = useQueryClient();
  const { status } = useMobileAuthSession();
  const enabled = status === 'cliente' && negocioId > 0 && sucursalId > 0;

  const cachedCommerce = useMemo(
    () => findCachedCommerce(queryClient.getQueryData(mobileQueryKeys.commerce.list()), {
      negocioId,
      sucursalId,
    }),
    [negocioId, queryClient, sucursalId]
  );

  const productsQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.products(`${negocioId}:${sucursalId}`),
    queryFn: () => api.getPublicProductsBySucursal(negocioId, sucursalId),
    enabled,
    staleTime: mobileStaleTime.publicProducts,
    select: mapSucursalProducts,
  });

  const promotionsQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.promotions(`${negocioId}:${sucursalId}`),
    queryFn: () => api.getPublicPromotionsBySucursal(negocioId, sucursalId),
    enabled,
    staleTime: mobileStaleTime.publicPromotions,
    select: mapSucursalPromotions,
  });

  const isProductsLoading = productsQuery.isLoading && !productsQuery.data;
  const isPromotionsLoading = promotionsQuery.isLoading && !promotionsQuery.data;

  return {
    commerce: cachedCommerce,
    products: productsQuery.data?.products ?? [],
    promotions: promotionsQuery.data?.promotions ?? [],
    productsErrorMessage: errorToMessage(productsQuery.error),
    promotionsErrorMessage: errorToMessage(promotionsQuery.error),
    isProductsLoading,
    isPromotionsLoading,
    isInitialLoading: isProductsLoading || isPromotionsLoading,
    isRefreshing: productsQuery.isRefetching || promotionsQuery.isRefetching,
    hasCachedData: Boolean(productsQuery.data || promotionsQuery.data || cachedCommerce),
    refetch: async () => {
      await Promise.all([productsQuery.refetch(), promotionsQuery.refetch()]);
    },
  };
}

export async function prefetchCommerceDetail(
  queryClient: ReturnType<typeof useQueryClient>,
  api: ReturnType<typeof useCommerceApi>,
  params: UseCommerceDetailParams
) {
  await Promise.allSettled([
    queryClient.prefetchQuery({
      queryKey: mobileQueryKeys.commerce.products(`${params.negocioId}:${params.sucursalId}`),
      queryFn: () => api.getPublicProductsBySucursal(params.negocioId, params.sucursalId),
      staleTime: mobileStaleTime.publicProducts,
    }),
    queryClient.prefetchQuery({
      queryKey: mobileQueryKeys.commerce.promotions(`${params.negocioId}:${params.sucursalId}`),
      queryFn: () => api.getPublicPromotionsBySucursal(params.negocioId, params.sucursalId),
      staleTime: mobileStaleTime.publicPromotions,
    }),
  ]);
}

function findCachedCommerce(
  response: PublicSucursalesResponse | undefined,
  params: UseCommerceDetailParams
): CommerceListItemViewModel | null {
  if (!response) return null;

  return (
    mapPublicSucursales(response).commerces.find(
      (commerce) =>
        commerce.negocioId === params.negocioId &&
        commerce.sucursalId === params.sucursalId
    ) ?? null
  );
}

function errorToMessage(error: unknown) {
  if (!error) return null;
  return error instanceof Error ? error.message : 'No se pudo cargar esta sección.';
}
