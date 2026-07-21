import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useCommerceApi } from '@/api/useCommerceApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  mapSucursalProducts,
  mapSucursalPromotions,
  type ProductListItemViewModel,
  type PromotionListItemViewModel,
} from '@/features/commerce/commerceDetailMapper';
import { useCommerceDetail } from './useCommerceDetail';

const HOME_FEED_LIMIT = 20;
const HOME_DISPLAY_LIMIT = 8;

type UseHomeCatalogParams = {
  fallbackNegocioId?: number;
  fallbackSucursalId?: number;
};

/**
 * Home catalog: prefer global public feeds, fall back to first explore commerce detail.
 */
export function useHomeCatalog({
  fallbackNegocioId = 0,
  fallbackSucursalId = 0,
}: UseHomeCatalogParams = {}) {
  const api = useCommerceApi();
  const { status } = useMobileAuthSession();
  const enabled = status === 'cliente';

  const productsQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.publicProducts(HOME_FEED_LIMIT),
    queryFn: () => api.getPublicProducts(HOME_FEED_LIMIT),
    enabled,
    staleTime: mobileStaleTime.publicProducts,
    select: mapSucursalProducts,
  });

  const promotionsQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.publicPromotions(HOME_FEED_LIMIT),
    queryFn: () => api.getPublicPromotions(HOME_FEED_LIMIT),
    enabled,
    staleTime: mobileStaleTime.publicPromotions,
    select: mapSucursalPromotions,
  });

  const publicProducts = productsQuery.data?.products ?? [];
  const publicPromotions = promotionsQuery.data?.promotions ?? [];
  const hasFallbackIds = fallbackNegocioId > 0 && fallbackSucursalId > 0;

  const needProductFallback =
    enabled && !productsQuery.isLoading && publicProducts.length === 0 && hasFallbackIds;
  const needPromoFallback =
    enabled && !promotionsQuery.isLoading && publicPromotions.length === 0 && hasFallbackIds;
  const useFallback = needProductFallback || needPromoFallback;

  const detailFallback = useCommerceDetail({
    negocioId: useFallback ? fallbackNegocioId : 0,
    sucursalId: useFallback ? fallbackSucursalId : 0,
  });

  const products = useMemo((): ProductListItemViewModel[] => {
    if (publicProducts.length > 0) return publicProducts.slice(0, HOME_DISPLAY_LIMIT);
    return detailFallback.products.slice(0, HOME_DISPLAY_LIMIT);
  }, [detailFallback.products, publicProducts]);

  const promotions = useMemo((): PromotionListItemViewModel[] => {
    if (publicPromotions.length > 0) return publicPromotions.slice(0, HOME_DISPLAY_LIMIT);
    return detailFallback.promotions.slice(0, HOME_DISPLAY_LIMIT);
  }, [detailFallback.promotions, publicPromotions]);

  const isProductsQueryLoading = productsQuery.isLoading && !productsQuery.data;
  const isPromotionsQueryLoading = promotionsQuery.isLoading && !promotionsQuery.data;
  const isProductsLoading =
    isProductsQueryLoading ||
    (needProductFallback && detailFallback.isProductsLoading && products.length === 0);
  const isPromotionsLoading =
    isPromotionsQueryLoading ||
    (needPromoFallback && detailFallback.isPromotionsLoading && promotions.length === 0);

  return {
    products,
    promotions,
    isProductsLoading,
    isPromotionsLoading,
    productsErrorMessage:
      !isProductsLoading && products.length === 0
        ? errorToMessage(productsQuery.error) ??
          (needProductFallback ? detailFallback.productsErrorMessage : null)
        : null,
    promotionsErrorMessage:
      !isPromotionsLoading && promotions.length === 0
        ? errorToMessage(promotionsQuery.error) ??
          (needPromoFallback ? detailFallback.promotionsErrorMessage : null)
        : null,
    isInitialLoading: isProductsLoading || isPromotionsLoading,
    isRefreshing:
      productsQuery.isRefetching ||
      promotionsQuery.isRefetching ||
      detailFallback.isRefreshing,
    hasCachedData: Boolean(
      productsQuery.data || promotionsQuery.data || detailFallback.hasCachedData
    ),
    refetch: async () => {
      await Promise.all([
        productsQuery.refetch(),
        promotionsQuery.refetch(),
        useFallback ? detailFallback.refetch() : Promise.resolve(),
      ]);
    },
  };
}

function errorToMessage(error: unknown) {
  if (!error) return null;
  return error instanceof Error ? error.message : 'No se pudo cargar esta sección.';
}
