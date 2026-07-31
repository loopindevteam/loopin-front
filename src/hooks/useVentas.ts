"use client";
import React, { useState, useCallback, useMemo } from 'react';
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

export interface UseVentasConfig {
    apiBaseURL?: string;
    enabled?: boolean;
    autoRefresh?: boolean;
    refreshInterval?: number;
}

export interface UseVentasReturn {
    // Datos
    compras: Compra[];

    // Estados de carga
    loading: boolean;
    isFetching: boolean;

    // Estados de error
    error: string | null;

    // Acciones CRUD
    createVenta: (data: CompraFormData) => Promise<CompraAltaResponse>;
    anularVenta: (idCompra: number) => Promise<CompraAnularResponse>;

    // Refresh
    refresh: () => Promise<void>;

    // Estados de mutaciones
    isCreating: boolean;
    isAnulando: boolean;

    // Servicio para uso externo
    ventaService: VentaService;
    isRefreshing: boolean;

    // Utilidades
    getCompraByTicket: (ticket: string) => Compra | undefined;
    comprasTotales: number;
    setSearch: (term: string) => void;
}

export const useVentas = (config: UseVentasConfig = {}): UseVentasReturn => {
    const {
        apiBaseURL,
        enabled = true,
        autoRefresh = false,
        refreshInterval = 30000
    } = config;

    const queryClient = useQueryClient();

    // Estado para búsqueda
    const [searchTerm, setSearchTerm] = useState('');
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Instancia del servicio
    const ventaService = useMemo(() =>
        new VentaService(apiBaseURL || URI_API),
        [apiBaseURL]
    );

    // Query para obtener historial de compras
    const {
        data: responseCompras,
        isLoading: loading,
        isFetching,
        error: queryError,
        refetch
    } = useQuery({
        queryKey: ['compras-historial'],
        queryFn: () => ventaService.getVentas(),
        enabled,
        staleTime: autoRefresh ? refreshInterval : 60 * 1000, // 1 min; invalidar tras crear/anular
        gcTime: 10 * 60 * 1000, // 10 minutos
        retry: 2,
        refetchInterval: autoRefresh ? refreshInterval : false,
        // Refetch al montar si está stale (sidebar + tabla comparten cache)
        refetchOnMount: true,
        refetchOnWindowFocus: true,
    });

    // Datos sin filtrar
    const allCompras = useMemo(() => {
        return responseCompras?.compras || [];
    }, [responseCompras?.compras]);
    
    // Log para verificar estructura de datos
    React.useEffect(() => {
        if (allCompras.length > 0) {
            logger.log('🔴 [useVentas] Datos recibidos de API - primera compra:', allCompras[0]);
            logger.log('🔴 [useVentas] Tiene com_id?', 'com_id' in (allCompras[0] || {}));
            logger.log('🔴 [useVentas] Tiene id_compra?', 'id_compra' in (allCompras[0] || {}));
        }
    }, [allCompras]);

    // Estado de error
    const error = useMemo(() => {
        return queryError?.message || null;
    }, [queryError]);

    // Datos filtrados
    const compras = useMemo(() => {
        if (!searchTerm.trim()) return allCompras;

        return allCompras.filter(compra =>
            compra.com_nro_ticket.toLowerCase().includes(searchTerm.toLowerCase()) ||
            compra.com_monto.toString().includes(searchTerm)
        );
    }, [allCompras, searchTerm]);

    // Mutación para crear compra
    const createCompraMutation = useMutation({
        mutationFn: async (data: CompraFormData): Promise<CompraAltaResponse> => {
            return await ventaService.createVenta(data);
        },
        onSuccess: () => {
            // Invalidar y refetch la query del historial después de crear
            void queryClient.invalidateQueries({
                queryKey: ['compras-historial'],
                refetchType: 'active',
            });
        },
        onError: (error: unknown) => {
            // El error ya viene correctamente del ApiClient, no transformar
            throw error;
        }
    });

    // Mutación para anular compra
    const anularCompraMutation = useMutation({
        mutationFn: async (idCompra: number): Promise<CompraAnularResponse> => {
            logger.log('🔴 [useVentas] anularCompraMutation - ID recibido:', idCompra);
            logger.log('🔴 [useVentas] Llamando a ventaService.anularVenta');
            const result = await ventaService.anularVenta(idCompra);
            logger.log('✅ [useVentas] Resultado de anularVenta:', result);
            return result;
        },
        onSuccess: (data, idCompra) => {
            logger.log('✅ [useVentas] onSuccess - Invalidando queries para ID:', idCompra);
            void queryClient.invalidateQueries({
                queryKey: ['compras-historial'],
                refetchType: 'active',
            });
        },
        onError: (error: unknown, idCompra) => {
            logger.error('❌ [useVentas] onError - Error en mutación para ID:', idCompra, error);
            // El error ya viene correctamente del ApiClient, no transformar
            throw error;
        }
    });

    // Función para crear venta
    const createVenta = useCallback(async (data: CompraFormData): Promise<CompraAltaResponse> => {
        return await createCompraMutation.mutateAsync(data);
    }, [createCompraMutation]);

    // Función para anular venta
    const anularVenta = useCallback(async (idCompra: number): Promise<CompraAnularResponse> => {
        logger.log('🔴 [useVentas] anularVenta callback - ID recibido:', idCompra);
        logger.log('🔴 [useVentas] Llamando a anularCompraMutation.mutateAsync');
        const result = await anularCompraMutation.mutateAsync(idCompra);
        logger.log('✅ [useVentas] anularVenta callback - Resultado:', result);
        return result;
    }, [anularCompraMutation]);

    // Función de refresh
    const refresh = useCallback(async (): Promise<void> => {
        setIsRefreshing(true);
        await refetch();
        setIsRefreshing(false);
    }, [refetch]);

    // Función para buscar compra por ticket
    const getCompraByTicket = useCallback((ticket: string): Compra | undefined => {
        return compras.find(compra => compra.com_nro_ticket === ticket);
    }, [compras]);

    // Función para establecer búsqueda
    const setSearch = useCallback((term: string) => {
        setSearchTerm(term);
    }, []);

    // Total de compras (sobre el historial completo, no el filtro de búsqueda)
    const comprasTotales = useMemo(() => {
        return allCompras.length;
    }, [allCompras]);

    return {
        compras,
        loading,
        isFetching,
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
        isRefreshing
    };
};