"use client";
import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
    createCuponPromocionAction,
    createCuponPuntosAction,
    updateEstadoPromocionalAction,
    updateEstadoPuntosAction,
} from '@/actions/encargado/cupones';
import { unwrapActionResult } from '@/types/api/action-result';
import type {
    CreateCuponPromocionRequest,
    CreateCuponPuntosRequest,
    UpdateEstadoRequest,
} from '@/types/codigos';

/** Payload de actualización (endpoint pendiente de implementar) */
export type CuponUpdatePayload = Record<string, unknown>;

export interface UseCuponMutationsConfig {
    estadoPromocionalState: number;
    estadoPuntosState: number;
}

export interface UseCuponMutationsReturn {
    createCuponPromocion: (data: CreateCuponPromocionRequest) => Promise<void>;
    createCuponPuntos: (data: CreateCuponPuntosRequest) => Promise<void>;
    updateCupon: (
        id: string,
        tipo: "promocional" | "puntos",
        data: CuponUpdatePayload
    ) => Promise<void>;
    deleteCupon: (id: string, tipo: "promocional" | "puntos") => Promise<void>;
    updateEstadoCupon: (
        codId: number,
        nuevoEstado: number,
        tipo: "promocional" | "puntos"
    ) => Promise<void>;

    isCreating: boolean;
    isUpdating: boolean;
    isDeleting: boolean;
    isUpdatingEstado: boolean;
}

/** Mutations CRUD de cupones (crear/actualizar-estado; update/delete son stubs — endpoints sin implementar). */
export const useCuponMutations = ({
    estadoPromocionalState,
    estadoPuntosState,
}: UseCuponMutationsConfig): UseCuponMutationsReturn => {
    const queryClient = useQueryClient();

    const createPromocionMutation = useMutation({
        mutationFn: async (data: CreateCuponPromocionRequest) => {
            return unwrapActionResult(await createCuponPromocionAction(data));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['cupones-promocionales', estadoPromocionalState]
            });
        },
    });

    const createPuntosMutation = useMutation({
        mutationFn: async (data: CreateCuponPuntosRequest) => {
            return unwrapActionResult(await createCuponPuntosAction(data));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['cupones-puntos', estadoPuntosState]
            });
        },
    });

    const updateMutation = useMutation({
        mutationFn: async ({ id: _id, tipo: _tipo, data: _data }: { id: string; tipo: 'promocional' | 'puntos'; data: CuponUpdatePayload }) => {
            // TODO: Implementar cuando tengamos los endpoints
            throw new Error('Endpoint no implementado');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cupones-promocionales'] });
            queryClient.invalidateQueries({ queryKey: ['cupones-puntos'] });
        }
    });

    const deleteMutation = useMutation({
        mutationFn: async ({ id: _id, tipo: _tipo }: { id: string; tipo: 'promocional' | 'puntos' }) => {
            // TODO: Implementar cuando tengamos los endpoints
            throw new Error('Endpoint no implementado');
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['cupones-promocionales'] });
            queryClient.invalidateQueries({ queryKey: ['cupones-puntos'] });
        }
    });

    const updateEstadoMutation = useMutation({
        mutationFn: async ({ codId, nuevoEstado, tipo }: { codId: number; nuevoEstado: number; tipo: 'promocional' | 'puntos' }) => {
            const data: UpdateEstadoRequest = {
                cod_id: codId,
                est_cod_id: nuevoEstado
            };

            if (tipo === 'promocional') {
                return unwrapActionResult(await updateEstadoPromocionalAction(data));
            }
            return unwrapActionResult(await updateEstadoPuntosAction(data));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ['cupones-promocionales', estadoPromocionalState]
            });
            queryClient.invalidateQueries({
                queryKey: ['cupones-puntos', estadoPuntosState]
            });
        },
    });

    const createCuponPromocion = useCallback(async (data: CreateCuponPromocionRequest) => {
        await createPromocionMutation.mutateAsync(data);
    }, [createPromocionMutation]);

    const createCuponPuntos = useCallback(async (data: CreateCuponPuntosRequest) => {
        await createPuntosMutation.mutateAsync(data);
    }, [createPuntosMutation]);

    const updateCupon = useCallback(async (id: string, tipo: 'promocional' | 'puntos', data: CuponUpdatePayload) => {
        await updateMutation.mutateAsync({ id, tipo, data });
    }, [updateMutation]);

    const deleteCupon = useCallback(async (id: string, tipo: 'promocional' | 'puntos') => {
        await deleteMutation.mutateAsync({ id, tipo });
    }, [deleteMutation]);

    const updateEstadoCupon = useCallback(async (codId: number, nuevoEstado: number, tipo: 'promocional' | 'puntos') => {
        await updateEstadoMutation.mutateAsync({ codId, nuevoEstado, tipo });
    }, [updateEstadoMutation]);

    return {
        createCuponPromocion,
        createCuponPuntos,
        updateCupon,
        deleteCupon,
        updateEstadoCupon,
        isCreating: createPromocionMutation.isPending || createPuntosMutation.isPending,
        isUpdating: updateMutation.isPending,
        isDeleting: deleteMutation.isPending,
        isUpdatingEstado: updateEstadoMutation.isPending,
    };
};
