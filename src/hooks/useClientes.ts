"use client";

import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClienteService } from '../services/cliente.service';
import {
    ClienteCompleto,
    ClienteFormData,
    ClienteEndpoints
} from '../types/clienteCompleto';
import {
    SortingParams,
    FilterParams,
    TableConfig
} from '../types/common.types';
import { logger } from '@/utils/logger';
import { useInitialData } from '@/lib/client/InitialDataContext';
import type { ClienteApiResponse } from '@/types/clienteCompleto';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { useEffectiveListParams } from '@/lib/client/useEffectiveListParams';
import { listParamsMatch } from '@/lib/pagination/cursorUrlPagination';
import { applyClientListParams } from '@/lib/server/page/applyClientListParams';
import { listTableQueryOptions } from '@/lib/react-query/listTableQueryOptions';
import { invalidateSidebarCounts } from '@/hooks/business/useSidebarCounts';

export interface UseClientesConfig {
    endpoints?: Partial<ClienteEndpoints>;
    initialLimite?: number;
    activos?: boolean;
    enabled?: boolean;
    initialData?: ClienteApiResponse;
    initialListParams?: ListSearchParams;
    activosInicial?: boolean;
}

export interface UseClientesReturn {
    tableConfig: TableConfig<ClienteCompleto>;
    setLimite: (limite: number) => void;
    goNext: (siguienteCursor: number) => void;
    goPrev: () => void;
    setSorting: (sorting: SortingParams) => void;
    setFilters: (filters: FilterParams) => void;
    setSearch: (search: string) => void;
    createCliente: (data: ClienteFormData) => Promise<void>;
    updateCliente: (id: number, data: ClienteFormData) => Promise<void>;
    deleteCliente: (id: number) => Promise<void>;
    refresh: () => Promise<void>;
    getClienteById: (id: number) => ClienteCompleto | undefined;
    isCreating: boolean;
    isUpdating: boolean;
    isDeleting: boolean;
    clientesTotales: number;
    getClienteByDni: (dni: string) => ClienteCompleto | null;
    validateDniCliente: (dni: string) => boolean;
    isRefreshing: boolean;
    activos: boolean;
    setActivos: (activos: boolean) => void;
}

