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

interface PlanEcosystemValue {
    context: PlanContext | null;
    limitUsage: LimitUsageItem[];
    plans: BillingPlansResponse['planes'];
    compliance: ComplianceResponse | undefined;
    subscription: Subscription | undefined;
    subscriptionStatus: SubscriptionStatus;
    subscriptionPlanCode: string | null;
    isLoading: boolean;
    isError: boolean;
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
}

export function PlanEcosystemProvider({
    children,
    initialCompliance,
    initialPlans,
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

    const complianceQuery = useCompliance();
    const refreshComplianceMutation = useRefreshCompliance();
    const plansQuery = useBillingPlans();
    const subscriptionQuery = useCurrentSubscription({
        enabled: canManageBilling,
        polling: true,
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
        return buildPlanContext({
            compliance,
            plans,
            role: role ?? undefined,
            canManageBilling,
        });
    }, [compliance, plans, role, canManageBilling]);

    const limitUsage = useMemo(() => {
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
                'free-upgrade-strip',
                'suspended-banner',
                'exceeded-banner',
                ...limitUsage.map((item) => `limit-warning-${item.code}`),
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

    const openSubscribeCheckout = useCallback(
        (plan: BillingPlan) => {
            checkout.openCheckout(plan);
        },
        [checkout]
    );

    const value = useMemo<PlanEcosystemValue>(
        () => ({
            context,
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
