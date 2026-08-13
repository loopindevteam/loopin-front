"use client";
import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
    canjearCodigoClienteAction,
    canjearCodigoPromocionAction,
} from '@/actions/encargado/canjes';
import { canjearCodigoPuntosAction } from '@/actions/cliente/cupones';
import { unwrapActionResult } from '@/types/api/action-result';
import { invalidateSidebarCounts } from '@/hooks/business/useSidebarCounts';
import {
    CanjearCodigoClienteRequest,
    CanjearCodigoPromocionRequest,
    CanjearCodigoPuntosRequest,
    TipoHistorialCanje,
} from '@/types/canje';

export interface UseCanjeMutationsConfig {
    tipoVista: TipoHistorialCanje;
    onCanjeClienteSuccess?: () => void;
    onCanjePromocionSuccess?: () => void;
}

export interface UseCanjeMutationsReturn {
    canjearCodigoCliente: (data: CanjearCodigoClienteRequest) => Promise<void>;
    canjearCodigoPromocion: (data: CanjearCodigoPromocionRequest) => Promise<void>;
    canjearCodigoPuntos: (data: CanjearCodigoPuntosRequest) => Promise<unknown>;

    isCanjeandoCliente: boolean;
    isCanjeandoPromocion: boolean;
    isCanjeandoPuntos: boolean;
    isCanjeing: boolean;
}

/** Mutations de canje (paso 2 del flujo) — invalidan solo la query de la vista activa. */
export const useCanjeMutations = ({
    tipoVista,
    onCanjeClienteSuccess,
    onCanjePromocionSuccess,
}: UseCanjeMutationsConfig): UseCanjeMutationsReturn => {
    const queryClient = useQueryClient();

    const canjeClienteMutation = useMutation({
        mutationFn: async (data: CanjearCodigoClienteRequest) => {
            return unwrapActionResult(await canjearCodigoClienteAction(data));
        },
        onSuccess: () => {
            if (tipoVista === 'encargado') {
                queryClient.invalidateQueries({ queryKey: ['canjes-encargado'] });
            }
            if (tipoVista === 'cliente') {
                queryClient.invalidateQueries({ queryKey: ['canjes-cliente'] });
            }
            void invalidateSidebarCounts(queryClient);
            onCanjeClienteSuccess?.();
        },
    });

    const canjePromocionMutation = useMutation({
        mutationFn: async (data: CanjearCodigoPromocionRequest) => {
            return unwrapActionResult(await canjearCodigoPromocionAction(data));
        },
        onSuccess: () => {
            if (tipoVista === 'promocion') {
                queryClient.invalidateQueries({ queryKey: ['canjes-promocion'] });
            }
            void invalidateSidebarCounts(queryClient);
            onCanjePromocionSuccess?.();
        },
    });

    const canjePuntosMutation = useMutation({
        mutationFn: async (data: CanjearCodigoPuntosRequest) => {
            return unwrapActionResult(await canjearCodigoPuntosAction(data));
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['canjes-puntos'] });
            queryClient.invalidateQueries({ queryKey: ['tarjetas'] });
            void queryClient.refetchQueries({ queryKey: ['tarjetas'] });
            void invalidateSidebarCounts(queryClient);
        },
    });

    const canjearCodigoCliente = useCallback(async (data: CanjearCodigoClienteRequest) => {
        await canjeClienteMutation.mutateAsync(data);
    }, [canjeClienteMutation]);

    const canjearCodigoPromocion = useCallback(async (data: CanjearCodigoPromocionRequest) => {
        await canjePromocionMutation.mutateAsync(data);
    }, [canjePromocionMutation]);

    const canjearCodigoPuntos = useCallback(async (data: CanjearCodigoPuntosRequest) => {
        return await canjePuntosMutation.mutateAsync(data);
    }, [canjePuntosMutation]);

    return {
        canjearCodigoCliente,
        canjearCodigoPromocion,
        canjearCodigoPuntos,
        isCanjeandoCliente: canjeClienteMutation.isPending,
        isCanjeandoPromocion: canjePromocionMutation.isPending,
        isCanjeandoPuntos: canjePuntosMutation.isPending,
        isCanjeing: canjeClienteMutation.isPending || canjePromocionMutation.isPending || canjePuntosMutation.isPending,
    };
};
