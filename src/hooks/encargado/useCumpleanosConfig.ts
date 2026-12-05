'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    getCumpleEncargadoAction,
    renovarCumpleAction,
} from '@/actions/encargado/cupones';
import { updateProductoPhotoAction } from '@/actions/encargado/productos';
import { isCumpleanosSinConfigurar } from '@/lib/business/promotions/isCumpleanosSinConfigurar';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { toApiDomainError } from '@/types/api/domain-error';
import { unwrapActionResult } from '@/types/api/action-result';
import type { CumpleEncargadoConfig, RenovarCumpleRequest } from '@/types/codigos';

/**
 * Config del producto/cupón únicos de cumpleaños de la sucursal.
 * `data === null` significa 404 (todavía no existe el producto tipo cumpleaños):
 * estado vacío, no un error de carga.
 */
export function useCumpleanosConfig(enabled = true) {
    return useQuery({
        queryKey: businessQueryKeys.cupones.cumpleanosConfig(),
        queryFn: async (): Promise<CumpleEncargadoConfig | null> => {
            try {
                const response = unwrapActionResult(await getCumpleEncargadoAction());
                return response.data;
            } catch (error) {
                const domain = toApiDomainError(error);
                if (isCumpleanosSinConfigurar(domain)) return null;
                throw domain;
            }
        },
        enabled,
        staleTime: 30_000,
    });
}

function invalidateCumpleanosRelated(queryClient: ReturnType<typeof useQueryClient>) {
    void queryClient.invalidateQueries({
        queryKey: businessQueryKeys.cupones.cumpleanosConfig(),
    });
    void queryClient.invalidateQueries({ queryKey: ['productos'] });
}

export function useRenovarCumpleanos() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: RenovarCumpleRequest) =>
            unwrapActionResult(await renovarCumpleAction(data)),
        onSuccess: () => {
            invalidateCumpleanosRelated(queryClient);
        },
    });
}

/** Solo foto del singleton tipo 3 — `POST /productos/foto?id=` (no PUT producto). */
export function useUpdateCumpleanosFoto() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ proId, file }: { proId: number; file: File }) => {
            const formData = new FormData();
            formData.append('file', file);
            return unwrapActionResult(await updateProductoPhotoAction(proId, formData));
        },
        onSuccess: () => {
            invalidateCumpleanosRelated(queryClient);
        },
    });
}
