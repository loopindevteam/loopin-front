"use client";

import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ProductoService } from '../services/producto.service';
import {
    Product,
    ProductoEndpoints,
    ProductoApiResponse,
} from '../types/product';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { STALE_CATALOG } from '@/lib/react-query/queryConfig';
import {
    PaginationParams,
    SortingParams,
    FilterParams,
    TableConfig
} from '../types/common.types';
import { useInitialData } from '@/lib/client/InitialDataContext';
import { useEffectiveListParams } from '@/lib/client/useEffectiveListParams';
import { listParamsMatch } from '@/lib/pagination/cursorUrlPagination';
import { filterApiPageLocal } from '@/lib/pagination/filterApiPageLocal';
import {
    productCategoryField,
    productSearchFields,
} from '@/lib/lists/productListUtils';
import { listTableQueryOptions } from '@/lib/react-query/listTableQueryOptions';
import { encargadoQueryKeys } from '@/lib/react-query/encargadoQueryKeys';

export interface UseProductosSucursalQueryConfig {
    endpoints?: Partial<ProductoEndpoints>;
    initialPageSize?: number;
    enabled?: boolean;
    /** Prefetch RSC — tabla ya procesada para primer render */
    initialServerData?: ProductoApiResponse;
    /** Respuesta cruda del API (sin filtro local) */
    initialApiPage?: ProductoApiResponse;
    initialListParams?: ListSearchParams;
    /** Sincroniza page/search/sort con la URL (encargado /res/productos) */
    syncUrl?: boolean;
}

export interface UseProductosSucursalQueryReturn {
    tableConfig: TableConfig<Product>;
    /** Lista completa de la sucursal sin paginar (p. ej. para cruzar por `pro_tip_id`). */
    allProductos: Product[];
    setLimite: (limite: number) => void;
    goNext: (siguienteCursor: number) => void;
    goPrev: () => void;
    setSorting: (sorting: SortingParams) => void;
    setFilters: (filters: FilterParams) => void;
    setSearch: (search: string) => void;
    refresh: () => Promise<void>;
    getProductoById: (id: number) => Product | undefined;
    productosTotales: number;
    setCategory: (categoryId: number | null) => void;
    setSucursalFilter: (sucursalId: number | null) => void;
    isRefreshing: boolean;
}

/**
 * Tabla de productos de la sucursal del encargado (`mode: 'sucursal'` del `useProductos`
 * original). Soporta dos formas de uso: con `syncUrl` (página `/res/productos`, filtra vía
 * `filterApiPageLocal` sobre `apiPage`) y sin ella (p. ej. `CuponTable`, que solo lee
 * `tableConfig` para el selector de productos — pagina localmente con `paginationState`).
 */
