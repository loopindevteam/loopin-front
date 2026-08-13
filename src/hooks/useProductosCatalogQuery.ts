"use client";

import { useCallback, useMemo, useState } from 'react';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { ProductoService } from '../services/producto.service';
import {
    Product,
    ProductoEndpoints,
    ProductoApiResponse,
} from '../types/product';
import { STALE_CATALOG } from '@/lib/react-query/queryConfig';
import {
    PaginationParams,
    SortingParams,
    FilterParams,
    TableConfig
} from '../types/common.types';
import { useInitialData } from '@/lib/client/InitialDataContext';

/** Tamaño de página pedido en GET `/productos` (backend: default 50, máx. 100). Debe alinearse con la UI del catálogo. */
export const CATALOG_LIMITE = 20;

export interface UseProductosCatalogQueryConfig {
    endpoints?: Partial<ProductoEndpoints>;
    initialPageSize?: number;
    mode: 'general' | 'by_sucursal_id';
    sucursalId?: number;
    negocioId?: number;
    enabled?: boolean;
    initialServerData?: ProductoApiResponse;
    controlledSearch?: string;
    controlledCategory?: number | null;
}

export interface UseProductosCatalogQueryReturn {
    tableConfig: TableConfig<Product>;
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
    /** Solo `mode === 'general'` (catálogo con cursor). */
    hasNextCatalogPage: boolean;
    fetchNextCatalogPage: () => Promise<unknown>;
    isFetchingNextCatalogPage: boolean;
    /** `paginacion.total` de la primera respuesta si el backend lo envía; solo modo general. */
    catalogTotalCount: number | undefined;
    /** Eco de `paginacion.limite` (o `CATALOG_LIMITE`); mismo paso que «Ver más» / primera página. */
    catalogLimite: number;
}

/**
 * Catálogo de productos sin `syncUrl`: `mode: 'general'` (infinite query con cursor, usada por
 * el catálogo del cliente) y `mode: 'by_sucursal_id'` (trae todo y filtra por sucursal/negocio en
 * el cliente). Ninguno de los dos pagina localmente — "ver más" lo maneja `useProductsCatalog`
 * por fuera con `visibleCountBase` sobre `tableConfig.data` ya completo.
 */
