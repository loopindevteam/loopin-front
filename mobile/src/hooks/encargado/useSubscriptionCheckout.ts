// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01).
import { mobileQueryKeys } from '@loopin/query-core';
import type { CancelSubscriptionRequest, CreateSubscriptionFormValues } from '@loopin/api-contracts';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import * as WebBrowser from 'expo-web-browser';
import { useBusinessStatusApi } from '@/api/useBusinessStatusApi';
import { requireOnlineForSensitiveAction } from '@/network/sensitiveAction';
import { useNetworkStatus } from '@/network/useNetworkStatus';

export async function openCheckout(initPoint: string) {
  return WebBrowser.openBrowserAsync(initPoint);
}

export function useCreateSubscription() {
  const api = useBusinessStatusApi();
  const queryClient = useQueryClient();
  const networkStatus = useNetworkStatus();

  return useMutation({
    mutationFn: async (data: CreateSubscriptionFormValues) => {
      requireOnlineForSensitiveAction(networkStatus);
      return api.createSubscription(data);
    },
    retry: 0,
    onSuccess: (data) => {
      queryClient.setQueryData(mobileQueryKeys.encargado.businessStatus.subscription(), data);
    },
  });
}

export function useSyncSubscription() {
  const api = useBusinessStatusApi();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => api.syncSubscription(),
    onSuccess: async (data) => {
      queryClient.setQueryData(mobileQueryKeys.encargado.businessStatus.subscription(), data);
      if (data.suscripcion?.status === 'active') {
        await queryClient.invalidateQueries({
          queryKey: mobileQueryKeys.encargado.businessStatus.compliance(),
        });
      }
    },
  });
}

export function useCancelSubscription() {
  const api = useBusinessStatusApi();
  const queryClient = useQueryClient();
  const networkStatus = useNetworkStatus();

  return useMutation({
    mutationFn: async (data: CancelSubscriptionRequest) => {
      requireOnlineForSensitiveAction(networkStatus);
      return api.cancelSubscription(data);
    },
    retry: 0,
    onSuccess: async (data) => {
      queryClient.setQueryData(mobileQueryKeys.encargado.businessStatus.subscription(), data);
      await queryClient.invalidateQueries({
        queryKey: mobileQueryKeys.encargado.businessStatus.compliance(),
      });
    },
  });
}
