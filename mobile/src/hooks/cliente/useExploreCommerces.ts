import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useCommerceApi } from '@/api/useCommerceApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  filterCommerces,
  mapPublicSucursales,
  mapRubros,
} from '@/features/commerce/commerceMapper';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';

export function useExploreCommerces() {
  const api = useCommerceApi();
  const { status } = useMobileAuthSession();
  const [search, setSearch] = useState('');
  const [selectedRubroId, setSelectedRubroId] = useState<number | null>(null);
  const debouncedSearch = useDebouncedValue(search, 250);
  const enabled = status === 'cliente';

  const commercesQuery = useQuery({
    queryKey: mobileQueryKeys.commerce.list(),
    queryFn: () => api.getPublicSucursales(),
    enabled,
    staleTime: mobileStaleTime.commerceList,
    select: mapPublicSucursales,
  });

  const rubrosQuery = useQuery({
    queryKey: mobileQueryKeys.lookups.rubros(),
    queryFn: () => api.getRubros(),
    enabled,
    staleTime: mobileStaleTime.lookups,
    select: mapRubros,
  });

  const commerces = commercesQuery.data?.commerces ?? [];
  const filteredCommerces = useMemo(
    () =>
      filterCommerces(commerces, {
        search: debouncedSearch,
        rubroId: selectedRubroId,
      }),
    [commerces, debouncedSearch, selectedRubroId]
  );

  const error = commercesQuery.error ?? rubrosQuery.error;

  return {
    search,
    setSearch,
    selectedRubroId,
    setSelectedRubroId,
    rubros: rubrosQuery.data ?? [],
    commerces,
    filteredCommerces,
    totalCommerces: commerces.length,
    isInitialLoading: commercesQuery.isLoading && !commercesQuery.data,
    isRefreshing: commercesQuery.isRefetching || rubrosQuery.isRefetching,
    hasCachedData: Boolean(commercesQuery.data),
    isEmpty: Boolean(commercesQuery.data) && commerces.length === 0,
    isFilteredEmpty: Boolean(commercesQuery.data) && commerces.length > 0 && filteredCommerces.length === 0,
    errorMessage:
      error instanceof Error
        ? error.message
        : error
          ? 'No se pudieron cargar los comercios.'
          : null,
    refetch: async () => {
      await Promise.all([commercesQuery.refetch(), rubrosQuery.refetch()]);
    },
  };
}
