'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TerminosApi } from '@/api/endpoints/terminos';
import { STALE_DEFAULT, STALE_HISTORIAL } from '@/lib/react-query/queryConfig';
import { toApiDomainError } from '@/types/api/domain-error';
import type { TerminosAceptacionRequest } from '@/types/domain/terminos';

const terminosApi = new TerminosApi();

export const terminosQueryKeys = {
    actual: ['terminos', 'actual'] as const,
    estado: ['terminos', 'estado'] as const,
} as const;

async function domainCall<T>(call: () => Promise<T>): Promise<T> {
    try {
        return await call();
    } catch (error) {
        throw toApiDomainError(error);
    }
}

export function useTerminosActual(enabled = true) {
    return useQuery({
        queryKey: terminosQueryKeys.actual,
        queryFn: () => domainCall(() => terminosApi.getActual()),
        enabled,
        staleTime: STALE_DEFAULT,
        retry: 1,
    });
}

export function useTerminosEstado(enabled = true) {
    return useQuery({
        queryKey: terminosQueryKeys.estado,
        queryFn: () => domainCall(() => terminosApi.getEstado()),
        enabled,
        staleTime: STALE_HISTORIAL,
        refetchOnMount: true,
        refetchOnWindowFocus: true,
        retry: 1,
    });
}

export function useAceptarTerminos() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: (request: TerminosAceptacionRequest) =>
            domainCall(() => terminosApi.aceptar(request)),
        retry: false,
        onSuccess: async () => {
            await queryClient.invalidateQueries({ queryKey: terminosQueryKeys.estado });
            await queryClient.invalidateQueries({ queryKey: terminosQueryKeys.actual });
        },
    });
}
