"use client";
import { useState, useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { DashboardService } from '@/services/dashboard.service';
import { URI_API } from "@/data/utils";
import { DashboardData } from '@/types/dashboard';

export interface UseDashboardConfig {
    apiBaseURL?: string;
    enabled?: boolean;
    autoRefresh?: boolean;
    refreshInterval?: number;
}

export interface UseDashboardReturn {
    // Datos principales del dashboard
    dashboardData: DashboardData | null;

    // Datos específicos extraídos para fácil acceso
    comprasRecientes: DashboardData['compras_recientes'];
    canjesClientesRecientes: DashboardData['canjes_clientes_recientes'];
    canjesPromocionesRecientes: DashboardData['canjes_promociones_recientes'];
    canjesPuntosRecientes: DashboardData['canjes_puntos_recientes'];
    topProductosCanjeados: DashboardData['top_5_productos_canjeados'];

    // Métricas computadas
    estadisticas: {
        totalComprasRecientes: number;
        totalCanjesRecientes: number;
        totalPuntosOtorgadosCompras: number;
        totalPuntosCanjeados: number;
        comprasUltimas24h: number;
        comprasUltimos7dias: number;
        canjesUltimas24h: number;
        porcentajeCompras: number;
        porcentajeCanjes: number;
    };

    // Estados de carga y error
    loading: boolean;
    error: string | null;

    // Funciones de control
    refresh: () => Promise<void>;

    // Servicio para uso externo
    dashboardService: DashboardService;
}

export const useDashboard = (config: UseDashboardConfig = {}): UseDashboardReturn => {
    const {
        apiBaseURL,
        enabled = true,
        autoRefresh = false,
        refreshInterval = 30000, // 30 segundos por defecto
    } = config;

    const queryClient = useQueryClient();

    // Instancia del servicio
    const dashboardService = useMemo(() =>
        new DashboardService(apiBaseURL || URI_API),
        [apiBaseURL]
    );

    // Query principal para obtener datos del dashboard
    const {
        data: dashboardData,
        isLoading: loading,
        error: queryError,
        refetch
    } = useQuery({
        queryKey: ['dashboard-data'],
        queryFn: () => dashboardService.getDashboardData(),
        enabled,
        staleTime: autoRefresh ? refreshInterval : 2 * 60 * 1000, // 2 minutos sin auto-refresh
        gcTime: 5 * 60 * 1000, // 5 minutos de cache
        retry: 2,
        refetchInterval: autoRefresh ? refreshInterval : false,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
    });

    // Estado de error procesado
    const error = useMemo(() => {
        return queryError?.message || null;
    }, [queryError]);

    // Datos específicos extraídos para fácil acceso
    const comprasRecientes = useMemo(() => {
        return dashboardData?.compras_recientes || [];
    }, [dashboardData?.compras_recientes]);

    const canjesClientesRecientes = useMemo(() => {
        return dashboardData?.canjes_clientes_recientes || [];
    }, [dashboardData?.canjes_clientes_recientes]);

    const canjesPromocionesRecientes = useMemo(() => {
        return dashboardData?.canjes_promociones_recientes || [];
    }, [dashboardData?.canjes_promociones_recientes]);

    const canjesPuntosRecientes = useMemo(() => {
        return dashboardData?.canjes_puntos_recientes || [];
    }, [dashboardData?.canjes_puntos_recientes]);

    const topProductosCanjeados = useMemo(() => {
        return dashboardData?.top_5_productos_canjeados || [];
    }, [dashboardData?.top_5_productos_canjeados]);

    // Estadísticas computadas
    const estadisticas = useMemo(() => {
        if (!dashboardData) {
            return {
                totalComprasRecientes: 0,
                totalCanjesRecientes: 0,
                totalPuntosOtorgadosCompras: 0,
                totalPuntosCanjeados: 0,
                comprasUltimas24h: 0,
                comprasUltimos7dias: 0,
                canjesUltimas24h: 0,
                porcentajeCompras: 0,
                porcentajeCanjes: 0,
            };
        }

        // Calcular totales de puntos otorgados en compras
        const totalPuntosOtorgadosCompras = comprasRecientes.reduce(
            (acc, compra) => acc + compra.com_puntos_otorgados,
            0
        );

        // Calcular total de puntos canjeados
        const totalPuntosCanjeados = canjesPuntosRecientes.reduce(
            (acc, canje) => acc + canje.puntos_otorgados,
            0
        );

        // Total de canjes recientes (suma de todos los tipos)
        const totalCanjesRecientes =
            canjesClientesRecientes.length +
            canjesPromocionesRecientes.length +
            canjesPuntosRecientes.length;

        // 🔄 ACTUALIZADO: Total de canjes en las últimas 24h usando objetos
        const canjesUltimas24h =
            dashboardData.cantidad_canjes_clientes_u24hs.cantidad_canjes +
            dashboardData.cantidad_canjes_promociones_u24hs.cantidad_canjes +
            dashboardData.cantidad_canjes_puntos_u24hs.cantidad_canjes;

        // 🔄 ACTUALIZADO: Compras de 7 días - usar el primer elemento del array
        const comprasUltimos7dias = dashboardData.cantidad_compras_u7dias.length > 0 
            ? dashboardData.cantidad_compras_u7dias[0].cantidad_compras 
            : 0;

        return {
            totalComprasRecientes: comprasRecientes.length,
            totalCanjesRecientes,
            totalPuntosOtorgadosCompras,
            totalPuntosCanjeados,
            comprasUltimas24h: dashboardData.cantidad_compras_u24hs.cantidad_compras, // 🔄 ACTUALIZADO
            comprasUltimos7dias, // 🔄 ACTUALIZADO
            canjesUltimas24h,
            porcentajeCompras: parseFloat(dashboardData.porcentaje_compras.porcentaje_compra), // 🔄 ACTUALIZADO
            porcentajeCanjes: parseFloat(dashboardData.porcentaje_canjes.porcentaje_canje), // 🔄 ACTUALIZADO
        };
    }, [dashboardData, comprasRecientes, canjesClientesRecientes, canjesPromocionesRecientes, canjesPuntosRecientes]);

    // Función de refresh
    const refresh = useCallback(async () => {
        await refetch();
    }, [refetch]);

    return {
        // Datos principales
        dashboardData: dashboardData || null,

        // Datos específicos
        comprasRecientes,
        canjesClientesRecientes,
        canjesPromocionesRecientes,
        canjesPuntosRecientes,
        topProductosCanjeados,

        // Métricas
        estadisticas,

        // Estados
        loading,
        error,

        // Funciones
        refresh,

        // Servicio
        dashboardService,
    };
};