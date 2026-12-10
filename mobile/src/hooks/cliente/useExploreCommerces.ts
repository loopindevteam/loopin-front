// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (C-09).
import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { useCommerceApi } from '@/api/useCommerceApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  filterCommerces,
  mapPublicSucursales,
  mapRubros,
  type CommerceScopeFilter,
} from '@/features/commerce/commerceMapper';
import { useDebouncedValue } from '@/hooks/useDebouncedValue';
import { useClienteCredentials } from './useClienteCredentials';

export function useExploreCommerces(initialScope: CommerceScopeFilter = 'all') {
  const api = useCommerceApi();
  const { status } = useMobileAuthSession();
  const credentials = useClienteCredentials();
  const [search, setSearch] = useState('');
  const [selectedRubroId, setSelectedRubroId] = useState<number | null>(null);
  const [selectedScope, setSelectedScope] = useState<CommerceScopeFilter>(initialScope);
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
  const adheredCommerceIds = useMemo(
    () =>
      new Set(
        credentials.credentials
          .filter((credential) => credential.isActive)
          .map((credential) => `${credential.negocioId}:${credential.sucursalId}`)
      ),
    [credentials.credentials]
  );

  const filteredCommerces = useMemo(
    () =>
      filterCommerces(commerces, {
        search: debouncedSearch,
        rubroId: selectedRubroId,
        scope: selectedScope,
        adheredCommerceIds,
      }),
    [commerces, debouncedSearch, selectedRubroId, selectedScope, adheredCommerceIds]
  );

  const error = commercesQuery.error ?? rubrosQuery.error;

  return {
    search,
    setSearch,
    selectedRubroId,
    setSelectedRubroId,
    selectedScope,
    setSelectedScope,
    rubros: rubrosQuery.data ?? [],
    commerces,
    filteredCommerces,
    totalCommerces: commerces.length,
    adheredCommerceIds,
    adheredCount: adheredCommerceIds.size,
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
