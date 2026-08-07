'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
    getCumpleEncargadoAction,
    renovarCumpleAction,
} from '@/actions/encargado/cupones';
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
                if (domain.code === 'NOT_FOUND') return null;
                throw domain;
            }
        },
        enabled,
        staleTime: 30_000,
    });
}

export function useRenovarCumpleanos() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (data: RenovarCumpleRequest) =>
            unwrapActionResult(await renovarCumpleAction(data)),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: businessQueryKeys.cupones.cumpleanosConfig(),
            });
        },
    });
}
