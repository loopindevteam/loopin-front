import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import {
    useCancelSubscription,
    useCreateSubscription,
    useCurrentSubscription,
} from '@/hooks/business/useBilling';
import { useRefreshCompliance } from '@/hooks/business/useCompliance';
import { FREE_PLAN_CODE, PREMIUM_PLAN_CODE } from '@/lib/business/plan/constants';
import { openEnterprisePlanContact } from '@/lib/business/plan/openEnterprisePlanContact';
import {
    navigateCheckoutWindow,
    openCheckoutPlaceholder,
    resolveInitPointRedirect,
} from '@/lib/business/plan/redirectToInitPoint';
import {
    SUBSCRIPTION_CHECKOUT,
    SUBSCRIPTION_UPGRADE,
} from '@/lib/business/plan/subscriptionCopy';
import { useAuthStore } from '@/stores/useAuthStore';
import type { BillingPlan } from '@/types/domain/billing';
import { ApiDomainError } from '@/types/api/domain-error';

const BLOCKING_FOR_UPGRADE = new Set(['active', 'grace_period', 'pending_checkout']);

function subscriptionErrorMessage(error: unknown): string {
    if (error instanceof ApiDomainError) {
        if (error.code === 'CONFLICT') {
            return 'Ya tenés una suscripción activa o pendiente.';
        }
        if (error.code === 'RATE_LIMITED') {
            return 'Demasiados intentos. Esperá un momento e intentá de nuevo.';
        }
        if (error.code === 'PAYMENT_PROVIDER_ERROR') {
            return 'Mercado Pago no pudo procesar la solicitud. Intentá más tarde.';
        }
        return error.message;
    }
    return error instanceof Error ? error.message : 'No se pudo iniciar la suscripción.';
}

function cancelErrorMessage(error: unknown): string {
    if (error instanceof ApiDomainError) return error.message;
    return error instanceof Error ? error.message : 'No se pudo cancelar la suscripción.';
}

export function usePlanSubscribeCheckout() {
    const [selectedPlan, setSelectedPlan] = useState<BillingPlan | null>(null);
    const [upgradeTarget, setUpgradeTarget] = useState<BillingPlan | null>(null);
    const createMutation = useCreateSubscription();
    const cancelMutation = useCancelSubscription();
    const refreshComplianceMutation = useRefreshCompliance();
    const subscriptionQuery = useCurrentSubscription({ polling: false });
    const defaultEmail = useAuthStore((state) => state.getUser()?.email ?? '');

    const openCheckout = useCallback(
        (plan: BillingPlan) => {
            if (plan.pla_codigo === FREE_PLAN_CODE) return;

            if (plan.pla_codigo === PREMIUM_PLAN_CODE) {
                openEnterprisePlanContact();
                return;
            }

            const subscription = subscriptionQuery.data?.suscripcion;
            const status = subscription?.status;
            const needsCancelFirst =
                status != null &&
                BLOCKING_FOR_UPGRADE.has(status) &&
                subscription?.pla_codigo != null &&
                subscription.pla_codigo !== plan.pla_codigo;

            if (needsCancelFirst) {
                setUpgradeTarget(plan);
                return;
            }

            setSelectedPlan(plan);
        },
        [subscriptionQuery.data?.suscripcion]
    );

    const closeCheckout = useCallback(() => {
        if (createMutation.isPending) return;
        setSelectedPlan(null);
    }, [createMutation.isPending]);

    const closeUpgradeDialog = useCallback(() => {
        if (cancelMutation.isPending) return;
        setUpgradeTarget(null);
    }, [cancelMutation.isPending]);

    const confirmUpgrade = useCallback(async () => {
        if (!upgradeTarget) return;

        try {
            await cancelMutation.mutateAsync({});
            try {
                await refreshComplianceMutation.mutateAsync();
            } catch {
                // El cancel ya invalidó billing; el refresh es best-effort.
            }
            toast.success(SUBSCRIPTION_UPGRADE.success);
            const nextPlan = upgradeTarget;
            setUpgradeTarget(null);
            setSelectedPlan(nextPlan);
        } catch (error) {
            toast.error(cancelErrorMessage(error));
            throw error;
        }
    }, [cancelMutation, refreshComplianceMutation, upgradeTarget]);

    const confirmCheckout = useCallback(
        async (payerEmail: string) => {
            if (!selectedPlan) return;

            const checkoutWindow = openCheckoutPlaceholder();

            try {
                const response = await createMutation.mutateAsync({
                    pla_codigo: selectedPlan.pla_codigo,
                    payer_email: payerEmail,
                });

                const redirectUrl = resolveInitPointRedirect(
                    response.suscripcion.init_point
                );

                if (!redirectUrl) {
                    checkoutWindow?.close();
                    toast.error('No recibimos el enlace de pago de Mercado Pago.');
                    return;
                }

                const opened = navigateCheckoutWindow(checkoutWindow, redirectUrl);
                if (!opened) {
                    toast.error(SUBSCRIPTION_CHECKOUT.popupBlocked);
                    return;
                }

                toast.success(SUBSCRIPTION_CHECKOUT.opened);
                setSelectedPlan(null);
            } catch (error) {
                checkoutWindow?.close();
                toast.error(subscriptionErrorMessage(error));
                throw error;
            }
        },
        [createMutation, selectedPlan]
    );

    const subscription = subscriptionQuery.data?.suscripcion;
    const upgradeCurrentPlanName =
        subscription?.plan?.trim() || subscription?.pla_codigo || 'tu plan actual';
    const upgradeNextPlanName = upgradeTarget?.pla_nombre ?? 'el nuevo plan';

    return {
        selectedPlan,
        defaultEmail,
        openCheckout,
        closeCheckout,
        confirmCheckout,
        isSubmitting: createMutation.isPending,
        upgradeTarget,
        upgradeDialogOpen: upgradeTarget != null,
        upgradeMessage: SUBSCRIPTION_UPGRADE.message(
            upgradeCurrentPlanName,
            upgradeNextPlanName
        ),
        closeUpgradeDialog,
        confirmUpgrade,
        isUpgrading: cancelMutation.isPending || refreshComplianceMutation.isPending,
    };
}
