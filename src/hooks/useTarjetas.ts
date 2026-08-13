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
import { enrichTarjetaBrandFields } from '@/lib/business/brand';
import { useSucursales, useSucursalesCliente } from '@/hooks/useSucursales';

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
    // /tarjetas no siempre trae suc_color: completar desde sucursales (cliente + públicas).
    const { sucursales: sucursalesCliente } = useSucursalesCliente({ enabled });
    const { sucursales: sucursalesPublicas } = useSucursales({ enabled });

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

    const tarjetas = useMemo(() => {
        const raw = response?.tarjetas || [];
        if (raw.length === 0) return raw;

        const byKey = new Map<string, (typeof sucursalesCliente)[number]>();
        for (const suc of sucursalesCliente) {
            byKey.set(`${suc.suc_id}-${suc.neg_id}`, suc);
        }
        for (const suc of sucursalesPublicas) {
            const key = `${suc.suc_id}-${suc.neg_id}`;
            if (!byKey.has(key)) byKey.set(key, suc);
        }

        return raw.map((tarjeta) =>
            enrichTarjetaBrandFields(
                tarjeta,
                byKey.get(`${tarjeta.suc_id}-${tarjeta.neg_id}`)
            )
        );
    }, [response?.tarjetas, sucursalesCliente, sucursalesPublicas]);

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
        // Esperamos estas invalidaciones para que el caller pueda confiar en
        // que el home feed ya está actualizado al resolver esta promesa.
        await Promise.all([
            queryClient.invalidateQueries({ queryKey: ['tarjetas'] }),
            queryClient.invalidateQueries({ queryKey: ['sucursales-cliente'] }),
            queryClient.invalidateQueries({ queryKey: ['cliente', 'home-feed'] }),
        ]);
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
