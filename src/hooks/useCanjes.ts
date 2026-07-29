"use client";
import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CanjeService } from '@/services/canje.service';
import {
    canjearCodigoClienteAction,
    canjearCodigoPromocionAction,
    canjearCodigoPuntosAction,
    validarCodigoClienteAction,
    validarCodigoPromocionAction,
} from '@/actions/encargado/canjes';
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
import { invalidateSidebarCounts } from '@/hooks/business/useSidebarCounts';
import {
    CanjeUnificado,
    TipoHistorialCanje,
    HistorialCanjeEncargado,
    HistorialCanjePromocion,
    HistorialCanjePuntos,
    HistorialCanjeCliente,
    HistorialTarjeta,
    CanjearCodigoClienteRequest,
    CanjearCodigoPromocionRequest,
    CanjearCodigoPuntosRequest,
    ValidarCodigoClienteResponse,
    ValidarCodigoPromocionResponse
} from '@/types/canje';

export interface UseCanjesConfig {
    apiBaseURL?: string;
    initialPageSize?: number;
    enabled?: boolean;
    autoRefresh?: boolean;
    refreshInterval?: number;
    tarjetaId?: number;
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

export interface UseCanjesReturn {
    // Configuración de tabla
    tableConfig: TableConfig<CanjeUnificado>;

    // Datos originales
    canjesEncargado: HistorialCanjeEncargado[];
    canjesPromocion: HistorialCanjePromocion[];
    canjesPuntos: HistorialCanjePuntos[];
    canjesCliente: HistorialCanjeCliente[];
    historialTarjeta: HistorialTarjeta[];
    canjesUnificados: CanjeUnificado[];

    // Estados de carga principales
    loadingEncargado: boolean;
    loadingPromocion: boolean;
    loadingPuntos: boolean;
    loadingCliente: boolean;
    loadingTarjeta: boolean;
    loading: boolean;

    // Estados de error principales
    errorEncargado: string | null;
    errorPromocion: string | null;
    errorPuntos: string | null;
    errorCliente: string | null;
    errorTarjeta: string | null;
    error: string | null;

    // Filtros y vista
    tipoVista: TipoHistorialCanje;
    setTipoVista: (tipo: TipoHistorialCanje) => void;

    // Paginación y filtros
    setLimite: (limite: number) => void;
    goNext: (siguienteCursor: number) => void;
    goPrev: () => void;
    setSorting: (sorting: SortingParams) => void;
    setFilters: (filters: FilterParams) => void;
    setSearch: (search: string) => void;
    setCategoria: (categoria: number | null) => void;
    // Funciones de validación
    validarCodigoCliente: (codigo: string, dni: string) => Promise<ValidarCodigoClienteResponse>;
    validarCodigoPromocion: (codigo: string, dni: string) => Promise<ValidarCodigoPromocionResponse>;

    // Estados de validación
    isValidandoCliente: boolean;
    isValidandoPromocion: boolean;
    isValidando: boolean;
    errorValidacionCliente: string | null;
    errorValidacionPromocion: string | null;

    // Datos de validación
    datosValidacionCliente: ValidarCodigoClienteResponse | null;
    datosValidacionPromocion: ValidarCodigoPromocionResponse | null;

    // Reset validaciones
    resetValidaciones: () => void;

    // =================== CANJES ===================
    // Acciones de canje
    canjearCodigoCliente: (data: CanjearCodigoClienteRequest) => Promise<void>;
    canjearCodigoPromocion: (data: CanjearCodigoPromocionRequest) => Promise<void>;
    canjearCodigoPuntos: (data: CanjearCodigoPuntosRequest) => Promise<unknown>;


    // Estados de mutaciones de canje
    isCanjeandoCliente: boolean;
    isCanjeandoPromocion: boolean;
    isCanjeandoPuntos: boolean;
    isCanjeing: boolean;

    // =================== REFRESH ===================
    // Refresh functions
    refreshEncargado: () => Promise<unknown>;
    refreshPromocion: () => Promise<unknown>;
    refreshPuntos: () => Promise<unknown>;
    refreshCliente: () => Promise<unknown>;
    refreshTarjeta: () => Promise<unknown>;
    refreshAll: () => Promise<unknown>;
    isRefreshing: boolean;

    // =================== UTILIDADES ===================
    // Servicio para uso externo
    canjeService: CanjeService;

