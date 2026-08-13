"use client";
import { useCallback, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
    validarCodigoClienteAction,
    validarCodigoPromocionAction,
} from '@/actions/encargado/canjes';
import { unwrapActionResult } from '@/types/api/action-result';
import {
    ValidarCodigoClienteResponse,
    ValidarCodigoPromocionResponse,
} from '@/types/canje';

export interface UseCanjeValidacionReturn {
    validarCodigoCliente: (codigo: string, dni: string) => Promise<ValidarCodigoClienteResponse>;
    validarCodigoPromocion: (codigo: string, dni: string) => Promise<ValidarCodigoPromocionResponse>;

    isValidandoCliente: boolean;
    isValidandoPromocion: boolean;
    isValidando: boolean;
    errorValidacionCliente: string | null;
    errorValidacionPromocion: string | null;

    datosValidacionCliente: ValidarCodigoClienteResponse | null;
    datosValidacionPromocion: ValidarCodigoPromocionResponse | null;

    clearDatosValidacionCliente: () => void;
    clearDatosValidacionPromocion: () => void;
    resetValidaciones: () => void;
}

/** Mutations de validación de código (paso 1 del flujo de canje) — sin dependencia de queries/vista. */
export const useCanjeValidacion = (): UseCanjeValidacionReturn => {
    const [datosValidacionCliente, setDatosValidacionCliente] = useState<ValidarCodigoClienteResponse | null>(null);
    const [datosValidacionPromocion, setDatosValidacionPromocion] = useState<ValidarCodigoPromocionResponse | null>(null);

    const validacionClienteMutation = useMutation({
        mutationFn: async ({ codigo, dni }: { codigo: string; dni: string }) => {
            return unwrapActionResult(
                await validarCodigoClienteAction(codigo, dni)
            );
        },
        onSuccess: (data) => {
            setDatosValidacionCliente(data);
            setDatosValidacionPromocion(null);
        },
        onError: () => {
            setDatosValidacionCliente(null);
        },
    });

    const validacionPromocionMutation = useMutation({
        mutationFn: async ({ codigo, dni }: { codigo: string; dni: string }) => {
            return unwrapActionResult(
                await validarCodigoPromocionAction(codigo, dni)
            );
        },
        onSuccess: (data) => {
            setDatosValidacionPromocion(data);
            setDatosValidacionCliente(null);
        },
        onError: () => {
            setDatosValidacionPromocion(null);
        },
    });

    const validarCodigoCliente = useCallback(async (codigo: string, dni: string) => {
        return await validacionClienteMutation.mutateAsync({ codigo, dni });
    }, [validacionClienteMutation]);

    const validarCodigoPromocion = useCallback(async (codigo: string, dni: string) => {
        return await validacionPromocionMutation.mutateAsync({ codigo, dni });
    }, [validacionPromocionMutation]);

    const clearDatosValidacionCliente = useCallback(() => {
        setDatosValidacionCliente(null);
    }, []);

    const clearDatosValidacionPromocion = useCallback(() => {
        setDatosValidacionPromocion(null);
    }, []);

    const resetValidaciones = useCallback(() => {
        setDatosValidacionCliente(null);
        setDatosValidacionPromocion(null);
        validacionClienteMutation.reset();
        validacionPromocionMutation.reset();
    }, [validacionClienteMutation, validacionPromocionMutation]);

    return {
        validarCodigoCliente,
        validarCodigoPromocion,
        isValidandoCliente: validacionClienteMutation.isPending,
        isValidandoPromocion: validacionPromocionMutation.isPending,
        isValidando: validacionClienteMutation.isPending || validacionPromocionMutation.isPending,
        errorValidacionCliente: validacionClienteMutation.error instanceof Error
            ? validacionClienteMutation.error.message
            : null,
        errorValidacionPromocion: validacionPromocionMutation.error instanceof Error
            ? validacionPromocionMutation.error.message
            : null,
        datosValidacionCliente,
        datosValidacionPromocion,
        clearDatosValidacionCliente,
        clearDatosValidacionPromocion,
        resetValidaciones,
    };
};
