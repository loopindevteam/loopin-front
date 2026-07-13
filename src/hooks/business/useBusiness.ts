'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BusinessApi } from '@/api/endpoints/business';
import {
    generateBusinessAction,
    registerManagerAction,
} from '@/actions/business-features/business';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { STALE_DEFAULT, STALE_STATIC } from '@/lib/react-query/queryConfig';
import { toApiDomainError } from '@/types/api/domain-error';
import { unwrapActionResult } from '@/types/api/action-result';
import type {
    BusinessGenerationRequest,
    ManagerRegistrationRequest,
} from '@/types/domain/business';

const businessApi = new BusinessApi();

async function domainCall<T>(call: () => Promise<T>): Promise<T> {
    try {
        return await call();
    } catch (error) {
        throw toApiDomainError(error);
    }
}

export function useBusinessContext(enabled = true) {
    return useQuery({
        queryKey: businessQueryKeys.business.context(),
        queryFn: () => domainCall(() => businessApi.getContext()),
        enabled,
        staleTime: STALE_DEFAULT,
    });
}

export function useBusinessLookups(enabled = true) {
    const rubros = useQuery({
        queryKey: businessQueryKeys.business.rubros(),
        queryFn: () => domainCall(() => businessApi.getRubros()),
        enabled,
        staleTime: STALE_STATIC,
    });
    const localidades = useQuery({
        queryKey: businessQueryKeys.business.localidades(),
        queryFn: () => domainCall(() => businessApi.getLocalidades()),
        enabled,
        staleTime: STALE_STATIC,
    });
    const provincias = useQuery({
        queryKey: businessQueryKeys.business.provincias(),
        queryFn: () => domainCall(() => businessApi.getProvincias()),
        enabled,
        staleTime: STALE_STATIC,
    });
    return { rubros, localidades, provincias };
}

export function useRegisterManager() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (request: ManagerRegistrationRequest) => unwrapActionResult(
            await registerManagerAction(request)
        ),
        retry: false,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: businessQueryKeys.business.context(),
            });
        },
    });
}

export function useGenerateBusiness() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (request: BusinessGenerationRequest) => unwrapActionResult(
            await generateBusinessAction(request)
        ),
        retry: false,
        onSuccess: async () => {
            await queryClient.invalidateQueries({
                queryKey: businessQueryKeys.business.root,
            });
        },
    });
}
