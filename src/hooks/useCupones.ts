"use client";
import { useState, useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CuponService } from '@/services/cupon.service';
import {
    TipoCuponView,
    CodigoPromocional,
    CodigoPuntos,
    CuponView,
    CreateCuponPromocionRequest,
    CreateCuponPuntosRequest,
    CreateCuponPuntosResponse,
    RecargarCuponRequest,
    RecargarCuponResponse,
} from '@/types/codigos';
import { liveStaleTime } from '@/lib/react-query/queryConfig';
import {
    SortingParams,
    FilterParams,
    TableConfig
} from '@/types/common.types';
import { useInitialData } from '@/lib/client/InitialDataContext';
import type { ApiResponsePromocional, ApiResponsePuntos } from '@/types/codigos';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { parseEstadoCuponEncargado } from '@/components/features/coupons/cuponTableConstants';
import { useEffectiveListParams } from '@/lib/client/useEffectiveListParams';
import {
    cuponCategoryId,
    cuponSearchFields,
    cuponSortCompare,
    filterCuponesByTipo,
    unifyCupones,
} from '@/lib/lists/unifyCupones';
import { applyClientListParams } from '@/lib/server/page/applyClientListParams';
import { listParamsMatch } from '@/lib/pagination/cursorUrlPagination';
import { useCuponMutations, type CuponUpdatePayload } from '@/hooks/useCuponMutations';
import { cuponViewError } from '@/lib/business/tables/viewError';

export type { CuponUpdatePayload };

export interface UseCuponesConfig {
    encargadoId: number;
    estadoPromocional?: number;
    estadoPuntos?: number;
    initialPageSize?: number;
    apiBaseURL?: string;
    enabled?: boolean;
    autoRefresh?: boolean;
    refreshInterval?: number;
    initialPromocionales?: ApiResponsePromocional;
    initialPuntos?: ApiResponsePuntos;
    initialListParams?: ListSearchParams;
    productCatByName?: Record<string, number>;
    initialSlice?: {
        data: CuponView[];
        paginacion: {
            limite: number;
            hay_mas: boolean;
            siguiente_cursor: number | null;
            total: number;
            count: number;
        };
    };
}

export interface UseCuponesReturn {
    estadoPromocional: number;
    estadoPuntos: number;

    setEstadoPromocional: (estado: number) => void;
    setEstadoPuntos: (estado: number) => void;
    /** Un solo replaceParams — evita race al filtrar promo + puntos juntos. */
    setEstadosFiltro: (estado: number) => void;

    // Configuración de tabla
    tableConfig: TableConfig<CuponView>;
    // Datos originales
    cuponesPromocionales: CodigoPromocional[];
    cuponesPuntos: CodigoPuntos[];
    cuponesUnificados: CuponView[];

    // Estados de carga
    loadingPromocionales: boolean;
    loadingPuntos: boolean;
    loading: boolean;

    // Estados de error
    errorPromocionales: string | null;
    errorPuntos: string | null;
    error: string | null;

    // Filtros y vista
    tipoVista: TipoCuponView;
    setTipoVista: (tipo: TipoCuponView) => void;

    // Paginación y filtros
    setLimite: (limite: number) => void;
    goNext: (siguienteCursor: number) => void;
    goPrev: () => void;
    setSorting: (sorting: SortingParams) => void;
    setFilters: (filters: FilterParams) => void;
    setSearch: (search: string) => void;
    setCategoria: (categoria: number | null) => void;
    createCuponPromocion: (data: CreateCuponPromocionRequest) => Promise<void>;
    createCuponPuntos: (
        data: CreateCuponPuntosRequest
    ) => Promise<CreateCuponPuntosResponse>;
    updateCupon: (
        id: string,
        tipo: "promocional" | "puntos",
        data: CuponUpdatePayload
    ) => Promise<void>;
    deleteCupon: (id: string, tipo: "promocional" | "puntos") => Promise<void>;

