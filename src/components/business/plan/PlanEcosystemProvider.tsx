'use client';

import { createContext, use, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
    useBillingPlans,
    useCurrentSubscription,
} from '@/hooks/business/useBilling';
import { usePlanSubscribeCheckout } from '@/hooks/business/usePlanSubscribeCheckout';
import { useCompliance, useRefreshCompliance } from '@/hooks/business/useCompliance';
import { hasCapability } from '@/lib/auth/capabilities';
import {
    buildPlanContext,
    deriveLimitUsage,
    mapComplianceLimitUsage,
    dismissPrompt,
    readDismissedPromptIds,
    resolvePlanPrompts,
    applyDisplayPlanToContext,
    resolveDisplayPlan,
    findPlanByCode,
    type PlanContext,
    type PlanPrompt,
    type PlanPromptSurface,
    type LimitUsageItem,
} from '@/lib/business/plan';
import { businessQueryKeys } from '@/lib/react-query/businessQueryKeys';
import { useAuthStore } from '@/stores/useAuthStore';
import type { BillingPlan, BillingPlansResponse, Subscription, SubscriptionStatus } from '@/types/domain/billing';
import type { ComplianceResponse } from '@/types/domain/compliance';
import SubscribeCheckoutModal from './SubscribeCheckoutModal';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';

interface PlanEcosystemValue {
    context: PlanContext | null;
    /** Plan a mostrar en UI (prioriza suscripción activa si compliance está desfasado). */
    displayPlanCode: string | null;
    displayPlanName: string | null;
    limitUsage: LimitUsageItem[];
    plans: BillingPlansResponse['planes'];
    compliance: ComplianceResponse | undefined;
    subscription: Subscription | undefined;
    subscriptionStatus: SubscriptionStatus;
    subscriptionPlanCode: string | null;
    isLoading: boolean;
    isError: boolean;
    /** Primer error de las queries del plan (para mostrar el motivo). */
    error: unknown;
    canManageBilling: boolean;
    getPrompts: (surface: PlanPromptSurface) => PlanPrompt[];
    dismissPromptById: (promptId: string) => void;
    refetch: () => Promise<void>;
    refetchSubscription: () => Promise<void>;
    refreshCompliance: () => Promise<void>;
    isRefreshingCompliance: boolean;
    openSubscribeCheckout: (plan: BillingPlan) => void;
}

const PlanEcosystemContext = createContext<PlanEcosystemValue | null>(null);

interface PlanEcosystemProviderProps {
    children: ReactNode;
    initialCompliance?: ComplianceResponse;
    initialPlans?: BillingPlansResponse;
    /** Cuando false, no dispara POSTs (p. ej. TyC pendiente). */
    queriesEnabled?: boolean;
}