export const useProductosCatalogQuery = (
    config: UseProductosCatalogQueryConfig
): UseProductosCatalogQueryReturn => {
    const {
        endpoints,
        initialPageSize = 10,
        mode,
        enabled = true,
        initialServerData,
        sucursalId,
        negocioId,
        controlledSearch,
        controlledCategory,
    } = config;

    const clientInitial = useInitialData();
    const resolvedInitialServerData =
        initialServerData ??
        (mode === 'general'
            ? clientInitial?.productosGeneral
            : clientInitial?.productosSucursal);

    const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;
    const productoService = useMemo(
        () => new ProductoService(URI_API, endpoints),
        [URI_API, endpoints]
    );

    const [paginationState, setPaginationState] = useState<PaginationParams>({
        page: 1,
        limit: initialPageSize,
    });

    const [sorting, setSorting] = useState<SortingParams>({});
    const [filtersState, setFiltersState] = useState<FilterParams>({});
    const filters: FilterParams = useMemo(
        () => ({
            ...filtersState,
            ...(controlledSearch !== undefined ? { search: controlledSearch } : {}),
            ...(controlledCategory !== undefined
                ? { categoria: controlledCategory ?? undefined }
                : {}),
        }),
        [filtersState, controlledSearch, controlledCategory]
    );
    const [isRefreshing, setIsRefreshing] = useState(false);

    const {
        data: catalogData,
        isLoading: catalogLoading,
        error: catalogError,
        refetch: refetchCatalog,
        hasNextPage: catalogHasNextPage,
        fetchNextPage: fetchNextCatalogPageRaw,
        isFetchingNextPage: catalogIsFetchingNextPage,
    } = useInfiniteQuery({
        queryKey: ['productos', 'general', 'cursor'],
        queryFn: ({ pageParam }) =>
            productoService.getProductos({
                cursor: pageParam ?? undefined,
                limite: CATALOG_LIMITE,
            }),
        initialPageParam: undefined as number | undefined,
        getNextPageParam: (lastPage) => {
            const p = lastPage.paginacion;
            if (!p?.hay_mas) return undefined;
            return p.siguiente_cursor ?? undefined;
        },
        enabled: enabled && mode === 'general',
        staleTime: STALE_CATALOG,
        initialData: resolvedInitialServerData
            ? {
                  pages: [resolvedInitialServerData],
                  pageParams: [undefined],
              }
            : undefined,
    });

    const {
        data: apiPage,
        isLoading: legacyLoading,
        error: legacyError,
        refetch: refetchLegacy,
    } = useQuery({
        queryKey: ['productos', mode, negocioId, sucursalId],
        queryFn: async () => {
            if (negocioId && sucursalId) {
                const all = await productoService.fetchAllProductos(100);
                return {
                    productos: all.filter(
                        (p) => p.neg_id === negocioId && p.suc_id === sucursalId
                    ),
                    mensaje: '',
                };
            }
            return productoService.getProductos({ limite: CATALOG_LIMITE });
        },
        enabled: enabled && mode === 'by_sucursal_id',
        staleTime: STALE_CATALOG,
        initialData:
            resolvedInitialServerData ?? undefined,
    });

    const isLoading = mode === 'general' ? catalogLoading : legacyLoading;
    const error = mode === 'general' ? catalogError : legacyError;

    const serverData = useMemo(() => {
        if (mode === 'general') {
            return catalogData?.pages.flatMap((p) => p.productos) ?? [];
        }
        return apiPage?.productos ?? [];
    }, [mode, catalogData, apiPage]);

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

    const getProductoById = useCallback((id: number): Product | undefined => {
        return serverData.find(product => product.pro_id === id);
    }, [serverData]);

    const processedData = useMemo(() => {
        const searchedData = applySearch(serverData, filters.search || '');
        const filteredData = applyFilters(searchedData, filters);
        const sortedData = applySorting(filteredData, sorting);
        const total = sortedData.length;

        // 'general' pagina por cursor contra el backend (useInfiniteQuery arriba) y
        // 'by_sucursal_id' ya trae todo el catálogo de esa sucursal de una vez
        // (fetchAllProductos) - en ambos casos serverData ya tiene todo lo relevante y
        // "ver más" lo revela vía visibleCountBase en useProductsCatalog. No se pagina
        // acá con pagination.page/limit.
        return {
            data: sortedData,
            paginacion: {
                limite: paginationState.limit,
                hay_mas: false,
                siguiente_cursor: null,
                total,
                count: sortedData.length,
            },
        };
    }, [
        filters,
        sorting,
        serverData,
        applySearch,
        applyFilters,
        applySorting,
        paginationState.limit,
    ]);

    const tableConfig: TableConfig<Product> = useMemo(() => ({
        data: processedData.data,
        loading: (isLoading && !apiPage) || isRefreshing,
        error: error?.message || null,
        pagination: {
            limite: processedData.paginacion.limite,
            hay_mas: processedData.paginacion.hay_mas,
            siguiente_cursor: processedData.paginacion.siguiente_cursor,
            canGoBack: false,
            count: processedData.paginacion.count,
            total: processedData.paginacion.total,
        },
        sorting,
        filters,
    }), [processedData, isLoading, apiPage, isRefreshing, error, sorting, filters]);

    const setCategory = useCallback((categoryId: number | null) => {
        setFiltersState(prev => ({ ...prev, categoria: categoryId ?? undefined }));
        setPaginationState(prev => ({ ...prev, page: 1 }));
    }, []);

    const setLimite = useCallback((limite: number) => {
        setPaginationState((prev) => ({ ...prev, limit: limite, page: 1 }));
    }, []);

    const goNext = useCallback((_siguienteCursor: number) => {
        /* noop — el catálogo pagina con fetchNextCatalogPage, no con cursor de tabla */
    }, []);

    const goPrev = useCallback(() => {
        /* noop — ídem goNext */
    }, []);

    const setSortingCallback = useCallback((newSorting: SortingParams) => {
        setSorting(newSorting);
        setPaginationState(prev => ({ ...prev, page: 1 }));
    }, []);

    const setFiltersCallback = useCallback((newFilters: FilterParams) => {
        setFiltersState(newFilters);
        setPaginationState(prev => ({ ...prev, page: 1 }));
    }, []);

    const setSearch = useCallback((search: string) => {
        setFiltersState(prev => ({ ...prev, search }));
        setPaginationState(prev => ({ ...prev, page: 1 }));
    }, []);

    const setSucursalFilter = useCallback((sucursalIdFilter: number | null) => {
        setFiltersState(prev => {
            const next = { ...prev };
            if (sucursalIdFilter === null) {
                delete next.sucursalId;
            } else {
                next.sucursalId = sucursalIdFilter;
            }
            return next;
        });
        setPaginationState(prev => ({ ...prev, page: 1 }));
    }, []);

    const refresh = useCallback(async () => {
        setIsRefreshing(true);
        if (mode === 'general') {
            await refetchCatalog();
        } else {
            await refetchLegacy();
        }
        setIsRefreshing(false);
    }, [mode, refetchCatalog, refetchLegacy]);

    const productosTotales = useMemo(
        () => tableConfig.pagination.total ?? tableConfig.pagination.count,
        [tableConfig.pagination.total, tableConfig.pagination.count]
    );

    const hasNextCatalogPage = mode === 'general' ? Boolean(catalogHasNextPage) : false;
    const fetchNextCatalogPage = useCallback(() => {
        if (mode === 'general') {
            return fetchNextCatalogPageRaw();
        }
        return Promise.resolve();
    }, [mode, fetchNextCatalogPageRaw]);

    const isFetchingNextCatalogPage =
        mode === 'general' ? catalogIsFetchingNextPage : false;

    const catalogTotalCount = useMemo(() => {
        if (mode !== 'general') return undefined;
        const t = catalogData?.pages[0]?.paginacion?.total;
        return typeof t === 'number' && Number.isFinite(t) && t >= 0 ? Math.floor(t) : undefined;
    }, [mode, catalogData?.pages]);

    const catalogLimite = useMemo(() => {
        if (mode !== 'general') return CATALOG_LIMITE;
        const fromApi = catalogData?.pages[0]?.paginacion?.limite;
        return typeof fromApi === 'number' && Number.isFinite(fromApi) && fromApi >= 1
            ? Math.floor(fromApi)
            : CATALOG_LIMITE;
    }, [mode, catalogData?.pages]);

    return {
        tableConfig,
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
        hasNextCatalogPage,
        fetchNextCatalogPage,
        isFetchingNextCatalogPage,
        catalogTotalCount,
        catalogLimite,
    };
};
