"use client";

import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HistorialItem, TarjetaService } from '../services/tarjeta.service';
import { URI_API } from "@/data/utils";
import { GC_HISTORIAL, STALE_HISTORIAL } from '@/lib/react-query/queryConfig';

export interface UseHistorialTarjetaEncargadoConfig {
    enabled?: boolean;
    tarjetaId?: number;
}

export interface UseHistorialTarjetaEncargadoReturn {
    historial: HistorialItem[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    totalTransacciones: number;
    ultimaTransaccion: HistorialItem | null;
    totalCanjes: number;
    totalPuntos: number;
}

export const useHistorialTarjetaEncargado = (config: UseHistorialTarjetaEncargadoConfig = {}): UseHistorialTarjetaEncargadoReturn => {
    const {
        enabled = true,
        tarjetaId
    } = config;

    const tarjetaService = useMemo(
        () => new TarjetaService(URI_API),
        []
    );

    const {
        data: response,
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['historial-tarjeta-encargado', tarjetaId],
        queryFn: async () => {
            if (!tarjetaId) throw new Error('ID de tarjeta requerido');
            return await tarjetaService.getHistorialTarjetaEncargado(tarjetaId);
        },
        enabled: enabled && !!tarjetaId,
        staleTime: STALE_HISTORIAL,
        gcTime: GC_HISTORIAL,
    });

    const historial = useMemo(
        () => response?.historial_tarjeta || [],
        [response?.historial_tarjeta]
    );

    const refresh = useCallback(async () => {
        await refetch();
    }, [refetch]);

    // Estadísticas calculadas
    const ultimaTransaccion = useMemo(() => {
        return historial.length > 0 ? historial[0] : null;
    }, [historial]);

    const totalCanjes = useMemo(() => {
        return historial.filter(item =>
            item.tra_tip_nom?.toLowerCase().includes('canje')
        ).length;
    }, [historial]);

    const totalPuntos = useMemo(() => {
        return historial
            .filter(item => item.his_tar_saldo_nuevo > item.his_tar_saldo_anterior)
            .reduce((total, item) => total + item.his_tar_puntos_trans, 0);
    }, [historial]);

    return {
        historial,
        loading: isLoading,
        error: error?.message || null,
        refresh,
        totalTransacciones: historial.length,
        ultimaTransaccion,
        totalCanjes,
        totalPuntos
    };
};



