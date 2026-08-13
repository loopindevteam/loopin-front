'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { PublicationApi } from '@/api/endpoints/publication';
import {
    approvePublicationAction,
    publishProductAction,
    rejectPublicationAction,
    requestBusinessPublicationAction,
} from '@/actions/business-features/publication';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import type {
    PublicationDecisionRequest,
    PublicationRequestsQuery,
    RequestBusinessPublicationRequest,
} from '@/types/domain/publication';
import { toApiDomainError } from '@/types/api/domain-error';
import { unwrapActionResult } from '@/types/api/action-result';

const publicationApi = new PublicationApi();
const PUBLICATION_STALE_TIME = 60_000;
/** Moderación automática suele resolver en pocos segundos. */
const AUTO_MODERATION_REFETCH_MS = 4_000;

/**
 * Una sola invalidación por familia de keys.
 * `['productos']` ya cubre `['productos','sucursal']` — no duplicar.
 */
async function invalidatePublication(
    queryClient: ReturnType<typeof useQueryClient>,
    productId?: number
) {
    const invalidations: Array<Promise<unknown>> = [
        queryClient.invalidateQueries({
            queryKey: businessQueryKeys.publication.requests(),
        }),
        queryClient.invalidateQueries({
            queryKey: businessQueryKeys.business.compliance(),
        }),
        queryClient.invalidateQueries({ queryKey: ['productos'] }),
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

export function usePublicationRequests(
    enabledOrQuery: boolean | PublicationRequestsQuery = true,
    maybeEnabled?: boolean
) {
    const query =
        typeof enabledOrQuery === 'boolean' ? undefined : enabledOrQuery;
    const enabled =
        typeof enabledOrQuery === 'boolean'
            ? enabledOrQuery
            : (maybeEnabled ?? true);

    return useQuery({
        queryKey: businessQueryKeys.publication.requests(query ?? {}),
        queryFn: async () => {
            try {
                return await publicationApi.getRequests(query);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled,
        staleTime: PUBLICATION_STALE_TIME,
    });
}

export function usePublicationRequestDetail(requestId: number | null) {
    return useQuery({
        queryKey: businessQueryKeys.publication.requestDetail(requestId ?? 0),
        queryFn: async () => {
            try {
                return await publicationApi.getRequestDetail(requestId!);
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled: requestId != null && requestId > 0,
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
            window.setTimeout(() => {
                void invalidatePublication(queryClient, response.data.pro_id);
            }, AUTO_MODERATION_REFETCH_MS);
        },
    });
}

export function useRequestBusinessPublication() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (request: RequestBusinessPublicationRequest) =>
            unwrapActionResult(await requestBusinessPublicationAction(request)),
        retry: false,
        onSuccess: () => invalidatePublication(queryClient),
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
        onSuccess: () => invalidatePublication(queryClient),
    });
}

export function useRejectPublication() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ requestId, request }: DecisionVariables) =>
            unwrapActionResult(await rejectPublicationAction(requestId, request)),
        retry: false,
        onSuccess: () => invalidatePublication(queryClient),
    });
}
