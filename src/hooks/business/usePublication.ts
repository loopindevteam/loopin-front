'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PublicationApi } from '@/api/endpoints/publication';
import {
    approvePublicationAction,
    publishProductAction,
    rejectPublicationAction,
} from '@/actions/business-features/publication';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { encargadoQueryKeys } from '@/lib/react-query/encargadoQueryKeys';
import type {
    PublicationDecisionRequest,
} from '@/types/domain/publication';
import { toApiDomainError } from '@/types/api/domain-error';
import { unwrapActionResult } from '@/types/api/action-result';

const publicationApi = new PublicationApi();
const PUBLICATION_STALE_TIME = 60_000;

async function invalidatePublication(
    queryClient: ReturnType<typeof useQueryClient>,
    productId?: number
) {
    const invalidations = [
        queryClient.invalidateQueries({
            queryKey: businessQueryKeys.publication.requests(),
        }),
        queryClient.invalidateQueries({
            queryKey: businessQueryKeys.business.compliance(),
        }),
        queryClient.invalidateQueries({ queryKey: ['productos'] }),
        queryClient.invalidateQueries({ queryKey: encargadoQueryKeys.productosSucursal }),
        queryClient.invalidateQueries({ queryKey: ['sucursal-encargado'] }),
    ];
    if (productId) {
        invalidations.push(
            queryClient.invalidateQueries({
                queryKey: businessQueryKeys.publication.product(productId),
            })
        );
    }
    await Promise.all(invalidations);
}

export function usePublicationRequests(enabled = true) {
    return useQuery({
        queryKey: businessQueryKeys.publication.requests(),
        queryFn: async () => {
            try {
                return await publicationApi.getRequests();
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled,
        staleTime: PUBLICATION_STALE_TIME,
    });
}

export function usePublishProduct() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (productId: number) => unwrapActionResult(
            await publishProductAction(productId)
        ),
        retry: false,
        onSuccess: async (response) => {
            queryClient.setQueryData(
                businessQueryKeys.publication.product(response.data.pro_id),
                response
            );
            await invalidatePublication(queryClient, response.data.pro_id);
        },
    });
}

type DecisionVariables = {
    requestId: number;
    request: PublicationDecisionRequest;
};

export function useApprovePublication() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ requestId, request }: DecisionVariables) =>
            unwrapActionResult(await approvePublicationAction(requestId, request)),
        retry: false,
        onSuccess: (_response, variables) =>
            invalidatePublication(queryClient, variables.request.pro_id ?? undefined),
    });
}

export function useRejectPublication() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ requestId, request }: DecisionVariables) =>
            unwrapActionResult(await rejectPublicationAction(requestId, request)),
        retry: false,
        onSuccess: (_response, variables) =>
            invalidatePublication(queryClient, variables.request.pro_id ?? undefined),
    });
}
