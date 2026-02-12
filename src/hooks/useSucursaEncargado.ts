// hooks/useSucursalEncargado.ts
"use client";

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { SucursalService } from '@/services/sucursal.service'; 
import { useMemo } from 'react';
import { Sucursal } from '@/types/sucursal';

export interface UseSucursalEncargadoConfig {
    enabled?: boolean;
}

export interface UseSucursalEncargadoReturn {
    sucursal: Sucursal | null;
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    updateSucursalPhoto: (file: File) => Promise<{ mensaje: string; suc_url_foto: string }>;
    isUpdatingPhoto: boolean;
}

const URI_API = process.env.NEXT_PUBLIC_API_BASE_URL;

export const useSucursalEncargado = (config: UseSucursalEncargadoConfig = {}): UseSucursalEncargadoReturn => {
    const { enabled = true } = config;

    const sucursalEncargadoService = useMemo(() => new SucursalService(URI_API), []);
    const queryClient = useQueryClient();

    const {
        data: response,
        isLoading,
        error,
        refetch
    } = useQuery({
        queryKey: ['sucursal-encargado'],
        queryFn: () => sucursalEncargadoService.getSucursalEncargado(),
        enabled,
        staleTime: 5 * 60 * 1000,
        gcTime: 10 * 60 * 1000,
        retry: 2,
        refetchOnMount: false,
    });

    const sucursal = response?.sucursal || null;

    const refresh = async () => {
        await refetch();
    };

    // ✅ CORRECCIÓN PRINCIPAL: Mejorar la mutación para actualizar fotos
    const updatePhotoMutation = useMutation({
        mutationFn: async (file: File) => {
            return await sucursalEncargadoService.updateSucursalPhoto(file);
        },
        onSuccess: (data) => {
            // ✅ CLAVE 1: Invalidar la query principal
            queryClient.invalidateQueries({ queryKey: ['sucursal-encargado'] });
            
            // ✅ CLAVE 2: Invalidar otras queries relacionadas si existen
            queryClient.invalidateQueries({ queryKey: ['sucursales'] });
            queryClient.invalidateQueries({ queryKey: ['sucursales-cliente'] });
            
            // ✅ CLAVE 3: OPTIMISTIC UPDATE - Actualizar inmediatamente los datos en cache
            queryClient.setQueryData(['sucursal-encargado'], (oldData: any) => {
                if (!oldData?.sucursal) return oldData;
                
                return {
                    ...oldData,
                    sucursal: {
                        ...oldData.sucursal,
                        suc_url_foto: data.suc_url_foto
                    }
                };
            });

            // ✅ CLAVE 4: También actualizar en otras queries que puedan contener esta sucursal
            queryClient.setQueryData(['sucursales'], (oldData: any) => {
                if (!oldData?.sucursales || !sucursal) return oldData;
                
                return {
                    ...oldData,
                    sucursales: oldData.sucursales.map((suc: Sucursal) => {
                        if (suc.suc_id === sucursal.suc_id && suc.neg_id === sucursal.neg_id) {
                            return {
                                ...suc,
                                suc_url_foto: data.suc_url_foto
                            };
                        }
                        return suc;
                    })
                };
            });
        },
        onError: (error) => {
            console.error('Error updating sucursal photo:', error);
            
            // ✅ OPCIONAL: Revertir optimistic update en caso de error
            queryClient.invalidateQueries({ queryKey: ['sucursal-encargado'] });
        }
    });

    return {
        sucursal,
        loading: isLoading,
        error: error?.message || null,
        refresh,
        updateSucursalPhoto: async (file: File) => await updatePhotoMutation.mutateAsync(file),
        isUpdatingPhoto: updatePhotoMutation.isPending,
    };
};