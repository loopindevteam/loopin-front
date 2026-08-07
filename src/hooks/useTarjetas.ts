"use client";

import { useCallback, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { TarjetaService } from '../services/tarjeta.service';
import { createTarjetaAction } from '@/actions/cliente/tarjetas';
import { unwrapActionResult } from '@/types/api/action-result';
import { URI_API } from "@/data/utils";
import { Tarjeta } from '@/types/canje';
import { useInitialData } from '@/lib/client/InitialDataContext';
import { invalidateSidebarCounts } from '@/hooks/business/useSidebarCounts';

export interface UseTarjetasConfig {
    autoLoad?: boolean;
    enabled?: boolean;
    activas?: boolean; // true para activas (/1), false para inactivas (/0)
    initialData?: Tarjeta[];
}

export interface UseTarjetasReturn {
    tarjetas: Tarjeta[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    getTarjetaById: (id: number) => Tarjeta | undefined;
    getTarjetaBySucursal: (sucId: number, negId: number) => Tarjeta | undefined;
    createTarjeta: (suc_id: number, neg_id: number) => Promise<void>;
    totalPuntosDisponibles: number;
    totalTarjetas: number;
    isActivas: boolean; // Indica si estamos mostrando activas o inactivas
}

export const useTarjetas = (config: UseTarjetasConfig = {}): UseTarjetasReturn => {
    const {
        enabled = true,
        activas = true,
        initialData: initialDataProp,
    } = config;
    const clientInitial = useInitialData();
    const initialData = initialDataProp ?? clientInitial?.tarjetas;

    const queryClient = useQueryClient();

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
        queryKey: ['tarjetas', activas ? 'activas' : 'inactivas'],
        queryFn: async () => {
            return await tarjetaService.getTarjetas(activas);
        },
        enabled,
        // No bloquear refetch con SSR stale: forzar datos frescos al montar.
        initialData: initialData && activas
            ? { tarjetas: initialData, mensaje: '' }
            : undefined,
        initialDataUpdatedAt: 0,
        refetchOnMount: 'always',
        staleTime: 0,
    });

    const tarjetas = useMemo(() => response?.tarjetas || [], [response?.tarjetas]);

    const refresh = useCallback(async () => {
        await refetch();
    }, [refetch]);

    const getTarjetaById = useCallback((id: number): Tarjeta | undefined => {
        return tarjetas.find(tarjeta => tarjeta.tar_id === id);
    }, [tarjetas]);

    const getTarjetaBySucursal = useCallback(
        (sucId: number, negId: number): Tarjeta | undefined => {
            return tarjetas.find(
                (tarjeta) => tarjeta.suc_id === sucId && tarjeta.neg_id === negId
            );
        },
        [tarjetas]
    );

    // Calcular total de puntos disponibles
    // Ahora todas las tarjetas que vienen ya están filtradas por estado
    const totalPuntosDisponibles = useMemo(() => {
        return tarjetas.reduce((total, tarjeta) => {
            return total + (tarjeta.tar_puntos_disponibles || 0);
        }, 0);
    }, [tarjetas]);

    const createTarjeta = useCallback(async (suc_id: number, neg_id: number) => {
        unwrapActionResult(await createTarjetaAction(suc_id, neg_id));
        queryClient.invalidateQueries({ queryKey: ['tarjetas'] });
        queryClient.invalidateQueries({ queryKey: ['sucursales-cliente'] });
        queryClient.invalidateQueries({ queryKey: ['cliente', 'home-feed'] });
        void invalidateSidebarCounts(queryClient);
    }, [queryClient]);

    return {
        tarjetas,
        loading: isLoading,
        error: error?.message || null,
        refresh,
        getTarjetaById,
        getTarjetaBySucursal,
        createTarjeta,
        totalPuntosDisponibles,
        totalTarjetas: tarjetas.length,
        isActivas: activas
    };
};