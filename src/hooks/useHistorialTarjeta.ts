import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HistorialItem, TarjetaService } from '../services/tarjeta.service';
import { URI_API } from "@/data/utils";
import { getTipoTransaccion } from '@/utils/utils';

export interface UseHistorialTarjetaConfig {
    enabled?: boolean;
    tarjetaId?: number;
}

export interface UseHistorialTarjetaReturn {
    historial: HistorialItem[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    totalTransacciones: number;
    ultimaTransaccion: HistorialItem | null;
    totalCanjes: number;
    totalPuntos: number;
}

export const useHistorialTarjeta = (config: UseHistorialTarjetaConfig = {}): UseHistorialTarjetaReturn => {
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
        queryKey: ['historial-tarjeta', tarjetaId],
        queryFn: async () => {
            if (!tarjetaId) throw new Error('ID de tarjeta requerido');
            return await tarjetaService.getHistorialTarjeta(tarjetaId);
        },
        enabled: enabled && !!tarjetaId,
        staleTime: 2 * 60 * 1000, // 2 minutos
        gcTime: 5 * 60 * 1000,    // 5 minutos
        retry: 2,
        refetchOnMount: false,
        refetchOnWindowFocus: false,
    });

    const historial = response?.historial_tarjeta || [];

    const refresh = useCallback(async () => {
        await refetch();
    }, [refetch]);

    // Estadísticas calculadas
    const ultimaTransaccion = useMemo(() => {
        return historial.length > 0 ? historial[0] : null;
    }, [historial]);

    // Canjes = movimientos donde se restan puntos (saldo bajó)
    const totalCanjes = useMemo(() => {
        return historial.filter(
            item => getTipoTransaccion(item.his_tar_saldo_anterior, item.his_tar_saldo_nuevo) === 'resta'
        ).length;
    }, [historial]);

    // Puntos ganados = suma de puntos en movimientos donde el saldo subió
    const totalPuntos = useMemo(() => {
        return historial
            .filter(
                item => getTipoTransaccion(item.his_tar_saldo_anterior, item.his_tar_saldo_nuevo) === 'suma'
            )
            .reduce((total, item) => total + Math.abs(item.his_tar_puntos_trans), 0);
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