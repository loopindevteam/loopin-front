"use client";
import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CuponService } from '@/services/cupon.service';
import {
    TipoCuponView,
    EstadoCupon,
    CodigoPromocional,
    CodigoPuntos,
    CuponView,
    CreateCuponPromocionRequest,
    CreateCuponPuntosRequest,
    UpdateEstadoRequest
} from '@/types/codigos';
import { liveStaleTime } from '@/lib/react-query/queryConfig';
import {
    SortingParams,
    FilterParams,
    TableConfig
} from '@/types/common.types';
import { getErrorMessage } from '@/types/api-error';
import { useInitialData } from '@/lib/client/InitialDataContext';
import {
    createCuponPromocionAction,
    createCuponPuntosAction,
    updateEstadoPromocionalAction,
    updateEstadoPuntosAction,
} from '@/actions/encargado/cupones';
import type { ApiResponsePromocional, ApiResponsePuntos } from '@/types/codigos';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { useEffectiveListParams } from '@/lib/client/useEffectiveListParams';
import { cuponCategoryId, cuponSearchFields } from '@/lib/lists/unifyCupones';
import { applyClientListParams } from '@/lib/server/page/applyClientListParams';
import { listParamsMatch } from '@/lib/pagination/cursorUrlPagination';

/** Payload de actualización (endpoint pendiente de implementar) */
export type CuponUpdatePayload = Record<string, unknown>;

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
    createCuponPuntos: (data: CreateCuponPuntosRequest) => Promise<void>;
    updateCupon: (
        id: string,
        tipo: "promocional" | "puntos",
        data: CuponUpdatePayload
    ) => Promise<void>;
    deleteCupon: (id: string, tipo: "promocional" | "puntos") => Promise<void>;

    // Nuevas funciones para actualizar estados
    updateEstadoCupon: (
        codId: number,
        nuevoEstado: number,
        tipo: "promocional" | "puntos"
    ) => Promise<void>;

    refreshPromocionales: () => Promise<void>;
    refreshPuntos: () => Promise<void>;
    refreshAll: () => Promise<void>;

    // Estados de mutaciones
    isCreating: boolean;
    isUpdating: boolean;
    isDeleting: boolean;
    isUpdatingEstado: boolean;
    isRefreshing: boolean;

    // Servicio para uso externo
    cuponService: CuponService;

    // Utilidades
    getCuponById: (id: string) => CuponView | undefined;
    cuponesTotales: number;
}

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

    const queryClient = useQueryClient();
    const clientInitial = useInitialData();
    const initialPromocionales =
        initialPromocionalesProp ?? clientInitial?.cuponesPromocionales;
    const initialPuntos = initialPuntosProp ?? clientInitial?.cuponesPuntos;

    // Instancia del servicio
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

    const [sorting, setSorting] = useState<SortingParams>({});
    const filters: FilterParams = useMemo(
        () => ({
            search: effectiveListParams.search,
            categoria: effectiveListParams.categoria,
        }),
        [effectiveListParams.search, effectiveListParams.categoria]
    );
    const [isRefreshing, setIsRefreshing] = useState(false);

    const estadoPromocionalState = syncUrl
        ? Number(urlState.getParam('estadoPromo') ?? String(estadoPromocional)) || 1
        : estadoPromocional;
    const estadoPuntosState = syncUrl
        ? Number(urlState.getParam('estadoPuntos') ?? String(estadoPuntos)) || 1
        : estadoPuntos;

    // Query para cupones promocionales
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

    // Query para cupones de puntos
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

    // Datos de cupones
    const cuponesPromocionales = useMemo(
        () => responsePromocionales?.codigos_promocionales || [],
        [responsePromocionales?.codigos_promocionales]
    );
    const cuponesPuntos = useMemo(
        () => responsePuntos?.codigos_puntos || [],
        [responsePuntos?.codigos_puntos]
    );

    // Estados computados
    const loading = useMemo(
        () => loadingPromocionales || loadingPuntos || isRefreshing,
        [loadingPromocionales, loadingPuntos, isRefreshing]
    );

    const error = useMemo(() => {
        const promError = errorPromocionales?.message;
        const puntosError = errorPuntos?.message;
        return promError || puntosError || null;
    }, [errorPromocionales, errorPuntos]);

    // Función para normalizar texto en búsquedas
    const normalizeText = useCallback((text: string): string => {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\w\s]/g, '')
            .trim();
    }, []);

    // Unificar cupones para la vista
    const cuponesUnificados = useMemo((): CuponView[] => {
        const promocionales: CuponView[] = cuponesPromocionales.map(cupon => ({
            id: cupon.cod_prom_publico,
            cod_id: cupon.cod_prom_id ?? undefined,
            tipo: 'promocional' as const,
            codigo_publico: cupon.cod_prom_publico,
            fecha_emision: cupon.cod_prom_fecha_emision,
            fecha_expiracion: cupon.cod_prom_fecha_expiracion,
            uso_maximo: cupon.cod_prom_uso_max,
            estado: cupon.est_cod_nom as EstadoCupon,
            producto_nombre: cupon.pro_nom
        }));

        const puntos: CuponView[] = cuponesPuntos.map(cupon => ({
            id: cupon.cod_pun_publico,
            cod_id: cupon.cod_pun_id,
            tipo: 'puntos' as const,
            codigo_publico: cupon.cod_pun_publico,
            fecha_emision: cupon.cod_pun_fecha_emision,
            fecha_expiracion: cupon.cod_pun_fecha_expiracion,
            uso_maximo: cupon.cod_pun_uso_max,
            estado: cupon.est_cod_nom as EstadoCupon,
            cantidad_puntos: cupon.cod_pun_cant
        }));

        // Combinar y ordenar por fecha de emisión
        return [...promocionales, ...puntos].toSorted((a, b) =>
            new Date(b.fecha_emision).getTime() - new Date(a.fecha_emision).getTime()
        );
    }, [cuponesPromocionales, cuponesPuntos]);

    // Aplicar filtros y procesamiento (search/categoría/sort local; paginación en URL)
    const processedData = useMemo(() => {
        const baseItems =
            tipoVista === 'todos'
                ? cuponesUnificados
                : cuponesUnificados.filter((cupon) => cupon.tipo === tipoVista);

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

    // Mutaciones para operaciones CRUD
    const createPromocionMutation = useMutation({
        mutationFn: async (data: CreateCuponPromocionRequest) => {
            return await createCuponPromocionAction(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['cupones-promocionales', estadoPromocionalState]
            });
        },
        onError: (error: unknown) => {
            throw new Error(getErrorMessage(error, 'Error al crear el cupón promocional'));
        }
    });

    const createPuntosMutation = useMutation({
        mutationFn: async (data: CreateCuponPuntosRequest) => {
            return await createCuponPuntosAction(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['cupones-puntos', estadoPuntosState]
            });
        },
        onError: (error: unknown) => {
            throw new Error(getErrorMessage(error, 'Error al crear el cupón de puntos'));
        }
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id: _id, tipo: _tipo, data: _data }: { id: string; tipo: 'promocional' | 'puntos'; data: CuponUpdatePayload }) => {
            // TODO: Implementar cuando tengamos los endpoints
            throw new Error('Endpoint no implementado');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cupones-promocionales'] });
            queryClient.invalidateQueries({ queryKey: ['cupones-puntos'] });
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async ({ id: _id, tipo: _tipo }: { id: string; tipo: 'promocional' | 'puntos' }) => {
            // TODO: Implementar cuando tengamos los endpoints
            throw new Error('Endpoint no implementado');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cupones-promocionales'] });
            queryClient.invalidateQueries({ queryKey: ['cupones-puntos'] });
        }
    });

    // Nueva mutación para actualizar estados
    const updateEstadoMutation = useMutation({
        mutationFn: async ({ codId, nuevoEstado, tipo }: { codId: number; nuevoEstado: number; tipo: 'promocional' | 'puntos' }) => {
            const data: UpdateEstadoRequest = {
                cod_id: codId,
                est_cod_id: nuevoEstado
            };

            if (tipo === 'promocional') {
                return await updateEstadoPromocionalAction(data);
            } else {
                return await updateEstadoPuntosAction(data);
            }
        },
        onSuccess: (_data, _variables) => {
            // Invalidar queries relevantes
            queryClient.invalidateQueries({
                queryKey: ['cupones-promocionales', estadoPromocionalState]
            });
            queryClient.invalidateQueries({
                queryKey: ['cupones-puntos', estadoPuntosState]
            });
        },
        onError: (error: unknown) => {
            throw new Error(getErrorMessage(error, 'Error al actualizar el estado del cupón'));
        }
    });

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
                    estadoPromo: estado,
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
                    estadoPuntos: estado,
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

    // Funciones CRUD
    const createCuponPromocion = useCallback(async (data: CreateCuponPromocionRequest) => {
        await createPromocionMutation.mutateAsync(data);
    }, [createPromocionMutation]);

    const createCuponPuntos = useCallback(async (data: CreateCuponPuntosRequest) => {
        await createPuntosMutation.mutateAsync(data);
    }, [createPuntosMutation]);

    const updateCupon = useCallback(async (id: string, tipo: 'promocional' | 'puntos', data: CuponUpdatePayload) => {
        await updateMutation.mutateAsync({ id, tipo, data });
    }, [updateMutation]);

    const deleteCupon = useCallback(async (id: string, tipo: 'promocional' | 'puntos') => {
        await deleteMutation.mutateAsync({ id, tipo });
    }, [deleteMutation]);

    // Nueva función para actualizar estado
    const updateEstadoCupon = useCallback(async (codId: number, nuevoEstado: number, tipo: 'promocional' | 'puntos') => {
        await updateEstadoMutation.mutateAsync({ codId, nuevoEstado, tipo });
    }, [updateEstadoMutation]);

    const refreshPromocionales = useCallback(async () => {
        await refetchPromocionales();
    }, [refetchPromocionales]);

    const refreshPuntos = useCallback(async () => {
        await refetchPuntos();
    }, [refetchPuntos]);

    const refreshAll = useCallback(async () => {
        setIsRefreshing(true);
        await Promise.all([refetchPromocionales(), refetchPuntos()]);
        setIsRefreshing(false);
        return;
    }, [refetchPromocionales, refetchPuntos]);

    // Función para buscar cupón por ID
    const getCuponById = useCallback((id: string): CuponView | undefined => {
        return cuponesUnificados.find(cupon => cupon.id === id);
    }, [cuponesUnificados]);

    // Total de cupones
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

        setLimite,
        goNext,
        goPrev,
        setSorting: setSortingCallback,
        setFilters: setFiltersCallback,
        setSearch,
        setCategoria,

        createCuponPromocion,
        createCuponPuntos,
        updateCupon,
        deleteCupon,
        updateEstadoCupon,

        refreshPromocionales,
        refreshPuntos,
        refreshAll,

        isCreating: createPromocionMutation.isPending || createPuntosMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
        isUpdatingEstado: updateEstadoMutation.isPending,

        cuponService,
        getCuponById,
        cuponesTotales
    };
};