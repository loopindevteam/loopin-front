"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SucursalService } from '../services/sucursal.service';
import { useMemo } from 'react';
import { Sucursal } from '@/types/sucursal';
import { STALE_CATALOG } from '@/lib/react-query/queryConfig';
import { useInitialData } from '@/lib/client/InitialDataContext';
import { updateSucursalPhotoAction } from '@/actions/encargado/sucursales';
import { unwrapActionResult } from '@/types/api/action-result';

export interface UseSucursalesConfig {
    enabled?: boolean;
    initialData?: Sucursal[];
}

export interface UseSucursalesBaseReturn {
    sucursales: Sucursal[];
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    getSucursalById: (idSuc: number, idNeg: number) => Sucursal | undefined;
    sucursalesActivas: Sucursal[];
    totalSucursales: number;
}

export interface UseSucursalesReturn extends UseSucursalesBaseReturn {
    updateSucursalPhoto: (file: File) => Promise<{ mensaje: string; suc_url_foto: string }>;
    getSucursalByName: (name: string) => Sucursal | undefined;
    isUpdatingPhoto: boolean;
}
const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;

// 🎯 HOOK 1: Todas las sucursales del sistema
export const useSucursales = (config: UseSucursalesConfig = {}): UseSucursalesReturn => {
    const { enabled = true, initialData: initialDataProp } = config;
    const clientInitial = useInitialData();
    const initialData = initialDataProp ?? clientInitial?.sucursales;

    const sucursalService = useMemo(() => new SucursalService(URI_API), []);

    const {
        data: response,
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['sucursales'],
        queryFn: () => sucursalService.getSucursales(),
        enabled,
        staleTime: STALE_CATALOG,
        initialData: initialData
            ? {
                  sucursales: initialData,
                  mensaje: '',
                  sucursal: initialData[0],
              }
            : undefined,
    });

    const sucursales = useMemo(() => response?.sucursales || [], [response?.sucursales]);
    const queryClient = useQueryClient();

    const refresh = async () => {
        await refetch();
    };

    const getSucursalById = (idSuc: number, idNeg: number): Sucursal | undefined => {
        return sucursales.find(sucursal => sucursal.suc_id === idSuc && sucursal.neg_id === idNeg);
    };

    const sucursalesActivas = useMemo(() => {
        return sucursales.filter(sucursal => sucursal.suc_activo === 1);
    }, [sucursales]);

    const updatePhotoMutation = useMutation({
        mutationFn: async (file: File) => {
            const formData = new FormData();
            formData.append('file', file);
            return unwrapActionResult(await updateSucursalPhotoAction(formData));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sucursales'] });
            queryClient.invalidateQueries({ queryKey: ['sucursal-encargado'] });
        }
    });

    const getSucursalByName = useMemo(() => {
        return (name: string): Sucursal | undefined => {
            const normalizedSearchName = name
                .toLowerCase()
                .replace(/-/g, ' ')
                .trim();

            return sucursales.find(sucursal => {
                const normalizedSucName = sucursal.suc_nom
                    .toLowerCase()
                    .trim();

                return normalizedSucName === normalizedSearchName;
            });
        };
    }, [sucursales]);

    return {
        sucursales,
        loading: isLoading,
        error: error?.message || null,
        refresh,
        getSucursalById,
        getSucursalByName,
        sucursalesActivas,
        totalSucursales: sucursales.length,
        updateSucursalPhoto: async (file: File) => await updatePhotoMutation.mutateAsync(file),
        isUpdatingPhoto: updatePhotoMutation.isPending,
    };
};

export const useSucursalesCliente = (config: UseSucursalesConfig = {}): UseSucursalesBaseReturn & {
    sucursalesAdheridasSet: Set<number>;
    isAdherida: (sucId: number | string, negId: number | string) => boolean
    getSucursalByName: (name: string) => Sucursal | undefined;
} => {
    const { enabled = true, initialData: initialDataProp } = config;
    const clientInitial = useInitialData();
    const initialData = initialDataProp ?? clientInitial?.sucursalesCliente;

    const sucursalService = useMemo(() => new SucursalService(URI_API), []);

    const {
        data: response,
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['sucursales-cliente'],
        queryFn: () => sucursalService.getByCliente(),
        enabled,
        staleTime: STALE_CATALOG,
        initialData: initialData
            ? {
                  sucursales: initialData,
                  mensaje: '',
                  sucursal: initialData[0],
              }
            : undefined,
    });

    const sucursales = useMemo(() => response?.sucursales || [], [response?.sucursales]);

    const refresh = async () => {
        await refetch();
    };

    const getSucursalById = (idSuc: number, idNeg: number): Sucursal | undefined => {
        return sucursales.find(sucursal => sucursal.suc_id === idSuc && sucursal.neg_id === idNeg);
    };

    const getSucursalByName = useMemo(() => {
        return (name: string): Sucursal | undefined => {
            const normalizedSearchName = name
                .toLowerCase()
                .replace(/-/g, ' ')
                .trim();

            return sucursales.find(sucursal => {
                const normalizedSucName = sucursal.suc_nom
                    .toLowerCase()
                    .trim();

                return normalizedSucName === normalizedSearchName;
            });
        };
    }, [sucursales]);

    const sucursalesActivas = useMemo(() => {
        return sucursales.filter(sucursal => sucursal.suc_activo === 1);
    }, [sucursales]);

    // ✅ CORRECCIÓN: Crear Set con IDs normalizados a number
    const sucursalesAdheridasSet = useMemo(() => {
        const ids = sucursales.map(suc => {
            // Normalizar a number para comparaciones consistentes
            const id = typeof suc.suc_id === 'string' ? parseInt(suc.suc_id, 10) : suc.suc_id;
            return id;
        });

        return new Set(ids);
    }, [sucursales]);

    // Set de claves compuestas suc_id-neg_id para lookup O(1) en isAdherida — el Set de
    // arriba solo indexa por suc_id y no alcanza para el chequeo de ambos campos.
    const sucursalNegocioKeysSet = useMemo(() => {
        const keys = sucursales.map(suc => {
            const sucId = typeof suc.suc_id === 'string' ? parseInt(suc.suc_id, 10) : suc.suc_id;
            const negId = typeof suc.neg_id === 'string' ? parseInt(suc.neg_id, 10) : suc.neg_id;
            return `${sucId}-${negId}`;
        });

        return new Set(keys);
    }, [sucursales]);

    const isAdherida = (sucId: number | string, negId: number | string): boolean => {
        const normalizedSucId = typeof sucId === 'string' ? parseInt(sucId, 10) : sucId;
        const normalizedNegId = typeof negId === 'string' ? parseInt(negId, 10) : negId;

        return sucursalNegocioKeysSet.has(`${normalizedSucId}-${normalizedNegId}`);
    };

    return {
        sucursales,
        loading: isLoading,
        error: error?.message || null,
        refresh,
        getSucursalById,
        sucursalesActivas,
        totalSucursales: sucursales.length,
        sucursalesAdheridasSet,
        isAdherida,
        getSucursalByName,
    };
};
