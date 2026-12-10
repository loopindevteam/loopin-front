// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-02, C-09).
import { useMemo } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useCommerceApi } from '@/api/useCommerceApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  mapSucursalProducts,
  mapSucursalPromotions,
  type ProductListItemViewModel,
  type PromotionListItemViewModel,
} from '@/features/commerce/commerceDetailMapper';

export const HOME_PRODUCTS_PAGE_SIZE = 20;
const HOME_PROMOTIONS_LIMIT = 20;
/** Cap for the secondary “easy redeem” rail built from already-loaded products. */
const EASY_REDEEM_LIMIT = 12;

type UseHomeCatalogParams = {
  /** When set, products/promotions are scoped to that branch. Otherwise global feeds. */
  selectedNegocioId?: number | null;
  selectedSucursalId?: number | null;
};

/**
 * Home catalog: global paginated products when no commerce is selected;
 * branch catalog when the hero has an explicit selection.
 */
export function useHomeCatalog({
  selectedNegocioId = null,
  selectedSucursalId = null,
}: UseHomeCatalogParams = {}) {
  const api = useCommerceApi();
  const { status } = useMobileAuthSession();
  const enabled = status === 'cliente';
  const scoped =
    enabled &&
    selectedNegocioId != null &&
    selectedSucursalId != null &&
    selectedNegocioId > 0 &&
    selectedSucursalId > 0;

  const globalProductsQuery = useInfiniteQuery({
    queryKey: mobileQueryKeys.commerce.publicProducts(HOME_PRODUCTS_PAGE_SIZE),
    queryFn: ({ pageParam }) =>
      api.getPublicProducts({
        limite: HOME_PRODUCTS_PAGE_SIZE,
        cursor: pageParam,
      }),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => {
      const meta = lastPage.paginacion;
      if (!meta.hay_mas) return undefined;
      return meta.siguiente_cursor ?? undefined;
    },
    enabled: enabled && !scoped,
    staleTime: mobileStaleTime.publicProducts,
  });

  const branchProductsQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.products(`${selectedNegocioId}:${selectedSucursalId}`),
    queryFn: () => api.getPublicProductsBySucursal(selectedNegocioId!, selectedSucursalId!),
    enabled: scoped,
    staleTime: mobileStaleTime.publicProducts,
    select: mapSucursalProducts,
  });

  const globalPromotionsQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.publicPromotions(HOME_PROMOTIONS_LIMIT),
    queryFn: () => api.getPublicPromotions(HOME_PROMOTIONS_LIMIT),
    enabled: enabled && !scoped,
    staleTime: mobileStaleTime.publicPromotions,
    select: mapSucursalPromotions,
  });

  const branchPromotionsQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.promotions(`${selectedNegocioId}:${selectedSucursalId}`),
    queryFn: () => api.getPublicPromotionsBySucursal(selectedNegocioId!, selectedSucursalId!),
    enabled: scoped,
    staleTime: mobileStaleTime.publicPromotions,
    select: mapSucursalPromotions,
  });

  const products = useMemo((): ProductListItemViewModel[] => {
    if (scoped) return branchProductsQuery.data?.products ?? [];
    const pages = globalProductsQuery.data?.pages ?? [];
    return pages.flatMap((page) => mapSucursalProducts(page).products);
  }, [branchProductsQuery.data?.products, globalProductsQuery.data?.pages, scoped]);

  const easyRedeemProducts = useMemo((): ProductListItemViewModel[] => {
    if (products.length === 0) return [];
    return [...products]
      .sort((a, b) => a.points - b.points || a.name.localeCompare(b.name, 'es'))
      .slice(0, EASY_REDEEM_LIMIT);
  }, [products]);

  const promotions = useMemo((): PromotionListItemViewModel[] => {
    if (scoped) return branchPromotionsQuery.data?.promotions ?? [];
    return globalPromotionsQuery.data?.promotions ?? [];
  }, [branchPromotionsQuery.data?.promotions, globalPromotionsQuery.data?.promotions, scoped]);

  const isProductsLoading = scoped
    ? branchProductsQuery.isLoading && !branchProductsQuery.data
    : globalProductsQuery.isLoading && !globalProductsQuery.data;

  const isPromotionsLoading = scoped
    ? branchPromotionsQuery.isLoading && !branchPromotionsQuery.data
    : globalPromotionsQuery.isLoading && !globalPromotionsQuery.data;

  const productsError =
    scoped ? branchProductsQuery.error : globalProductsQuery.error;
  const promotionsError =
    scoped ? branchPromotionsQuery.error : globalPromotionsQuery.error;

  return {
    products,
    easyRedeemProducts,
    promotions,
    isScopedToCommerce: scoped,
    isProductsLoading,
    isPromotionsLoading,
    productsErrorMessage:
      !isProductsLoading && products.length === 0 ? errorToMessage(productsError) : null,
    promotionsErrorMessage:
      !isPromotionsLoading && promotions.length === 0 ? errorToMessage(promotionsError) : null,
    hasNextProducts: scoped ? false : Boolean(globalProductsQuery.hasNextPage),
    isFetchingNextProducts: scoped ? false : globalProductsQuery.isFetchingNextPage,
    fetchNextProducts: async () => {
      if (scoped || !globalProductsQuery.hasNextPage || globalProductsQuery.isFetchingNextPage) {
        return;
      }
      await globalProductsQuery.fetchNextPage();
    },
    isInitialLoading: isProductsLoading || isPromotionsLoading,
    isRefreshing:
      globalProductsQuery.isRefetching ||
      branchProductsQuery.isRefetching ||
      globalPromotionsQuery.isRefetching ||
      branchPromotionsQuery.isRefetching,
    hasCachedData: Boolean(
      globalProductsQuery.data ||
        branchProductsQuery.data ||
        globalPromotionsQuery.data ||
        branchPromotionsQuery.data
    ),
    refetch: async () => {
      await Promise.all([
        scoped ? branchProductsQuery.refetch() : globalProductsQuery.refetch(),
        scoped ? branchPromotionsQuery.refetch() : globalPromotionsQuery.refetch(),
      ]);
    },
  };
}

function errorToMessage(error: unknown) {
  if (!error) return null;
  return error instanceof Error ? error.message : 'No se pudo cargar esta sección.';
}
