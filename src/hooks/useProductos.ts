"use client";

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useInfiniteQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ProductoService } from '../services/producto.service';
import {
    Product,
    ProductoEndpoints,
    ProductoFormData,
    ProductoApiResponse,
    type CreateProductResponse,
} from '../types/product';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { STALE_CATALOG } from '@/lib/react-query/queryConfig';
import {
    PaginationParams,
    SortingParams,
    FilterParams,
    TableConfig
} from '../types/common.types';
import { logger } from '@/utils/logger';
import {
    createProductoAction,
    deleteProductoAction,
    updateProductoDataAction,
    updateProductoPhotoAction,
} from '@/actions/encargado/productos';
import { unwrapActionResult } from '@/types/api/action-result';
import { invalidateSidebarCounts } from '@/hooks/business/useSidebarCounts';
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

/** Tamaño de página pedido en GET `/productos` (backend: default 50, máx. 100). Debe alinearse con la UI del catálogo. */
export const CATALOG_LIMITE = 20;

export interface UseProductosConfig {
    endpoints?: Partial<ProductoEndpoints>;
    initialPageSize?: number;
    mode?: 'general' | 'sucursal' | 'by_sucursal_id';
    sucursalId?: number;
    negocioId?: number;
    enabled?: boolean;
    /** Prefetch RSC — tabla ya procesada para primer render */
    initialServerData?: ProductoApiResponse;
    /** Respuesta cruda del API (sin filtro local) */
    initialApiPage?: ProductoApiResponse;
    initialListParams?: ListSearchParams;
    /** Sincroniza page/search/sort con la URL (encargado /res/productos) */
    syncUrl?: boolean;
    /** Filtros controlados externamente (p. ej. URL del catálogo cliente) */
    controlledSearch?: string;
    controlledCategory?: number | null;
}

export interface ProductoUpdateData {
    data: ProductoFormData;
    foto?: File;
}

export interface UseProductosReturn {
    tableConfig: TableConfig<Product>;
    setLimite: (limite: number) => void;
    goNext: (siguienteCursor: number) => void;
    goPrev: () => void;
    setSorting: (sorting: SortingParams) => void;
    setFilters: (filters: FilterParams) => void;
    setSearch: (search: string) => void;
    createProducto: (data: FormData) => Promise<CreateProductResponse>;
    updateProducto: (id: number, data: ProductoUpdateData) => Promise<void>; // ACTUALIZADO
    deleteProducto: (id: number) => Promise<void>;
    refresh: () => Promise<void>;
    getProductoById: (id: number) => Product | undefined;
    isCreating: boolean;
    isUpdating: boolean;
    isDeleting: boolean;
    productosTotales: number;
    mode?: 'general' | 'sucursal' | 'by_sucursal_id';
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

export const useProductos = (config: UseProductosConfig = {}): UseProductosReturn => {
    const {
        endpoints,
        initialPageSize = 10,
        mode = 'general',
        enabled = true,
        initialServerData,
        initialApiPage: initialApiPageProp,
        initialListParams,
        syncUrl: syncUrlProp,
        controlledSearch,
        controlledCategory,
    } = config;

    const syncUrl =
        syncUrlProp ?? (mode === 'sucursal' && Boolean(initialListParams));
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
        initialServerData ??
        (mode === 'general'
            ? clientInitial?.productosGeneral
            : mode === 'by_sucursal_id'
              ? clientInitial?.productosSucursal
              : mode === 'sucursal'
                ? clientInitial?.productosEncargado
                : undefined);

    const queryClient = useQueryClient();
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
            const base = effectiveListParams
                ? {
                      ...filtersState,
                      search: effectiveListParams.search,
                      categoria: urlCategoria ?? filtersState.categoria,
                  }
                : filtersState;
            return {
                ...base,
                ...(controlledSearch !== undefined ? { search: controlledSearch } : {}),
                ...(controlledCategory !== undefined
                    ? { categoria: controlledCategory ?? undefined }
                    : {}),
            };
        },
        [effectiveListParams, filtersState, controlledSearch, controlledCategory]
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
        queryKey:
            mode === 'sucursal'
                ? [...encargadoQueryKeys.productosSucursal]
                : [
                      'productos',
                      mode,
                      ...(mode === 'by_sucursal_id'
                          ? [config.negocioId, config.sucursalId]
                          : [pagination.page, pagination.limit]),
                  ],
        queryFn: async () => {
            if (mode === 'sucursal') {
                return productoService.getProductosNegocioSucursal();
            }
            if (mode === 'by_sucursal_id' && config.negocioId && config.sucursalId) {
                const all = await productoService.fetchAllProductos(100);
                return {
                    productos: all.filter(
                        (p) =>
                            p.neg_id === config.negocioId &&
                            p.suc_id === config.sucursalId
                    ),
                    mensaje: '',
                };
            }
            return productoService.getProductos({ limite: CATALOG_LIMITE });
        },
        enabled: enabled && mode !== 'general',
        ...listTableQueryOptions,
        staleTime: STALE_CATALOG,
        initialData:
            mode === 'sucursal' &&
            syncUrl &&
            initialApiPageProp &&
            initialListParams &&
            effectiveListParams &&
            listParamsMatch(effectiveListParams, initialListParams)
                ? initialApiPageProp
                : (mode === 'sucursal' || mode === 'by_sucursal_id') &&
                    resolvedInitialServerData &&
                    !syncUrl
                  ? resolvedInitialServerData
                  : undefined,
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

