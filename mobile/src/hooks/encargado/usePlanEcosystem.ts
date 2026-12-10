// Reconciliación pendiente: docs/MOBILE_RECONCILIACION.md (A-01, D-09).
import { mobileQueryKeys, mobileStaleTime } from '@loopin/query-core';
import { canManageBusiness } from '@loopin/auth-core';
import type { LimiteUsoItem, PlanLimitCode } from '@loopin/api-contracts';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useRef } from 'react';
import { useBusinessStatusApi } from '@/api/useBusinessStatusApi';
import { useMobileAuthSession } from '@/auth/AuthSessionProvider';
import {
  deriveGateStatus,
  formatPlanLimit,
  getSubscriptionPollingInterval,
  resolvePlanLimitGate,
  type GateStatus,
  type PlanLimitGateResult,
} from '@/utils/planLimits';
import { resolveCommercePublicationState, type CommercePublicationState } from '@loopin/api-contracts';

const PUBLICATION_LABELS: Record<CommercePublicationState, string> = {
  published: 'Publicado',
  under_review: 'En revisión',
  rejected: 'Rechazado',
  not_published: 'Sin publicar',
  unknown: 'Sin estado',
};

export function usePlanEcosystem() {
  const api = useBusinessStatusApi();
  const queryClient = useQueryClient();
  const { businessRole } = useMobileAuthSession();
  const canManage = canManageBusiness(businessRole);

  const sucursalQuery = useQuery({
    queryKey: mobileQueryKeys.encargado.businessStatus.sucursal(),
    queryFn: () => api.getSucursalEncargado(),
    staleTime: mobileStaleTime.encargadoBusinessStatus,
  });

  const complianceQuery = useQuery({
    queryKey: mobileQueryKeys.encargado.businessStatus.compliance(),
    queryFn: () => api.getCompliance(),
    staleTime: mobileStaleTime.encargadoCompliance,
  });

  const planesQuery = useQuery({
    queryKey: mobileQueryKeys.encargado.businessStatus.planes(),
    queryFn: () => api.getPlanes(),
    staleTime: mobileStaleTime.encargadoPlanCatalog,
  });

  const subscriptionQuery = useQuery({
    queryKey: mobileQueryKeys.encargado.businessStatus.subscription(),
    queryFn: () => api.getCurrentSubscription(),
    enabled: canManage,
    staleTime: mobileStaleTime.encargadoSubscription,
    refetchInterval: (query) =>
      getSubscriptionPollingInterval(query.state.data?.suscripcion?.status, canManage),
  });

  const refreshComplianceMutation = useMutation({
    mutationFn: () => api.refreshCompliance(),
    onSuccess: (data) => {
      queryClient.setQueryData(mobileQueryKeys.encargado.businessStatus.compliance(), data);
    },
  });

  const refreshCompliance = useCallback(async () => {
    try {
      return await refreshComplianceMutation.mutateAsync();
    } catch {
      return null;
    }
  }, [refreshComplianceMutation]);

  const limitUsage: LimiteUsoItem[] = complianceQuery.data?.data?.limites_uso ?? [];

  const getLimitGate = useCallback(
    (code: PlanLimitCode): PlanLimitGateResult => {
      const item = limitUsage.find((entry) => entry.limite_codigo === code);
      return resolvePlanLimitGate(item);
    },
    [limitUsage]
  );

  const getLimitStatus = useCallback(
    (code: PlanLimitCode): GateStatus => {
      const item = limitUsage.find((entry) => entry.limite_codigo === code);
      return deriveGateStatus(item);
    },
    [limitUsage]
  );

  // Compliance backend cache lags a few minutes; si la suscripción ya está
  // `active` pero compliance todavía marca `suspended`/no compliant, se
  // fuerza un refresh una sola vez para evitar que el gate bloquee de más
  // (mismo problema que el `PlanEcosystemProvider` de web).
  const driftRefreshedRef = useRef<string | null>(null);
  useEffect(() => {
    const subscriptionStatus = subscriptionQuery.data?.suscripcion?.status;
    const billingStatus = complianceQuery.data?.data?.suc_billing_status;
    const isCompliant = complianceQuery.data?.data?.is_compliant;

    if (subscriptionStatus !== 'active') return;
    if (isCompliant !== false && billingStatus !== 'suspended') return;

    const key = `${subscriptionQuery.dataUpdatedAt}`;
    if (driftRefreshedRef.current === key) return;
    driftRefreshedRef.current = key;

    void refreshCompliance();
  }, [
    subscriptionQuery.data?.suscripcion?.status,
    subscriptionQuery.dataUpdatedAt,
    complianceQuery.data?.data?.suc_billing_status,
    complianceQuery.data?.data?.is_compliant,
    refreshCompliance,
  ]);

  const sucursal = sucursalQuery.data?.sucursal;
  const plan = complianceQuery.data?.data?.plan;
  const publicationState = resolveCommercePublicationState(sucursal?.suc_est);

  return {
    sucursal,
    compliance: complianceQuery.data?.data,
    planes: planesQuery.data?.planes ?? [],
    subscription: subscriptionQuery.data?.suscripcion ?? null,
    limitUsage,
    getLimitGate,
    getLimitStatus,
    formatPlanLimit,
    refreshCompliance,
    isRefreshingCompliance: refreshComplianceMutation.isPending,
    planName: plan?.pla_nombre ?? null,
    isSuspended: complianceQuery.data?.data?.suc_billing_status === 'suspended',
    isCompliant: complianceQuery.data?.data?.is_compliant ?? true,
    publicationState,
    publicationLabel: PUBLICATION_LABELS[publicationState],
    sucColor: sucursal?.suc_color ?? null,
    isLoading: sucursalQuery.isLoading || complianceQuery.isLoading,
    sucursalQuery,
    complianceQuery,
    planesQuery,
    subscriptionQuery,
  };
}
