'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BillingApi } from '@/api/endpoints/billing';
import {
    cancelSubscriptionAction,
    changePlanAction,
    createSubscriptionAction,
} from '@/actions/business-features/billing';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { STALE_CATALOG } from '@/lib/react-query/queryConfig';
import { toApiDomainError } from '@/types/api/domain-error';
import { unwrapActionResult } from '@/types/api/action-result';
import type {
    CancelSubscriptionRequest,
    ChangePlanRequest,
    CreateSubscriptionRequest,
} from '@/types/domain/billing';
import { getSubscriptionPollingInterval } from './billingPolling';

const billingApi = new BillingApi();
const SUBSCRIPTION_STALE_TIME = 30_000;
async function invalidateBilling(queryClient: ReturnType<typeof useQueryClient>) {
    await Promise.all([
        queryClient.invalidateQueries({
            queryKey: businessQueryKeys.billing.subscription(),
        }),
        queryClient.invalidateQueries({
            queryKey: businessQueryKeys.business.compliance(),
        }),
    ]);
}

export function useBillingPlans(enabled = true) {
    return useQuery({
        queryKey: businessQueryKeys.billing.plans(),
        queryFn: async () => {
            try {
                return await billingApi.getPlans();
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled,
        staleTime: STALE_CATALOG,
    });
}

export function useCurrentSubscription(options: {
    enabled?: boolean;
    polling?: boolean;
} = {}) {
    const { enabled = true, polling = true } = options;
    return useQuery({
        queryKey: businessQueryKeys.billing.subscription(),
        queryFn: async () => {
            try {
                return await billingApi.getCurrentSubscription();
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        enabled,
        staleTime: SUBSCRIPTION_STALE_TIME,
        retry: false,
        refetchOnWindowFocus: polling,
        refetchInterval: (query) => {
            const status = query.state.data?.suscripcion.status;
            return getSubscriptionPollingInterval(status, polling);
        },
    });
}

export function useCreateSubscription() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (request: CreateSubscriptionRequest) => unwrapActionResult(
            await createSubscriptionAction(request)
        ),
        retry: false,
        onSuccess: async (response) => {
            queryClient.setQueryData(
                businessQueryKeys.billing.subscription(),
                response
            );
            await invalidateBilling(queryClient);
        },
    });
}

export function useSyncSubscription() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async () => {
            try {
                return await billingApi.syncCurrentSubscription();
            } catch (error) {
                throw toApiDomainError(error);
            }
        },
        retry: false,
        onSuccess: async (response) => {
            queryClient.setQueryData(
                businessQueryKeys.billing.subscription(),
                {
                    suscripcion: response.suscripcion,
                    mensaje: response.mensaje,
                }
            );
            await invalidateBilling(queryClient);
        },
    });
}

export function useChangePlan() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (request: ChangePlanRequest) => unwrapActionResult(
            await changePlanAction(request)
        ),
        retry: false,
        onSuccess: async (response) => {
            queryClient.setQueryData(
                businessQueryKeys.billing.subscription(),
                response
            );
            await invalidateBilling(queryClient);
        },
    });
}

export function useCancelSubscription() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (request: CancelSubscriptionRequest = {}) => unwrapActionResult(
            await cancelSubscriptionAction(request)
        ),
        retry: false,
        onSuccess: async (response) => {
            queryClient.setQueryData(
                businessQueryKeys.billing.subscription(),
                response
            );
            await invalidateBilling(queryClient);
        },
    });
}
