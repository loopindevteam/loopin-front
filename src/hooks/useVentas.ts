"use client";
import { useState, useCallback, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { VentaService } from '../services/venta.service';
import { URI_API } from "@/data/utils";
import { logger } from '@/utils/logger';
import {
    Compra,
    CompraFormData,
    CompraAltaResponse,
    CompraAnularResponse
} from '../types/venta';
import {
    anularVentaAction,
    createVentaAction,
} from '@/actions/encargado/ventas';
import { unwrapActionResult } from '@/types/api/action-result';
import type { ComprasHistorialResponse } from '@/types/venta';
import type { ComprasHistorialApiResponse } from '@/lib/server/queries/ventas';
import type { ListSearchParams } from '@/lib/server/page/parseListSearchParams';
import { useEffectiveListParams } from '@/lib/client/useEffectiveListParams';
import { listParamsMatch } from '@/lib/pagination/cursorUrlPagination';
import { filterApiPageLocal } from '@/lib/pagination/filterApiPageLocal';
import type { TableConfig, SortingParams } from '@/types/common.types';
import { compraSearchFields } from '@/lib/ventas/ventasListUtils';
import { listTableQueryOptions } from '@/lib/react-query/listTableQueryOptions';
import { invalidateSidebarCounts } from '@/hooks/business/useSidebarCounts';

export interface UseVentasConfig {
    apiBaseURL?: string;
    enabled?: boolean;
    autoRefresh?: boolean;
    refreshInterval?: number;
    initialApiPage?: ComprasHistorialApiResponse;
    initialHistorial?: ComprasHistorialResponse;
    initialListParams?: ListSearchParams;
}

export interface UseVentasReturn {
    compras: Compra[];
    loading: boolean;
    error: string | null;
    createVenta: (data: CompraFormData) => Promise<CompraAltaResponse>;
    anularVenta: (idCompra: number) => Promise<CompraAnularResponse>;
    refresh: () => Promise<void>;
    isCreating: boolean;
    isAnulando: boolean;
    ventaService: VentaService;
    isRefreshing: boolean;
    getCompraByTicket: (ticket: string) => Compra | undefined;
    comprasTotales: number;
    setSearch: (term: string) => void;
    setLimite: (limite: number) => void;
    goNext: (siguienteCursor: number) => void;
    goPrev: () => void;
    setSorting: (sorting: SortingParams) => void;
    tableConfig: TableConfig<Compra>;
}

export const useVentas = (config: UseVentasConfig = {}): UseVentasReturn => {
    const {
        apiBaseURL,
        enabled = true,
        autoRefresh = false,
        refreshInterval = 30000,
        initialApiPage: initialApiPageProp,
        initialListParams,
    } = config;

    const syncUrl = Boolean(initialListParams);
    const urlState = useEffectiveListParams(
        syncUrl
            ? {
                  limite: initialListParams?.limite ?? 50,
                  serverListParams: initialListParams,
              }
            : { enabled: false }
    );
    const effectiveListParams = useMemo(
        () =>
            syncUrl
                ? urlState.effectiveListParams
                : { limite: 50, search: '', order: 'asc' as const },
        [syncUrl, urlState.effectiveListParams]
    );

    const queryClient = useQueryClient();
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [sorting, setSorting] = useState<SortingParams>(() =>
        effectiveListParams.sort
            ? { sortBy: effectiveListParams.sort, sortOrder: effectiveListParams.order }
            : {}
    );

    const ventaService = useMemo(
        () => new VentaService(apiBaseURL || URI_API),
        [apiBaseURL]
    );

    const {
        data: apiPage,
        isLoading: loading,
        error: queryError,
        refetch,
    } = useQuery({
        // Una sola página en cache: search/cursor/limite se aplican en cliente (API puede devolver todo).
        queryKey: ['compras-historial'],
        queryFn: () =>
            ventaService.getVentasPage(
                effectiveListParams.cursor ?? null,
                effectiveListParams.limite
            ),
        enabled,
        ...listTableQueryOptions,
        refetchInterval: autoRefresh ? refreshInterval : false,
        initialData:
            initialApiPageProp &&
            initialListParams &&
            listParamsMatch(effectiveListParams, initialListParams)
                ? initialApiPageProp
                : undefined,
    });

    const processedData = useMemo(() => {
        const { data, paginacion } = filterApiPageLocal({
            items: apiPage?.compras ?? [],
            params: {
                ...effectiveListParams,
                sort: sorting.sortBy ?? effectiveListParams.sort,
                order: sorting.sortOrder ?? effectiveListParams.order,
            },
            apiPag: apiPage?.paginacion,
            filterOptions: { searchFields: compraSearchFields },
        });
        return { data, paginacion };
    }, [apiPage, effectiveListParams, sorting.sortBy, sorting.sortOrder]);

    const error = useMemo(() => queryError?.message || null, [queryError]);

    const tableConfig: TableConfig<Compra> = useMemo(() => {
        const { data, paginacion } = processedData;

        return {
            data,
            loading: (loading && !apiPage) || isRefreshing,
            error,
            pagination: {
                limite: paginacion.limite,
                hay_mas: paginacion.hay_mas,
                siguiente_cursor: paginacion.siguiente_cursor,
                canGoBack: urlState.canGoBack,
                count: paginacion.count,
                total: paginacion.total,
            },
            sorting,
            filters: { search: effectiveListParams.search },
        };
    }, [
        processedData,
        loading,
        apiPage,
        isRefreshing,
        error,
        sorting,
        effectiveListParams.search,
        urlState.canGoBack,
    ]);

    const createCompraMutation = useMutation({
        mutationFn: async (data: CompraFormData) =>
            unwrapActionResult(await createVentaAction(data)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['compras-historial'] });
            void invalidateSidebarCounts(queryClient);
        },
    });

    const anularCompraMutation = useMutation({
        mutationFn: async (idCompra: number) =>
            unwrapActionResult(await anularVentaAction(idCompra)),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['compras-historial'] });
            void invalidateSidebarCounts(queryClient);
        },
        onError: (mutationError: unknown, idCompra) => {
            logger.error('[useVentas] Error al anular compra', mutationError, {
                category: 'api',
                idCompra,
            });
        },
    });

    const createVenta = useCallback(
        (data: CompraFormData) => createCompraMutation.mutateAsync(data),
        [createCompraMutation]
    );

    const anularVenta = useCallback(
        (idCompra: number) => anularCompraMutation.mutateAsync(idCompra),
        [anularCompraMutation]
    );

    const refresh = useCallback(async (): Promise<void> => {
        setIsRefreshing(true);
        try {
            // Sin throwOnError, refetch resuelve aunque falle y el "Refrescar"
            // de la tabla confirmaría una recarga que no pasó.
            await refetch({ throwOnError: true });
        } finally {
            setIsRefreshing(false);
        }
    }, [refetch]);

    const getCompraByTicket = useCallback(
        (ticket: string) =>
            (apiPage?.compras ?? []).find((compra) => compra.com_nro_ticket === ticket),
        [apiPage?.compras]
    );

    const setSearch = useCallback(
        (term: string) => {
            if (syncUrl) urlState.setSearch(term);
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

    const setSortingCallback = useCallback(
        (newSorting: SortingParams) => {
            setSorting(newSorting);
            if (syncUrl) {
                urlState.setSorting(newSorting.sortBy, newSorting.sortOrder ?? 'asc');
            }
        },
        [syncUrl, urlState]
    );

    const comprasTotales = processedData.paginacion.total;

    return {
        compras: tableConfig.data,
        loading: tableConfig.loading,
        error,
        createVenta,
        anularVenta,
        refresh,
        isCreating: createCompraMutation.isPending,
        isAnulando: anularCompraMutation.isPending,
        ventaService,
        getCompraByTicket,
        comprasTotales,
        setSearch,
        setLimite,
        goNext,
        goPrev,
        setSorting: setSortingCallback,
        tableConfig,
        isRefreshing,
    };
};