    updateEstadoCupon: (
        codId: number,
        nuevoEstado: number,
        tipo: "promocional" | "puntos"
    ) => Promise<void>;
    recargarCupon: (
        codId: number,
        tipo: "promocional" | "puntos",
        data: RecargarCuponRequest
    ) => Promise<RecargarCuponResponse>;

    refreshPromocionales: () => Promise<void>;
    refreshPuntos: () => Promise<void>;
    refreshAll: () => Promise<void>;

    // Estados de mutaciones
    isCreating: boolean;
    isUpdating: boolean;
    isDeleting: boolean;
    isUpdatingEstado: boolean;
    isRecargando: boolean;
    isRefreshing: boolean;

    // Servicio para uso externo
    cuponService: CuponService;

    // Utilidades
    getCuponById: (id: string) => CuponView | undefined;
    cuponesTotales: number;
}

/**
 * Orquestador delgado: las 2 queries (promocionales/puntos) + su unificación (vía
 * `lib/lists/unifyCupones.ts` — antes reimplementada inline acá, duplicada) + `tableConfig`, y
 * compone `useCuponMutations` para las 5 mutations CRUD.
 */
export const useCupones = (config: UseCuponesConfig): UseCuponesReturn => {
    const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;

    const {
        estadoPromocional = 1,
        estadoPuntos = 1,
        initialPageSize = 10,
        apiBaseURL = URI_API,
        enabled = true,
        autoRefresh = false,
        refreshInterval = 30000,
        initialPromocionales: initialPromocionalesProp,
        initialPuntos: initialPuntosProp,
        initialListParams,
        productCatByName = {},
        initialSlice,
    } = config;

    const syncUrl = Boolean(initialListParams);
    const urlState = useEffectiveListParams(
        syncUrl
            ? {
                  limite: initialListParams?.limite ?? initialPageSize,
                  serverListParams: initialListParams,
              }
            : { enabled: false }
    );

    const clientInitial = useInitialData();
    const initialPromocionales =
        initialPromocionalesProp ?? clientInitial?.cuponesPromocionales;
    const initialPuntos = initialPuntosProp ?? clientInitial?.cuponesPuntos;

    const cuponService = useMemo(
        () => new CuponService(apiBaseURL || URI_API),
        [apiBaseURL, URI_API]
    );

    const tabFromUrl = syncUrl ? urlState.getParam('tab') : null;
    const tipoVista: TipoCuponView =
        tabFromUrl === 'promocional' || tabFromUrl === 'puntos' || tabFromUrl === 'todos'
            ? tabFromUrl
            : 'todos';

    const effectiveListParams = useMemo(
        () =>
            syncUrl
                ? urlState.effectiveListParams
                : { limite: initialPageSize, search: '', order: 'asc' as const },
        [syncUrl, urlState.effectiveListParams, initialPageSize]
    );

    const [sorting, setSorting] = useState<SortingParams>(() =>
        effectiveListParams.sort
            ? { sortBy: effectiveListParams.sort, sortOrder: effectiveListParams.order }
            : {}
    );
    const filters: FilterParams = useMemo(
        () => ({
            search: effectiveListParams.search,
            categoria: effectiveListParams.categoria,
        }),
        [effectiveListParams.search, effectiveListParams.categoria]
    );
    const [isRefreshing, setIsRefreshing] = useState(false);

    const estadoPromocionalState = syncUrl
        ? parseEstadoCuponEncargado(
              urlState.getParam('estadoPromo') ?? String(estadoPromocional)
          )
        : parseEstadoCuponEncargado(estadoPromocional);
    const estadoPuntosState = syncUrl
        ? parseEstadoCuponEncargado(
              urlState.getParam('estadoPuntos') ?? String(estadoPuntos)
          )
        : parseEstadoCuponEncargado(estadoPuntos);

    const {
        data: responsePromocionales,
        isLoading: loadingPromocionales,
        error: errorPromocionales,
        refetch: refetchPromocionales
    } = useQuery({
        queryKey: ['cupones-promocionales', estadoPromocionalState],
        queryFn: () => cuponService.getCodigosPromocionales(estadoPromocionalState),
        enabled,
        staleTime: liveStaleTime(autoRefresh, refreshInterval),
        refetchInterval: autoRefresh ? refreshInterval : false,
        initialData:
            initialPromocionales && estadoPromocionalState === 1
                ? initialPromocionales
                : undefined,
    });

    const {
        data: responsePuntos,
        isLoading: loadingPuntos,
        error: errorPuntos,
        refetch: refetchPuntos
    } = useQuery({
        queryKey: ['cupones-puntos', estadoPuntosState],
        queryFn: () => cuponService.getCodigosPuntos(estadoPuntosState),
        enabled,
        staleTime: liveStaleTime(autoRefresh, refreshInterval),
        refetchInterval: autoRefresh ? refreshInterval : false,
        initialData:
            initialPuntos && estadoPuntosState === 1 ? initialPuntos : undefined,
    });

    const cuponesPromocionales = useMemo(
        () => responsePromocionales?.codigos_promocionales || [],
        [responsePromocionales?.codigos_promocionales]
    );
    const cuponesPuntos = useMemo(
        () => responsePuntos?.codigos_puntos || [],
        [responsePuntos?.codigos_puntos]
    );

    const loading = useMemo(
        () => loadingPromocionales || loadingPuntos || isRefreshing,
        [loadingPromocionales, loadingPuntos, isRefreshing]
    );

    const error = useMemo(
        () =>
            cuponViewError(tipoVista, {
                promocionales: errorPromocionales?.message,
                puntos: errorPuntos?.message,
            }),
        [tipoVista, errorPromocionales, errorPuntos]
    );

    const cuponesUnificados = useMemo(
        () => unifyCupones(cuponesPromocionales, cuponesPuntos),
        [cuponesPromocionales, cuponesPuntos]
    );

    // Aplicar filtros y procesamiento (search/categoría/sort local; paginación en URL)
    const processedData = useMemo(() => {
        const baseItems = filterCuponesByTipo(cuponesUnificados, tipoVista);

        const effectiveParams: ListSearchParams = {
            ...effectiveListParams,
            sort: sorting.sortBy ?? effectiveListParams.sort,
            order: sorting.sortOrder ?? effectiveListParams.order,
        };

        const { items, paginacion } = applyClientListParams({
            items: baseItems,
            params: effectiveParams,
            searchFields: cuponSearchFields,
            categoryField: (cupon) => cuponCategoryId(cupon, productCatByName),
            sortCompare: cuponSortCompare,
        });

        return { data: items, paginacion };
    }, [
        cuponesUnificados,
        tipoVista,
        effectiveListParams,
        sorting.sortBy,
        sorting.sortOrder,
        productCatByName,
    ]);

    const tableConfig: TableConfig<CuponView> = useMemo(() => {
        const useSsrFallback =
            loading &&
            cuponesUnificados.length === 0 &&
            initialSlice &&
            initialListParams &&
            listParamsMatch(effectiveListParams, initialListParams);

        const data = useSsrFallback ? initialSlice!.data : processedData.data;
        const pag = useSsrFallback
            ? initialSlice!.paginacion
            : processedData.paginacion;

        return {
            data,
            loading: loading || isRefreshing,
            error,
            pagination: {
                limite: pag.limite,
                hay_mas: pag.hay_mas,
                siguiente_cursor: pag.siguiente_cursor,
                canGoBack: urlState.canGoBack,
                count: pag.count,
                total: pag.total,
            },
            sorting,
            filters,
        };
    }, [
        loading,
        cuponesUnificados.length,
        initialSlice,
        initialListParams,
        effectiveListParams,
        processedData,
        isRefreshing,
        error,
        sorting,
        filters,
        urlState.canGoBack,
    ]);

    const mutations = useCuponMutations({ estadoPromocionalState, estadoPuntosState });

    const setTipoVista = useCallback(
        (tipo: TipoCuponView) => {
            if (syncUrl) {
                urlState.replaceParams({ tab: tipo, categoria: null, cursor: null });
            }
        },
        [syncUrl, urlState]
    );

    const setEstadoPromocional = useCallback(
        (estado: number) => {
            if (syncUrl) {
                urlState.replaceParams({
                    estadoPromo: parseEstadoCuponEncargado(estado),
                    cursor: null,
                });
            }
        },
        [syncUrl, urlState]
    );

    const setEstadoPuntos = useCallback(
        (estado: number) => {
            if (syncUrl) {
                urlState.replaceParams({
                    estadoPuntos: parseEstadoCuponEncargado(estado),
                    cursor: null,
                });
            }
        },
        [syncUrl, urlState]
    );

    const setEstadosFiltro = useCallback(
        (estado: number) => {
            if (syncUrl) {
                const parsed = parseEstadoCuponEncargado(estado);
                urlState.replaceParams({
                    estadoPromo: parsed,
                    estadoPuntos: parsed,
                    cursor: null,
                });
            }
        },
        [syncUrl, urlState]
    );

    const setLimite = useCallback(
        (limite: number) => {
            if (syncUrl) urlState.setLimite(limite);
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

    const setSortingCallback = useCallback((newSorting: SortingParams) => {
        setSorting(newSorting);
        if (syncUrl) {
            urlState.setSorting(newSorting.sortBy, newSorting.sortOrder ?? 'asc');
        }
    }, [syncUrl, urlState]);

    const setFiltersCallback = useCallback((_newFilters: FilterParams) => {
        /* noop */
    }, []);

    const setSearch = useCallback(
        (search: string) => {
            if (syncUrl) urlState.setSearch(search);
        },
        [syncUrl, urlState]
    );

    const setCategoria = useCallback(
        (categoria: number | null) => {
            if (syncUrl) urlState.setCategoria(categoria);
        },
        [syncUrl, urlState]
    );

    const refreshPromocionales = useCallback(async () => {
        await refetchPromocionales({ throwOnError: true });
    }, [refetchPromocionales]);

    const refreshPuntos = useCallback(async () => {
        await refetchPuntos({ throwOnError: true });
    }, [refetchPuntos]);

    const refreshAll = useCallback(async () => {
        setIsRefreshing(true);
        try {
            // Sin throwOnError, refetch resuelve aunque falle y el "Refrescar"
            // de la tabla confirmaría una recarga que no pasó.
            await Promise.all([
                refetchPromocionales({ throwOnError: true }),
                refetchPuntos({ throwOnError: true }),
            ]);
        } finally {
            setIsRefreshing(false);
        }
    }, [refetchPromocionales, refetchPuntos]);

    const getCuponById = useCallback((id: string): CuponView | undefined => {
        return cuponesUnificados.find(cupon => cupon.id === id);
    }, [cuponesUnificados]);

    const cuponesTotales = useMemo(
        () => tableConfig.pagination.total ?? 0,
        [tableConfig.pagination.total]
    );

    return {
        tableConfig,
        cuponesPromocionales,
        cuponesPuntos,
        cuponesUnificados,

        loadingPromocionales,
        loadingPuntos,
        loading,
        isRefreshing,

        errorPromocionales: errorPromocionales?.message || null,
        errorPuntos: errorPuntos?.message || null,
        error,

        tipoVista,
        setTipoVista,

        estadoPromocional: estadoPromocionalState,
        estadoPuntos: estadoPuntosState,
        setEstadoPromocional,
        setEstadoPuntos,
        setEstadosFiltro,

        setLimite,
        goNext,
        goPrev,
        setSorting: setSortingCallback,
        setFilters: setFiltersCallback,
        setSearch,
        setCategoria,

        ...mutations,

        refreshPromocionales,
        refreshPuntos,
        refreshAll,

        cuponService,
        getCuponById,
        cuponesTotales
    };
};