    const applyPagination = useCallback((data: Product[], paginationParams: PaginationParams): Product[] => {
        const startIndex = (paginationParams.page - 1) * paginationParams.limit;
        const endIndex = startIndex + paginationParams.limit;
        return data.slice(startIndex, endIndex);
    }, []);

    const getProductoById = useCallback((id: number): Product | undefined => {
        return serverData.find(product => product.pro_id === id);
    }, [serverData]);

    const processedData = useMemo(() => {
        if (syncUrl && mode === 'sucursal' && effectiveListParams) {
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
            return {
                data,
                paginacion,
            };
        }

        const searchedData = applySearch(serverData, filters.search || '');
        const filteredData = applyFilters(searchedData, filters);
        const sortedData = applySorting(filteredData, sorting);
        const total = sortedData.length;

        // 'general' pagina por cursor contra el backend (ver useInfiniteQuery
        // arriba) y 'by_sucursal_id' ya trae todo el catálogo de esa sucursal
        // de una vez (fetchAllProductos) - en ambos casos serverData ya tiene
        // todo lo relevante y "ver más" lo revela vía visibleCountBase en
        // useProductsCatalog. Re-recortar acá con pagination.page/limit
        // (pensado para la tabla del encargado, mode 'sucursal', que sí usa
        // botones de página) los clampeaba siempre a los primeros
        // `initialPageSize` (10) ítems de serverData, sin importar cuántas
        // páginas nuevas trajera "ver más" - page nunca avanza para ninguno
        // de estos dos modos.
        if (mode === 'general' || mode === 'by_sucursal_id') {
            return {
                data: sortedData,
                paginacion: {
                    limite: pagination.limit,
                    hay_mas: false,
                    siguiente_cursor: null,
                    total,
                    count: sortedData.length,
                },
            };
        }

        const totalPages = Math.ceil(total / pagination.limit);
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
        mode,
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
            mode === 'sucursal' &&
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
        mode,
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

    // Mutación para crear productos
    const createMutation = useMutation({
        mutationFn: async (data: FormData) => {
            if (mode !== 'sucursal') {
                throw new Error('La creación de productos solo está disponible para encargados de sucursal');
            }
            return unwrapActionResult(await createProductoAction(data));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productos'] });
            void invalidateSidebarCounts(queryClient);
        },
        onError: (error) => {
            logger.error('❌ Error creando producto:', error);
        }
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id, updateData }: { id: number; updateData: ProductoUpdateData }) => {
            if (mode !== 'sucursal') {
                throw new Error('La actualización de productos solo está disponible para encargados de sucursal');
            }

            if (updateData.foto) {
                const formData = new FormData();
                formData.append('file', updateData.foto);
                unwrapActionResult(await updateProductoPhotoAction(id, formData));
            }

            return unwrapActionResult(
                await updateProductoDataAction(id, updateData.data)
            );
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productos'] });
            void invalidateSidebarCounts(queryClient);
            logger.log('✅ Producto actualizado exitosamente');
        },
        onError: (error) => {
            logger.error('❌ Error actualizando producto:', error);
        }
    });
    const deleteMutation = useMutation({
        mutationFn: async (id: number) => {
            if (mode !== 'sucursal') {
                throw new Error('La eliminación de productos solo está disponible para encargados de sucursal');
            }
            return unwrapActionResult(await deleteProductoAction(id));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['productos'] });
            void invalidateSidebarCounts(queryClient);
        },
        onError: (error) => {
            logger.error('❌ Error eliminando producto:', error);
        }
    });

    // Funciones para actualizar estado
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

    // Funciones CRUD
    const createProducto = useCallback(async (data: FormData) => {
        return await createMutation.mutateAsync(data);
    }, [createMutation]);

    // ACTUALIZADA: Nueva función updateProducto
    const updateProducto = useCallback(async (id: number, updateData: ProductoUpdateData) => {
        await updateMutation.mutateAsync({ id, updateData });
    }, [updateMutation]);

    const deleteProducto = useCallback(async (id: number) => {
        await deleteMutation.mutateAsync(id);
    }, [deleteMutation]);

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
        createProducto,
        updateProducto,
        deleteProducto,
        refresh,
        getProductoById,
        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
        productosTotales,
        mode,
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