export const useProductosSucursalQuery = (
    config: UseProductosSucursalQueryConfig = {}
): UseProductosSucursalQueryReturn => {
    const {
        endpoints,
        initialPageSize = 10,
        enabled = true,
        initialServerData,
        initialApiPage: initialApiPageProp,
        initialListParams,
        syncUrl: syncUrlProp,
    } = config;

    const syncUrl = syncUrlProp ?? Boolean(initialListParams);
    const urlState = useEffectiveListParams(
        syncUrl
            ? {
                  limite: initialListParams?.limite ?? initialPageSize,
                  maxLimite: 100,
                  serverListParams: initialListParams,
              }
            : { enabled: false }
    );

    const effectiveListParams = syncUrl ? urlState.effectiveListParams : null;

    const clientInitial = useInitialData();
    const resolvedInitialServerData =
        initialServerData ?? clientInitial?.productosEncargado;

    const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;
    const productoService = useMemo(
        () => new ProductoService(URI_API, endpoints),
        [URI_API, endpoints]
    );

    const [paginationState, setPaginationState] = useState<PaginationParams>({
        page: 1,
        limit: initialListParams?.limite ?? initialPageSize,
    });

    const listParams = syncUrl ? urlState.listParams : null;
    const pagination: PaginationParams = useMemo(
        () =>
            effectiveListParams
                ? {
                      page: 1,
                      limit: effectiveListParams.limite,
                  }
                : paginationState,
        [effectiveListParams, paginationState]
    );

    const [sorting, setSorting] = useState<SortingParams>(() => {
        const sortKey = listParams?.sort ?? initialListParams?.sort;
        const order = listParams?.order ?? initialListParams?.order;
        if (sortKey) {
            return { sortBy: sortKey, sortOrder: order };
        }
        return {};
    });

    const [filtersState, setFiltersState] = useState<FilterParams>({
        categoria: initialListParams?.categoria,
        search: listParams?.search ?? initialListParams?.search,
    });
    const filters: FilterParams = useMemo(
        () => {
            const urlCategoria = effectiveListParams?.categoria;
            return effectiveListParams
                ? {
                      ...filtersState,
                      search: effectiveListParams.search,
                      categoria: urlCategoria ?? filtersState.categoria,
                  }
                : filtersState;
        },
        [effectiveListParams, filtersState]
    );
    const [isRefreshing, setIsRefreshing] = useState(false);

    const {
        data: apiPage,
        isLoading,
        error,
        refetch: refetchLegacy,
    } = useQuery({
        queryKey: [...encargadoQueryKeys.productosSucursal],
        queryFn: () => productoService.getProductosNegocioSucursal(),
        enabled,
        ...listTableQueryOptions,
        staleTime: STALE_CATALOG,
        initialData:
            syncUrl &&
            initialApiPageProp &&
            initialListParams &&
            effectiveListParams &&
            listParamsMatch(effectiveListParams, initialListParams)
                ? initialApiPageProp
                : resolvedInitialServerData && !syncUrl
                  ? resolvedInitialServerData
                  : undefined,
    });

    const serverData = useMemo(() => apiPage?.productos ?? [], [apiPage]);

    const normalizeText = useCallback((text: string): string => {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\w\s]/g, '')
            .trim();
    }, []);

    const applySorting = useCallback((data: Product[], sortingParams: SortingParams): Product[] => {
        if (!sortingParams.sortBy || !sortingParams.sortOrder) return data;

        return data.toSorted((a, b) => {
            const aValue = a[sortingParams.sortBy as keyof Product];
            const bValue = b[sortingParams.sortBy as keyof Product];

            if (aValue === bValue) return 0;
            if (!aValue || !bValue) return 0;

            const comparison = aValue < bValue ? -1 : 1;
            return sortingParams.sortOrder === 'desc' ? -comparison : comparison;
        });
    }, []);

    const applySearch = useCallback((data: Product[], searchTerm: string): Product[] => {
        if (!searchTerm.trim()) return data;

        const normalizedSearch = normalizeText(searchTerm);

        return data.filter(product => {
            const normalizedProductName = normalizeText(product.pro_nom);
            return normalizedProductName.includes(normalizedSearch);
        });
    }, [normalizeText]);

    const applyFilters = useCallback((data: Product[], filterParams: FilterParams): Product[] => {
        let filteredData = data;

        if (filterParams.categoria) {
            filteredData = filteredData.filter(
                (product) =>
                    product.cat_tip_id === filterParams.categoria ||
                    product.rub_id === filterParams.categoria
            );
        }

        return filteredData;
    }, []);

    const applyPagination = useCallback((data: Product[], paginationParams: PaginationParams): Product[] => {
        const startIndex = (paginationParams.page - 1) * paginationParams.limit;
        const endIndex = startIndex + paginationParams.limit;
        return data.slice(startIndex, endIndex);
    }, []);

    const getProductoById = useCallback((id: number): Product | undefined => {
        return serverData.find(product => product.pro_id === id);
    }, [serverData]);

    const processedData = useMemo(() => {
        if (syncUrl && effectiveListParams) {
            const { data, paginacion } = filterApiPageLocal({
                items: apiPage?.productos ?? [],
                params: {
                    limite: effectiveListParams.limite,
                    cursor: effectiveListParams.cursor,
                    search: filters.search ?? '',
                    categoria:
                        typeof filters.categoria === 'number'
                            ? filters.categoria
                            : undefined,
                    sort: sorting.sortBy,
                    order: sorting.sortOrder ?? effectiveListParams.order ?? 'asc',
                },
                apiPag: apiPage?.paginacion,
                filterOptions: {
                    searchFields: productSearchFields,
                    categoryField: productCategoryField,
                },
            });
            return { data, paginacion };
        }

        const searchedData = applySearch(serverData, filters.search || '');
        const filteredData = applyFilters(searchedData, filters);
        const sortedData = applySorting(filteredData, sorting);
        const total = sortedData.length;

        const paginatedData = applyPagination(sortedData, pagination);

        return {
            data: paginatedData,
            paginacion: {
                limite: pagination.limit,
                hay_mas: pagination.page * pagination.limit < total,
                siguiente_cursor:
                    pagination.page * pagination.limit < total
                        ? pagination.page * pagination.limit
                        : null,
                total,
                count: paginatedData.length,
            },
        };
    }, [
        syncUrl,
        effectiveListParams,
        apiPage,
        filters,
        sorting,
        serverData,
        applySearch,
        applyFilters,
        applySorting,
        applyPagination,
        pagination,
    ]);

    const tableConfig: TableConfig<Product> = useMemo(() => {
        const useSsrFallback =
            syncUrl &&
            isLoading &&
            !apiPage &&
            initialServerData &&
            initialListParams &&
            effectiveListParams &&
            listParamsMatch(effectiveListParams, initialListParams);
        const data = useSsrFallback
            ? (initialServerData!.productos ?? [])
            : processedData.data;
        const pag = useSsrFallback
            ? {
                  limite: initialServerData!.paginacion?.limite ?? pagination.limit,
                  hay_mas: initialServerData!.paginacion?.hay_mas ?? false,
                  siguiente_cursor:
                      initialServerData!.paginacion?.siguiente_cursor ?? null,
                  total: initialServerData!.paginacion?.total ?? data.length,
                  count: data.length,
              }
            : processedData.paginacion;

        return {
            data,
            loading: (isLoading && !apiPage) || isRefreshing,
            error: error?.message || null,
            pagination: {
                limite: pag.limite,
                hay_mas: pag.hay_mas,
                siguiente_cursor: pag.siguiente_cursor,
                canGoBack: syncUrl ? urlState.canGoBack : false,
                count: pag.count,
                total: pag.total,
            },
            sorting,
            filters,
        };
    }, [
        syncUrl,
        isLoading,
        apiPage,
        initialServerData,
        initialListParams,
        effectiveListParams,
        processedData,
        isRefreshing,
        error,
        pagination,
        sorting,
        filters,
        urlState.canGoBack,
    ]);

    const setCategory = useCallback((categoryId: number | null) => {
        if (syncUrl) {
            urlState.setCategoria(categoryId);
            return;
        }
        if (!categoryId) {
            setFiltersState(prev => ({ ...prev, categoria: undefined }));
        } else {
            setFiltersState(prev => ({ ...prev, categoria: categoryId }));
        }
        setPaginationState(prev => ({ ...prev, page: 1 }));
    }, [syncUrl, urlState]);

    const setLimite = useCallback(
        (limite: number) => {
            if (syncUrl) urlState.setLimite(limite);
            else setPaginationState((prev) => ({ ...prev, limit: limite, page: 1 }));
        },
        [syncUrl, urlState]
    );

    const goNext = useCallback(
        (siguienteCursor: number) => {
            if (syncUrl) urlState.goNext(siguienteCursor);
        },
        [syncUrl, urlState]
    );

    const goPrev = useCallback(() => {
        if (syncUrl) urlState.goPrev();
    }, [syncUrl, urlState]);

    const setSortingCallback = useCallback(
        (newSorting: SortingParams) => {
            setSorting(newSorting);
            if (syncUrl) {
                urlState.setSorting(newSorting.sortBy, newSorting.sortOrder ?? 'asc');
            } else {
                setPaginationState(prev => ({ ...prev, page: 1 }));
            }
        },
        [syncUrl, urlState]
    );

    const setFiltersCallback = useCallback((newFilters: FilterParams) => {
        setFiltersState(newFilters);
        if (!syncUrl) setPaginationState(prev => ({ ...prev, page: 1 }));
    }, [syncUrl]);

    const setSearch = useCallback(
        (search: string) => {
            if (syncUrl) urlState.setSearch(search);
            else {
                setFiltersState(prev => ({ ...prev, search }));
                setPaginationState(prev => ({ ...prev, page: 1 }));
            }
        },
        [syncUrl, urlState]
    );

    const setSucursalFilter = useCallback((sucursalId: number | null) => {
        setFiltersState(prev => {
            const next = { ...prev };
            if (sucursalId === null) {
                delete next.sucursalId;
            } else {
                next.sucursalId = sucursalId;
            }
            return next;
        });
        if (syncUrl) urlState.replaceParams({ cursor: null });
        else setPaginationState(prev => ({ ...prev, page: 1 }));
    }, [syncUrl, urlState]);

    const refresh = useCallback(async () => {
        setIsRefreshing(true);
        try {
            // Sin throwOnError, refetch resuelve aunque falle y el "Refrescar"
            // de la tabla confirmaría una recarga que no pasó.
            await refetchLegacy({ throwOnError: true });
        } finally {
            setIsRefreshing(false);
        }
    }, [refetchLegacy]);

    const productosTotales = useMemo(
        () => tableConfig.pagination.total ?? tableConfig.pagination.count,
        [tableConfig.pagination.total, tableConfig.pagination.count]
    );

    return {
        tableConfig,
        allProductos: serverData,
        setLimite,
        goNext,
        goPrev,
        setSorting: setSortingCallback,
        setFilters: setFiltersCallback,
        setSearch,
        refresh,
        getProductoById,
        productosTotales,
        setCategory,
        setSucursalFilter,
        isRefreshing,
    };
};
