import { useCallback, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { HistorialItem, TarjetaService } from '../services/tarjeta.service';
import { URI_API } from "@/data/utils";
import { getTipoTransaccion } from '@/utils/utils';
import { GC_HISTORIAL, STALE_HISTORIAL } from '@/lib/react-query/queryConfig';
import { useInitialData } from '@/lib/client/InitialDataContext';

export interface UseHistorialTarjetaConfig {
    enabled?: boolean;
    tarjetaId?: number;
    initialHistorial?: HistorialItem[];
}

export interface UseHistorialTarjetaReturn {
    historial: HistorialItem[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    totalTransacciones: number;
    ultimaTransaccion: HistorialItem | null;
    totalCanjes: number;
    totalComprasAnuladas: number;
    totalPuntos: number;
}

export const useHistorialTarjeta = (config: UseHistorialTarjetaConfig = {}): UseHistorialTarjetaReturn => {
    const {
        enabled = true,
        tarjetaId,
        initialHistorial: initialHistorialProp,
    } = config;
    const clientInitial = useInitialData();
    const initialHistorial =
        initialHistorialProp ?? clientInitial?.historialTarjeta;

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
        staleTime: STALE_HISTORIAL,
        gcTime: GC_HISTORIAL,
        initialData: initialHistorial
            ? { historial_tarjeta: initialHistorial, mensaje: '' }
            : undefined,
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

    // Canjes = solo movimientos cuyo tipo es canje y que restan puntos
    const totalCanjes = useMemo(() => {
        return historial.filter(
            item => item.tra_tip_nom.toLowerCase().includes('canje') &&
                getTipoTransaccion(item.his_tar_saldo_anterior, item.his_tar_saldo_nuevo) === 'resta'
        ).length;
    }, [historial]);

    // Compras anuladas = movimientos de anulación de compra
    const totalComprasAnuladas = useMemo(() => {
        return historial.filter(
            item => item.tra_tip_nom.toLowerCase().includes('compra anulada')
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
        totalComprasAnuladas,
        totalPuntos
    };
};