    // Utilidades
    getCanjeById: (id: string) => CanjeUnificado | undefined;
    canjesTotales: number;
    estadisticas: {
        totalCanjes: number;
        canjesEncargado: number;
        canjesPromocion: number;
        canjesPuntos: number;
    };
}

export const useCanjes = (config: UseCanjesConfig = {}): UseCanjesReturn => {
    const {
        apiBaseURL,
        initialPageSize = 10,
        enabled = true,
        autoRefresh = false,
        refreshInterval = 30000,
        tarjetaId,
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

    const queryClient = useQueryClient();
    const clientInitial = useInitialData();
    const initialCanjesCliente =
        initialCanjesClienteProp ?? clientInitial?.canjesCliente;
    const initialCanjesEncargado =
        initialCanjesEncargadoProp ?? clientInitial?.canjesEncargado;
    const initialCanjesPromocion =
        initialCanjesPromocionProp ?? clientInitial?.canjesPromocion;
    const initialCanjesPuntos =
        initialCanjesPuntosProp ?? clientInitial?.canjesPuntos;

    // Instancia del servicio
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

    // Estados para almacenar datos de validación
    const [datosValidacionCliente, setDatosValidacionCliente] = useState<ValidarCodigoClienteResponse | null>(null);
    const [datosValidacionPromocion, setDatosValidacionPromocion] = useState<ValidarCodigoPromocionResponse | null>(null);

    // =================== QUERIES PRINCIPALES ===================

    // Query para canjes de encargado - SOLO cuando es vista encargado o cliente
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

    // Query para canjes promocionales - SOLO cuando es vista promocion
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

    // Query para canjes de puntos - SOLO cuando es vista puntos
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

    // Query para canjes de cliente - SOLO cuando es vista cliente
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

    // Query para historial de tarjeta - SOLO cuando hay tarjetaId
    const {
        data: responseTarjeta,
        isLoading: loadingTarjeta,
        error: errorTarjeta,
        refetch: refetchTarjeta
    } = useQuery({
        queryKey: ['historial-tarjeta', tarjetaId],
        queryFn: () => tarjetaId ? canjeService.getHistorialTarjeta(tarjetaId) : Promise.resolve({ historial_tarjeta: [], mensaje: '' }),
        enabled: enabled && !!tarjetaId,
        staleTime: liveStaleTime(autoRefresh, refreshInterval),
        refetchInterval: autoRefresh ? refreshInterval : false,
    });

    // =================== MUTACIONES DE VALIDACIÓN ===================

    // Mutación para validar código de cliente
    const validacionClienteMutation = useMutation({
        mutationFn: async ({ codigo, dni }: { codigo: string; dni: string }) => {
            return await validarCodigoClienteAction(codigo, dni);
        },
        onSuccess: (data) => {
            setDatosValidacionCliente(data);
            setDatosValidacionPromocion(null);
        },
        onError: (error: unknown) => {
            setDatosValidacionCliente(null);
            const message = error instanceof Error ? error.message : 'Error al validar código de cliente';
            throw new Error(message);
        }
    });

    // Mutación para validar código promocional
    const validacionPromocionMutation = useMutation({
        mutationFn: async ({ codigo, dni }: { codigo: string; dni: string }) => {
            return await validarCodigoPromocionAction(codigo, dni);
        },
        onSuccess: (data) => {
            setDatosValidacionPromocion(data);
            setDatosValidacionCliente(null);
        },
        onError: (error: unknown) => {
            setDatosValidacionPromocion(null);
            const message = error instanceof Error ? error.message : 'Error al validar código promocional';
            throw new Error(message);
        }
    });

    // =================== MUTACIONES DE CANJE ===================

    const canjeClienteMutation = useMutation({
        mutationFn: async (data: CanjearCodigoClienteRequest) => {
            return await canjearCodigoClienteAction(data);
        },
        onSuccess: () => {
            // Solo invalidar la vista actual
            if (tipoVista === 'encargado') {
                queryClient.invalidateQueries({ queryKey: ['canjes-encargado'] });
            }
            if (tipoVista === 'cliente') {
                queryClient.invalidateQueries({ queryKey: ['canjes-cliente'] });
            }
            void invalidateSidebarCounts(queryClient);
            setDatosValidacionCliente(null);
        },
        onError: (error: unknown) => {
            const message = error instanceof Error ? error.message : 'Error al canjear código de cliente';
            throw new Error(message);
        }
    });

    const canjePromocionMutation = useMutation({
        mutationFn: async (data: CanjearCodigoPromocionRequest) => {
            return await canjearCodigoPromocionAction(data);
        },
        onSuccess: () => {
            // Solo invalidar cuando estamos en vista promocion
            if (tipoVista === 'promocion') {
                queryClient.invalidateQueries({ queryKey: ['canjes-promocion'] });
            }
            void invalidateSidebarCounts(queryClient);
            setDatosValidacionPromocion(null);
        },
        onError: (error: unknown) => {
            const message = error instanceof Error ? error.message : 'Error al canjear código promocional';
            throw new Error(message);
        }
    });

    // Mutación para canjear código de puntos
    const canjePuntosMutation = useMutation({
        mutationFn: async (data: CanjearCodigoPuntosRequest) => {
            return await canjearCodigoPuntosAction(data);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['canjes-puntos'] });
            if (tarjetaId) {
                queryClient.invalidateQueries({ queryKey: ['historial-tarjeta', tarjetaId] });
            }
            void invalidateSidebarCounts(queryClient);
        },
        onError: (error: unknown) => {
            const message = error instanceof Error ? error.message : 'Error al canjear código de puntos';
            throw new Error(message);
        }
    });