export const useClientes = (config: UseClientesConfig = {}): UseClientesReturn => {
    const {
        endpoints,
        initialLimite = 15,
        activos = true,
        enabled = true,
        initialData: initialDataProp,
        initialListParams,
        activosInicial = true,
    } = config;

    const syncUrl = Boolean(initialListParams);
    const urlState = useEffectiveListParams(
        syncUrl
            ? {
                  limite: initialListParams?.limite ?? initialLimite,
                  serverListParams: initialListParams,
              }
            : { enabled: false }
    );

    const effectiveListParams = useMemo(
        () =>
            syncUrl
                ? urlState.effectiveListParams
                : { limite: initialLimite, search: '', order: 'asc' as const },
        [syncUrl, urlState.effectiveListParams, initialLimite]
    );

    const activosFromUrl = syncUrl
        ? urlState.getParam('activos') !== '0'
        : activosInicial;
    const activosEffective = syncUrl ? activosFromUrl : activos;

    const queryClient = useQueryClient();
    const clientInitial = useInitialData();
    const initialData =
        initialDataProp ??
        (activosEffective ? clientInitial?.clientesActivos : undefined);
    const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;

    const clienteService = useMemo(
        () => new ClienteService(URI_API, endpoints),
        [endpoints, URI_API]
    );

    const [sorting, setSorting] = useState<SortingParams>(() =>
        effectiveListParams.sort
            ? { sortBy: effectiveListParams.sort, sortOrder: effectiveListParams.order }
            : {}
    );
    const [isRefreshing, setIsRefreshing] = useState(false);

    const filters: FilterParams = useMemo(
        () => ({ search: effectiveListParams.search }),
        [effectiveListParams.search]
    );

    const {
        data: response,
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['clientes', activosEffective],
        queryFn: () => clienteService.getClientes(activosEffective),
        enabled,
        ...listTableQueryOptions,
        initialData:
            initialData &&
            activosEffective === activosInicial &&
            initialListParams &&
            listParamsMatch(effectiveListParams, initialListParams)
                ? initialData
                : undefined,
    });

    const serverData = useMemo(() => response?.clientes || [], [response?.clientes]);

    const clienteSearchFields = useCallback(
        (cliente: ClienteCompleto) => [cliente.cli_nom, cliente.cli_ape],
        []
    );

    const processedData = useMemo(() => {
        const { items, paginacion } = applyClientListParams({
            items: serverData,
            params: {
                ...effectiveListParams,
                sort: sorting.sortBy ?? effectiveListParams.sort,
                order: sorting.sortOrder ?? effectiveListParams.order,
            },
            searchFields: clienteSearchFields,
        });

        return { data: items, paginacion };
    }, [
        serverData,
        effectiveListParams,
        sorting.sortBy,
        sorting.sortOrder,
        clienteSearchFields,
    ]);

    const getClienteById = useCallback(
        (id: number) => serverData.find((cliente) => cliente.cli_id === id),
        [serverData]
    );

    const tableConfig: TableConfig<ClienteCompleto> = useMemo(
        () => ({
            data: processedData.data,
            loading: isLoading || isRefreshing,
            error: error?.message || null,
            pagination: {
                limite: processedData.paginacion.limite,
                hay_mas: processedData.paginacion.hay_mas,
                siguiente_cursor: processedData.paginacion.siguiente_cursor,
                canGoBack: urlState.canGoBack,
                count: processedData.paginacion.count,
                total: processedData.paginacion.total,
            },
            sorting,
            filters,
        }),
        [processedData, isLoading, isRefreshing, error, urlState.canGoBack, sorting, filters]
    );

    const createMutation = useMutation({
        mutationFn: async (_data: ClienteFormData): Promise<void> => {
            throw new Error('Crear cliente no implementado en servicio actual');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clientes'] });
            void invalidateSidebarCounts(queryClient);
        },
        onError: (err) => {
            logger.error('❌ Error creando cliente:', err);
            throw err;
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id: _id, data: _data }: { id: number; data: ClienteFormData }) => {
            throw new Error('Actualizar cliente no implementado en servicio actual');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clientes'] });
            void invalidateSidebarCounts(queryClient);
        },
        onError: (err) => {
            logger.error('❌ Error actualizando cliente:', err);
            throw err;
        },
    });

    const deleteMutation = useMutation({
        mutationFn: async (_id: number) => {
            throw new Error('Eliminar cliente no implementado en servicio actual');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['clientes'] });
            void invalidateSidebarCounts(queryClient);
        },
        onError: (err) => {
            logger.error('❌ Error eliminando cliente:', err);
            throw err;
        },
    });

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

    const setSortingCallback = useCallback(
        (newSorting: SortingParams) => {
            setSorting(newSorting);
            if (syncUrl) {
                urlState.setSorting(newSorting.sortBy, newSorting.sortOrder ?? 'asc');
            }
        },
        [syncUrl, urlState]
    );

    const setFiltersCallback = useCallback((_newFilters: FilterParams) => {}, []);

    const setSearch = useCallback(
        (search: string) => {
            if (syncUrl) urlState.setSearch(search);
        },
        [syncUrl, urlState]
    );

    const setActivos = useCallback(
        (activosFlag: boolean) => {
            if (syncUrl) {
                urlState.replaceParams({
                    activos: activosFlag ? '1' : '0',
                    cursor: null,
                });
            }
        },
        [syncUrl, urlState]
    );

    const createCliente = useCallback(
        (data: ClienteFormData) => createMutation.mutateAsync(data),
        [createMutation]
    );
    const updateCliente = useCallback(
        (id: number, data: ClienteFormData) => updateMutation.mutateAsync({ id, data }),
        [updateMutation]
    );
    const deleteCliente = useCallback(
        (id: number) => deleteMutation.mutateAsync(id),
        [deleteMutation]
    );

    const refresh = useCallback(async () => {
        setIsRefreshing(true);
        try {
            // Sin throwOnError, refetch resuelve aunque falle y el "Refrescar"
            // de la tabla confirmaría una recarga que no pasó.
            await refetch({ throwOnError: true });
        } finally {
            setIsRefreshing(false);
        }
    }, [refetch]);

    const clientesTotales = tableConfig.pagination.total ?? 0;

    const validateDniCliente = useCallback((_dni: string): boolean => {
        void _dni;
        logger.warn('validateDniCliente: DNI no disponible en ClienteCompleto');
        return false;
    }, []);

    const getClienteByDni = useCallback((_dni: string): ClienteCompleto | null => {
        void _dni;
        logger.warn('getClienteByDni: DNI no disponible en ClienteCompleto');
        return null;
    }, []);

    return {
        tableConfig,
        setLimite,
        goNext,
        goPrev,
        setSorting: setSortingCallback,
        setFilters: setFiltersCallback,
        setSearch,
        createCliente,
        updateCliente,
        deleteCliente,
        refresh,
        getClienteById,
        isCreating: createMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
        clientesTotales,
        getClienteByDni,
        validateDniCliente,
        isRefreshing,
        activos: activosEffective,
        setActivos,
    };
};
