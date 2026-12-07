"use client";
import { useCallback, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { CanjeService } from '@/services/canje.service';
import { URI_API } from "@/data/utils";
import { useInitialData } from '@/lib/client/InitialDataContext';
import { useEffectiveListParams } from '@/lib/client/useEffectiveListParams';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { canjeCategoryId, canjeSearchFields } from '@/lib/lists/unifyCanjes';
import { listParamsMatch } from '@/lib/pagination/cursorUrlPagination';
import { applyClientListParams } from '@/lib/server/page/applyClientListParams';
import {
    SortingParams,
    FilterParams,
    TableConfig
} from '@/types/common.types';
import { liveStaleTime } from '@/lib/react-query/queryConfig';
import {
    CanjeUnificado,
    TipoHistorialCanje,
    HistorialCanjeEncargado,
    HistorialCanjePromocion,
    HistorialCanjePuntos,
    HistorialCanjeCliente,
} from '@/types/canje';
import { canjeViewError } from '@/lib/business/tables/viewError';

export interface UseCanjesQueriesConfig {
    apiBaseURL?: string;
    initialPageSize?: number;
    enabled?: boolean;
    autoRefresh?: boolean;
    refreshInterval?: number;
    tipoVista?: TipoHistorialCanje;
    initialCanjesCliente?: HistorialCanjeCliente[];
    initialCanjesEncargado?: HistorialCanjeEncargado[];
    initialCanjesPromocion?: HistorialCanjePromocion[];
    initialCanjesPuntos?: HistorialCanjePuntos[];
    initialListParams?: ListSearchParams;
    initialVista?: TipoHistorialCanje;
    productCatByName?: Record<string, number>;
    initialSlice?: {
        data: CanjeUnificado[];
        paginacion: {
            limite: number;
            hay_mas: boolean;
            siguiente_cursor: number | null;
            total: number;
            count: number;
        };
    };
}

export interface UseCanjesQueriesReturn {
    tableConfig: TableConfig<CanjeUnificado>;

    canjesEncargado: HistorialCanjeEncargado[];
    canjesPromocion: HistorialCanjePromocion[];
    canjesPuntos: HistorialCanjePuntos[];
    canjesCliente: HistorialCanjeCliente[];
    canjesUnificados: CanjeUnificado[];

    loadingEncargado: boolean;
    loadingPromocion: boolean;
    loadingPuntos: boolean;
    loadingCliente: boolean;
    loading: boolean;

    errorEncargado: string | null;
    errorPromocion: string | null;
    errorPuntos: string | null;
    errorCliente: string | null;
    error: string | null;

    tipoVista: TipoHistorialCanje;
    setTipoVista: (tipo: TipoHistorialCanje) => void;

    setLimite: (limite: number) => void;
    goNext: (siguienteCursor: number) => void;
    goPrev: () => void;
    setSorting: (sorting: SortingParams) => void;
    setFilters: (filters: FilterParams) => void;
    setSearch: (search: string) => void;
    setCategoria: (categoria: number | null) => void;

    refreshEncargado: () => Promise<unknown>;
    refreshPromocion: () => Promise<unknown>;
    refreshPuntos: () => Promise<unknown>;
    refreshCliente: () => Promise<unknown>;
    refreshAll: () => Promise<unknown>;
    isRefreshing: boolean;

    canjeService: CanjeService;
    getCanjeById: (id: string) => CanjeUnificado | undefined;
    canjesTotales: number;
    estadisticas: {
        totalCanjes: number;
        canjesEncargado: number;
        canjesPromocion: number;
        canjesPuntos: number;
    };
}

/** Las 4 queries de canjes (encargado/promocion/puntos/cliente), su unificación en `CanjeUnificado[]` y el `tableConfig` derivado. Sin mutations. */
export const useCanjesQueries = (config: UseCanjesQueriesConfig = {}): UseCanjesQueriesReturn => {
    const {
        apiBaseURL,
        initialPageSize = 10,
        enabled = true,
        autoRefresh = false,
        refreshInterval = 30000,
        tipoVista: initialTipoVista = 'encargado',
        initialCanjesCliente: initialCanjesClienteProp,
        initialCanjesEncargado: initialCanjesEncargadoProp,
        initialCanjesPromocion: initialCanjesPromocionProp,
        initialCanjesPuntos: initialCanjesPuntosProp,
        initialListParams,
        initialVista: initialVistaProp,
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
    const initialCanjesCliente =
        initialCanjesClienteProp ?? clientInitial?.canjesCliente;
    const initialCanjesEncargado =
        initialCanjesEncargadoProp ?? clientInitial?.canjesEncargado;
    const initialCanjesPromocion =
        initialCanjesPromocionProp ?? clientInitial?.canjesPromocion;
    const initialCanjesPuntos =
        initialCanjesPuntosProp ?? clientInitial?.canjesPuntos;

    const canjeService = useMemo(() =>
        new CanjeService(apiBaseURL || URI_API),
        [apiBaseURL]
    );

    const vistaFromUrl = syncUrl
        ? (urlState.getParam('vista') as TipoHistorialCanje | null)
        : null;
    const tipoVista: TipoHistorialCanje =
        vistaFromUrl &&
        ['encargado', 'promocion', 'puntos', 'cliente'].includes(vistaFromUrl)
            ? vistaFromUrl
            : initialVistaProp ?? initialTipoVista;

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

    const {
        data: responseEncargado,
        isLoading: loadingEncargado,
        error: errorEncargado,
        refetch: refetchEncargado
    } = useQuery({
        queryKey: ['canjes-encargado'],
        queryFn: () => canjeService.getHistorialCanjesEncargado(),
        enabled: enabled && tipoVista === 'encargado',
        staleTime: liveStaleTime(autoRefresh, refreshInterval),
        refetchInterval: autoRefresh ? refreshInterval : false,
        initialData: initialCanjesEncargado
            ? { historial_canjes: initialCanjesEncargado, mensaje: '' }
            : undefined,
    });

    const {
        data: responsePromocion,
        isLoading: loadingPromocion,
        error: errorPromocion,
        refetch: refetchPromocion
    } = useQuery({
        queryKey: ['canjes-promocion'],
        queryFn: () => canjeService.getHistorialCanjesPromocion(),
        enabled: enabled && tipoVista === 'promocion',
        staleTime: liveStaleTime(autoRefresh, refreshInterval),
        refetchInterval: autoRefresh ? refreshInterval : false,
        initialData: initialCanjesPromocion
            ? { historial_canjes: initialCanjesPromocion, mensaje: '' }
            : undefined,
    });

    const {
        data: responsePuntos,
        isLoading: loadingPuntos,
        error: errorPuntos,
        refetch: refetchPuntos
    } = useQuery({
        queryKey: ['canjes-puntos'],
        queryFn: () => canjeService.getHistorialCanjesPuntos(),
        enabled: enabled && tipoVista === 'puntos',
        staleTime: liveStaleTime(autoRefresh, refreshInterval),
        refetchInterval: autoRefresh ? refreshInterval : false,
        initialData: initialCanjesPuntos
            ? { historial_canjes: initialCanjesPuntos, mensaje: '' }
            : undefined,
    });

    const {
        data: responseCliente,
        isLoading: loadingCliente,
        error: errorCliente,
        refetch: refetchCliente
    } = useQuery({
        queryKey: ['canjes-cliente'],
        queryFn: () => canjeService.getHistorialCanjesCliente(),
        enabled: enabled && tipoVista === 'cliente',
        staleTime: liveStaleTime(autoRefresh, refreshInterval),
        refetchInterval: autoRefresh ? refreshInterval : false,
        initialData: initialCanjesCliente
            ? { historial_canjes: initialCanjesCliente, mensaje: '' }
            : undefined,
    });

    const canjesEncargado = useMemo(
        () => responseEncargado?.historial_canjes || [],
        [responseEncargado?.historial_canjes]
    );
    const canjesPromocion = useMemo(
        () => responsePromocion?.historial_canjes || [],
        [responsePromocion?.historial_canjes]
    );
    const canjesPuntos = useMemo(
        () => responsePuntos?.historial_canjes || [],
        [responsePuntos?.historial_canjes]
    );
    const canjesCliente = useMemo(
        () => responseCliente?.historial_canjes || [],
        [responseCliente?.historial_canjes]
    );

    const loading = useMemo(() =>
        loadingEncargado || loadingPromocion || loadingPuntos || loadingCliente,
        [loadingEncargado, loadingPromocion, loadingPuntos, loadingCliente]
    );

    const error = useMemo(
        () =>
            canjeViewError(tipoVista, {
                encargado: errorEncargado?.message,
                promocion: errorPromocion?.message,
                puntos: errorPuntos?.message,
                cliente: errorCliente?.message,
            }),
        [tipoVista, errorEncargado, errorPromocion, errorPuntos, errorCliente]
    );

    // Unificar canjes para la vista
    const canjesUnificados = useMemo((): CanjeUnificado[] => {
        let todosLosCanjes: CanjeUnificado[] = [];

        // Canjes de encargado (la vista "cliente" también se arma con canjesEncargado: así se
        // comportaba el hook original, no se tocó — ver P1.3 en PRE_MERGE_AUDIT.md)
        if (tipoVista === 'encargado' || tipoVista === 'cliente') {
            todosLosCanjes = [
                ...todosLosCanjes,
                ...canjesEncargado.map(canje => ({
                    id: `enc_${canje.can_nro_ticket}_${canje.can_fecha_canje}`,
                    tipo: 'encargado' as const,
                    fecha_canje: canje.can_fecha_canje,
                    nro_ticket: canje.can_nro_ticket,
                    codigo_publico: canje.cod_publico ?? '',
                    usu_dni: canje.usu_dni,
                    producto_nombre: canje.pro_nom,
                    producto_img: (canje as unknown as Record<string, unknown>).pro_url_foto as string | undefined,
                    encargado_nombre: `${canje.es_nom} ${canje.es_ape}`
                }))
            ];
        }

        // Canjes promocionales
        if (tipoVista === 'promocion') {
            todosLosCanjes = [
                ...todosLosCanjes,
                ...canjesPromocion.map(canje => ({
                    id: `prom_${canje.can_prom_nro_ticket}_${canje.can_prom_fecha_canje}`,
                    tipo: 'promocion' as const,
                    fecha_canje: canje.can_prom_fecha_canje,
                    nro_ticket: canje.can_prom_nro_ticket,
                    codigo_publico: canje.cod_prom_publico,
                    usu_dni: canje.usu_dni,
                    producto_nombre: canje.cod_prom_nom,
                    producto_img: (canje as unknown as Record<string, unknown>).pro_url_foto as string | undefined,
                    encargado_nombre: `${canje.es_nom} ${canje.es_ape}`
                }))
            ];
        }

        // Canjes de puntos
        if (tipoVista === 'puntos') {
            todosLosCanjes = [
                ...todosLosCanjes,
                ...canjesPuntos.map(canje => ({
                    id: `pun_${canje.cod_pun_publico}_${canje.can_pun_fecha_canje}`,
                    tipo: 'puntos' as const,
                    fecha_canje: canje.can_pun_fecha_canje,
                    codigo_publico: canje.cod_pun_publico,
                    usu_dni: canje.usu_dni
                }))
            ];
        }

        return todosLosCanjes.sort((a, b) =>
            new Date(b.fecha_canje).getTime() - new Date(a.fecha_canje).getTime()
        );
    }, [canjesEncargado, canjesPromocion, canjesPuntos, tipoVista]);

    // Aplicar filtros y procesamiento (search/categoría/sort local; paginación en URL)
    const processedData = useMemo(() => {
        const effectiveParams: ListSearchParams = {
            ...effectiveListParams,
            sort: sorting.sortBy ?? effectiveListParams.sort,
            order: sorting.sortOrder ?? effectiveListParams.order,
        };

        const { items, paginacion } = applyClientListParams({
            items: canjesUnificados,
            params: effectiveParams,
            searchFields: canjeSearchFields,
            categoryField: (canje) => canjeCategoryId(canje, productCatByName),
        });

        return { data: items, paginacion };
    }, [
        canjesUnificados,
        effectiveListParams,
        sorting.sortBy,
        sorting.sortOrder,
        productCatByName,
    ]);

    const tableConfig: TableConfig<CanjeUnificado> = useMemo(() => {
        const useSsrFallback =
            loading &&
            canjesUnificados.length === 0 &&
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
        canjesUnificados.length,
        initialSlice,
        initialListParams,
        effectiveListParams,
        processedData,
        error,
        sorting,
        filters,
        isRefreshing,
        urlState.canGoBack,
    ]);

    const setTipoVista = useCallback(
        (tipo: TipoHistorialCanje) => {
            if (syncUrl) {
                urlState.replaceParams({
                    vista: tipo,
                    search: '',
                    categoria: null,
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
        /* noop — filtros vía URL */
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

    const refreshEncargado = useCallback(async () => {
        return await refetchEncargado();
    }, [refetchEncargado]);

    const refreshPromocion = useCallback(async () => {
        return await refetchPromocion();
    }, [refetchPromocion]);

    const refreshPuntos = useCallback(async () => {
        return await refetchPuntos();
    }, [refetchPuntos]);

    const refreshCliente = useCallback(async () => {
        return await refetchCliente();
    }, [refetchCliente]);

    const refreshAll = useCallback(async () => {
        const refreshPromises: Promise<unknown>[] = [];
        setIsRefreshing(true);
        try {
            if (tipoVista === 'encargado') {
                refreshPromises.push(refetchEncargado({ throwOnError: true }));
            }
            if (tipoVista === 'promocion') {
                refreshPromises.push(refetchPromocion({ throwOnError: true }));
            }
            if (tipoVista === 'puntos') {
                refreshPromises.push(refetchPuntos({ throwOnError: true }));
            }
            if (tipoVista === 'cliente') {
                refreshPromises.push(refetchCliente({ throwOnError: true }));
            }
            // Sin throwOnError, refetch resuelve aunque falle.
            await Promise.all(refreshPromises);
        } finally {
            setIsRefreshing(false);
        }
    }, [refetchEncargado, refetchPromocion, refetchPuntos, refetchCliente, tipoVista]);

    const getCanjeById = useCallback((id: string): CanjeUnificado | undefined => {
        return canjesUnificados.find(canje => canje.id === id);
    }, [canjesUnificados]);

    const canjesTotales = useMemo(() => {
        return tableConfig.pagination.total ?? 0;
    }, [tableConfig.pagination.total]);

    const estadisticas = useMemo(() => {
        return {
            totalCanjes: canjesUnificados.length,
            canjesEncargado: canjesEncargado.length,
            canjesPromocion: canjesPromocion.length,
            canjesPuntos: canjesPuntos.length
        };
    }, [canjesUnificados.length, canjesEncargado.length, canjesPromocion.length, canjesPuntos.length]);

    return {
        tableConfig,
        canjesEncargado,
        canjesPromocion,
        canjesPuntos,
        canjesCliente,
        canjesUnificados,
        loadingEncargado,
        loadingPromocion,
        loadingPuntos,
        loadingCliente,
        loading,
        errorEncargado: errorEncargado?.message || null,
        errorPromocion: errorPromocion?.message || null,
        errorPuntos: errorPuntos?.message || null,
        errorCliente: errorCliente?.message || null,
        error,
        tipoVista,
        setTipoVista,
        setLimite,
        goNext,
        goPrev,
        setSorting: setSortingCallback,
        setFilters: setFiltersCallback,
        setSearch,
        setCategoria,
        refreshEncargado,
        refreshPromocion,
        refreshPuntos,
        refreshCliente,
        refreshAll,
        isRefreshing,
        canjeService,
        getCanjeById,
        canjesTotales,
        estadisticas,
    };
};