    // =================== DATOS COMPUTADOS ===================

    // Datos de canjes (useMemo para referencias estables y evitar re-renders)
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
    const historialTarjeta = useMemo(
        () => responseTarjeta?.historial_tarjeta || [],
        [responseTarjeta?.historial_tarjeta]
    );

    // Estados computados de loading
    const loading = useMemo(() =>
        loadingEncargado || loadingPromocion || loadingPuntos || loadingCliente || loadingTarjeta,
        [loadingEncargado, loadingPromocion, loadingPuntos, loadingCliente, loadingTarjeta]
    );

    // Estados computados de error
    const error = useMemo(() => {
        const encError = errorEncargado?.message;
        const promError = errorPromocion?.message;
        const puntosError = errorPuntos?.message;
        const clienteError = errorCliente?.message;
        const tarjetaError = errorTarjeta?.message;
        return encError || promError || puntosError || clienteError || tarjetaError || null;
    }, [errorEncargado, errorPromocion, errorPuntos, errorCliente, errorTarjeta]);

    // Estados de validación
    const isValidandoCliente = validacionClienteMutation.isPending;
    const isValidandoPromocion = validacionPromocionMutation.isPending;
    const isValidando = isValidandoCliente || isValidandoPromocion;
    const errorValidacionCliente = validacionClienteMutation.error instanceof Error
        ? validacionClienteMutation.error.message
        : null;
    const errorValidacionPromocion = validacionPromocionMutation.error instanceof Error
        ? validacionPromocionMutation.error.message
        : null;

    // Estados de canje
    const isCanjeandoCliente = canjeClienteMutation.isPending;
    const isCanjeandoPromocion = canjePromocionMutation.isPending;
    const isCanjeandoPuntos = canjePuntosMutation.isPending;
    const isCanjeing = isCanjeandoCliente || isCanjeandoPromocion || isCanjeandoPuntos;