export function PlanEcosystemProvider({
    children,
    initialCompliance,
    initialPlans,
    queriesEnabled = true,
}: PlanEcosystemProviderProps) {
    const queryClient = useQueryClient();
    const pathname = usePathname();
    const seededRef = useRef(false);
    const role = useAuthStore((state) => state.getRole());
    const canManageBilling = hasCapability(role ?? undefined, 'manage_billing');

    useEffect(() => {
        if (seededRef.current) return;
        if (initialCompliance) {
            queryClient.setQueryData(
                businessQueryKeys.business.compliance(),
                initialCompliance
            );
        }
        if (initialPlans) {
            queryClient.setQueryData(
                businessQueryKeys.billing.plans(),
                initialPlans
            );
        }
        seededRef.current = true;
    }, [initialCompliance, initialPlans, queryClient]);

    const complianceQuery = useCompliance(queriesEnabled);
    const refreshComplianceMutation = useRefreshCompliance();
    const plansQuery = useBillingPlans(queriesEnabled);
    const subscriptionQuery = useCurrentSubscription({
        enabled: queriesEnabled && canManageBilling,
        polling: queriesEnabled && canManageBilling,
    });
    const checkout = usePlanSubscribeCheckout();

    const [dismissVersion, setDismissVersion] = useState(0);

    const compliance = complianceQuery.data;
    const plans = useMemo(
        () => plansQuery.data?.planes ?? initialPlans?.planes ?? [],
        [plansQuery.data?.planes, initialPlans?.planes]
    );

    const subscription = subscriptionQuery.data?.suscripcion;
    const subscriptionStatus = subscription?.status ?? 'none';
    const subscriptionPlanCode = subscription?.pla_codigo ?? null;

    const context = useMemo(() => {
        if (!compliance) return null;
        const base = buildPlanContext({
            compliance,
            plans,
            role: role ?? undefined,
            canManageBilling,
        });
        const display = resolveDisplayPlan(base, subscriptionQuery.data?.suscripcion);
        let next = applyDisplayPlanToContext(base, display);
        if (display?.fromSubscription) {
            const catalogPlan = findPlanByCode(plans, display.planCode);
            if (catalogPlan) {
                next = {
                    ...next,
                    currentPlanLimits: catalogPlan.limites ?? {},
                };
            }
        }
        return next;
    }, [compliance, plans, role, canManageBilling, subscriptionQuery.data?.suscripcion]);

    const displayPlanCode = context?.planCode ?? null;
    const displayPlanName = context?.planName ?? null;

    const limitUsage = useMemo(() => {
        const complianceStaleFree =
            Boolean(context?.hasPaidAccess) &&
            compliance?.data.plan.source === 'free_plan';

        if (complianceStaleFree && context) {
            return deriveLimitUsage(context.currentPlanLimits);
        }

        if (!compliance?.data.limites_uso?.length) {
            if (!context) return [];
            return deriveLimitUsage(context.currentPlanLimits);
        }
        return mapComplianceLimitUsage(compliance.data.limites_uso);
    }, [compliance, context]);

    const getPrompts = useCallback(
        (surface: PlanPromptSurface): PlanPrompt[] => {
            if (!context) return [];
            const candidateIds = [
                'current-plan-strip',
                'free-upgrade-strip',
                'suspended-banner',
                'exceeded-banner',
                ...limitUsage.map((item) => `limit-warning-${item.code}`),
                ...limitUsage.map((item) => `limit-at-limit-${item.code}`),
                'limit-missing-productos_cumpleanios_max',
            ];
            const dismissedIds =
                typeof window !== 'undefined'
                    ? readDismissedPromptIds(window.localStorage, candidateIds)
                    : new Set<string>();

            return resolvePlanPrompts({
                context,
                surface,
                pathname,
                limitUsage,
                dismissedIds,
            });
        },
        // `dismissVersion` no se lee adentro: cambia al descartar un prompt para que se
        // vuelva a leer localStorage. Sacarlo dejaría visible el prompt descartado.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [context, pathname, limitUsage, dismissVersion]
    );

    const dismissPromptById = useCallback((promptId: string) => {
        if (typeof window !== 'undefined') {
            dismissPrompt(window.localStorage, promptId);
        }
        setDismissVersion((value) => value + 1);
    }, []);

    const refetch = useCallback(async () => {
        await Promise.all([
            complianceQuery.refetch(),
            plansQuery.refetch(),
        ]);
    }, [complianceQuery, plansQuery]);

    const refetchSubscription = useCallback(async () => {
        await subscriptionQuery.refetch();
    }, [subscriptionQuery]);

    const refreshCompliance = useCallback(async () => {
        await refreshComplianceMutation.mutateAsync();
    }, [refreshComplianceMutation]);

    // Si MP ya está active/grace pero compliance crudo sigue en otro plan (cache), forzar refresh.
    const mismatchRefreshKeyRef = useRef<string | null>(null);
    const compliancePlanCode = compliance?.data.plan.pla_codigo ?? null;
    const complianceHasAccess = compliance?.data.has_access ?? false;
    useEffect(() => {
        if (!canManageBilling || !subscriptionPlanCode) return;
        if (subscriptionStatus !== 'active' && subscriptionStatus !== 'grace_period') {
            return;
        }
        if (compliancePlanCode === subscriptionPlanCode && complianceHasAccess) return;

        const key = `${subscriptionStatus}:${subscriptionPlanCode}:${compliancePlanCode}`;
        if (mismatchRefreshKeyRef.current === key) return;
        mismatchRefreshKeyRef.current = key;
        void refreshCompliance();
    }, [
        canManageBilling,
        compliancePlanCode,
        complianceHasAccess,
        subscriptionPlanCode,
        subscriptionStatus,
        refreshCompliance,
    ]);

    const openSubscribeCheckout = useCallback(
        (plan: BillingPlan) => {
            checkout.openCheckout(plan);
        },
        [checkout]
    );

    const value = useMemo<PlanEcosystemValue>(
        () => ({
            context,
            displayPlanCode,
            displayPlanName,
            limitUsage,
            plans,
            compliance,
            subscription,
            subscriptionStatus,
            subscriptionPlanCode,
            isLoading:
                complianceQuery.isLoading ||
                plansQuery.isLoading ||
                (canManageBilling && subscriptionQuery.isLoading),
            isError:
                complianceQuery.isError ||
                plansQuery.isError ||
                (canManageBilling && subscriptionQuery.isError),
            error:
                complianceQuery.error ??
                plansQuery.error ??
                (canManageBilling ? subscriptionQuery.error : null),
            canManageBilling,
            getPrompts,
            dismissPromptById,
            refetch,
            refetchSubscription,
            refreshCompliance,
            isRefreshingCompliance: refreshComplianceMutation.isPending,
            openSubscribeCheckout,
        }),
        [
            context,
            displayPlanCode,
            displayPlanName,
            limitUsage,
            plans,
            compliance,
            subscription,
            subscriptionStatus,
            subscriptionPlanCode,
            complianceQuery.isLoading,
            plansQuery.isLoading,
            subscriptionQuery.isLoading,
            complianceQuery.isError,
            plansQuery.isError,
            subscriptionQuery.isError,
            complianceQuery.error,
            plansQuery.error,
            subscriptionQuery.error,
            canManageBilling,
            getPrompts,
            dismissPromptById,
            refetch,
            refetchSubscription,
            refreshCompliance,
            refreshComplianceMutation.isPending,
            openSubscribeCheckout,
        ]
    );

    return (
        <PlanEcosystemContext.Provider value={value}>
            {children}
            <SubscribeCheckoutModal
                plan={checkout.selectedPlan}
                defaultEmail={checkout.defaultEmail}
                isSubmitting={checkout.isSubmitting}
                onClose={checkout.closeCheckout}
                onConfirm={checkout.confirmCheckout}
            />
            <ConfirmDialog
                isOpen={checkout.upgradeDialogOpen}
                onClose={checkout.closeUpgradeDialog}
                onConfirm={checkout.confirmUpgrade}
                title={checkout.upgradeTitle}
                message={checkout.upgradeMessage}
                confirmText={checkout.upgradeConfirmText}
                variant="warning"
                suppressSuccessToast
                suppressErrorToast
            />
        </PlanEcosystemContext.Provider>
    );
}

export function usePlanEcosystem(): PlanEcosystemValue {
    const value = use(PlanEcosystemContext);
    if (!value) {
        throw new Error('usePlanEcosystem must be used within PlanEcosystemProvider');
    }
    return value;
}