    // Función para normalizar texto en búsquedas
    const normalizeText = useCallback((text: string): string => {
        return text
            .toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^\w\s]/g, '')
            .trim();
    }, []);

    // Unificar canjes para la vista
    const canjesUnificados = useMemo((): CanjeUnificado[] => {
        let todosLosCanjes: CanjeUnificado[] = [];

        // Canjes de encargado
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
                    producto_nombre: canje.pro_nom,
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

        // Ordenar por fecha descendente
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

    // =================== FUNCIONES CALLBACK ===================

    // Funciones para actualizar estado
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

    // Funciones de validación
    const validarCodigoCliente = useCallback(async (codigo: string, dni: string): Promise<ValidarCodigoClienteResponse> => {
        return await validacionClienteMutation.mutateAsync({ codigo, dni });
    }, [validacionClienteMutation]);

    const validarCodigoPromocion = useCallback(async (codigo: string, dni: string): Promise<ValidarCodigoPromocionResponse> => {
        return await validacionPromocionMutation.mutateAsync({ codigo, dni });
    }, [validacionPromocionMutation]);

    // Función para resetear validaciones
    const resetValidaciones = useCallback(() => {
        setDatosValidacionCliente(null);
        setDatosValidacionPromocion(null);
        validacionClienteMutation.reset();
        validacionPromocionMutation.reset();
    }, [validacionClienteMutation, validacionPromocionMutation]);

    // Funciones de canje
    const canjearCodigoCliente = useCallback(async (data: CanjearCodigoClienteRequest) => {
        await canjeClienteMutation.mutateAsync(data);
    }, [canjeClienteMutation]);

    const canjearCodigoPromocion = useCallback(async (data: CanjearCodigoPromocionRequest) => {
        await canjePromocionMutation.mutateAsync(data);
    }, [canjePromocionMutation]);

    const canjearCodigoPuntos = useCallback(async (data: CanjearCodigoPuntosRequest) => {
        return await canjePuntosMutation.mutateAsync(data); // ← Agregar return
    }, [canjePuntosMutation]);

    // Funciones de refresh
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

    const refreshTarjeta = useCallback(async () => {
        return await refetchTarjeta();
    }, [refetchTarjeta]);

    const refreshAll = useCallback(async () => {
        const refreshPromises: Promise<unknown>[] = [];
        setIsRefreshing(true);
        try {
            if (tipoVista === 'encargado') {
                refreshPromises.push(refetchEncargado());
            }
            if (tipoVista === 'promocion') {
                refreshPromises.push(refetchPromocion());
            }
            if (tipoVista === 'puntos') {
                refreshPromises.push(refetchPuntos());
            }
            if (tipoVista === 'cliente') {
                refreshPromises.push(refetchCliente());
            }
            if (tarjetaId) {
                refreshPromises.push(refetchTarjeta());
            }
            await Promise.all(refreshPromises);
        } finally {
            setIsRefreshing(false);
        }
    }, [refetchEncargado, refetchPromocion, refetchPuntos, refetchCliente, refetchTarjeta, tarjetaId, tipoVista]);

    // Función para buscar canje por ID
    const getCanjeById = useCallback((id: string): CanjeUnificado | undefined => {
        return canjesUnificados.find(canje => canje.id === id);
    }, [canjesUnificados]);

    // Total de canjes
    const canjesTotales = useMemo(() => {
        return tableConfig.pagination.total ?? 0;
    }, [tableConfig.pagination.total]);

    // Estadísticas
    const estadisticas = useMemo(() => {
        return {
            totalCanjes: canjesUnificados.length,
            canjesEncargado: canjesEncargado.length,
            canjesPromocion: canjesPromocion.length,
            canjesPuntos: canjesPuntos.length
        };
    }, [canjesUnificados.length, canjesEncargado.length, canjesPromocion.length, canjesPuntos.length]);

    return {
        // Configuración de tabla
        tableConfig,

        // Datos originales
        canjesEncargado,
        canjesPromocion,
        canjesPuntos,
        canjesCliente,
        historialTarjeta,
        canjesUnificados,

        // Estados de carga principales
        loadingEncargado,
        loadingPromocion,
        loadingPuntos,
        loadingCliente,
        loadingTarjeta,
        loading,

        // Estados de error principales
        errorEncargado: errorEncargado?.message || null,
        errorPromocion: errorPromocion?.message || null,
        errorPuntos: errorPuntos?.message || null,
        errorCliente: errorCliente?.message || null,
        errorTarjeta: errorTarjeta?.message || null,
        error,

        // Filtros y vista
        tipoVista,
        setTipoVista,

        // Paginación y filtros
        setLimite,
        goNext,
        goPrev,
        setSorting: setSortingCallback,
        setFilters: setFiltersCallback,
        setSearch,
        setCategoria,

        // =================== VALIDACIONES ===================
        // Funciones de validación
        validarCodigoCliente,
        validarCodigoPromocion,

        // Estados de validación
        isValidandoCliente,
        isValidandoPromocion,
        isValidando,
        errorValidacionCliente,
        errorValidacionPromocion,

        // Datos de validación
        datosValidacionCliente,
        datosValidacionPromocion,

        // Reset validaciones
        resetValidaciones,

        // =================== CANJES ===================
        // Funciones de canje
        canjearCodigoCliente,
        canjearCodigoPromocion,
        canjearCodigoPuntos,

        // Estados de mutaciones de canje
        isCanjeandoCliente,
        isCanjeandoPromocion,
        isCanjeandoPuntos,
        isCanjeing,

        // =================== REFRESH ===================
        refreshEncargado,
        refreshPromocion,
        refreshPuntos,
        refreshCliente,
        refreshTarjeta,
        refreshAll,
        isRefreshing,

        // =================== UTILIDADES ===================
        canjeService,
        getCanjeById,
        canjesTotales,
        estadisticas
    };
};