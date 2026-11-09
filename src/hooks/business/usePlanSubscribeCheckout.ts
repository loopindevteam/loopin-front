import { useCallback, useState } from 'react';
import toast from 'react-hot-toast';
import {
    useBillingPlans,
    useCancelSubscription,
    useChangePlan,
    useCreateSubscription,
    useCurrentSubscription,
} from '@/hooks/business/useBilling';
import { useRefreshComplianceQuietly } from '@/hooks/business/useCompliance';
import { FREE_PLAN_CODE } from '@/lib/business/plan/constants';
import { formatSubscriptionDate } from '@/lib/business/plan/formatSubscriptionDate';
import {
    navigateCheckoutWindow,
    openCheckoutPlaceholder,
    resolveInitPointRedirect,
} from '@/lib/business/plan/redirectToInitPoint';
import { resolvePlanChangeFlow } from '@/lib/business/plan/resolvePlanChangeFlow';
import { resolvePlanChangeTiming } from '@/lib/business/plan/resolvePlanChangeTiming';
import {
    SUBSCRIPTION_CHECKOUT,
    SUBSCRIPTION_PAID_PERIOD_CHECKOUT,
    SUBSCRIPTION_PLAN_CHANGE,
    SUBSCRIPTION_RESUBSCRIBE,
    SUBSCRIPTION_UPGRADE,
} from '@/lib/business/plan/subscriptionCopy';
import { useAuthStore } from '@/stores/useAuthStore';
import type { BillingPlan } from '@/types/domain/billing';
import { ApiDomainError } from '@/types/api/domain-error';

/** Flujos que pasan por el diálogo de confirmación antes de cambiar de plan. */
type ConfirmedPlanChangeFlow =
    | 'change'
    | 'replace_checkout'
    | 'checkout_over_paid_period'
    | 'resubscribe_over_paid_period';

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

function planChangeErrorMessage(error: unknown): string {
    if (error instanceof ApiDomainError) {
        if (error.code === 'RATE_LIMITED') {
            return 'Demasiados intentos. Esperá un momento e intentá de nuevo.';
        }
        if (error.code === 'PAYMENT_PROVIDER_ERROR') {
            return 'Mercado Pago no pudo actualizar la suscripción. Intentá más tarde.';
        }
        return error.message;
    }
    return error instanceof Error ? error.message : 'No se pudo cambiar el plan.';
}

function cancelErrorMessage(error: unknown): string {
    if (error instanceof ApiDomainError) return error.message;
    return error instanceof Error ? error.message : 'No se pudo cancelar la suscripción.';
}

export function usePlanSubscribeCheckout() {
    const [selectedPlan, setSelectedPlan] = useState<BillingPlan | null>(null);
    const [upgradeTarget, setUpgradeTarget] = useState<BillingPlan | null>(null);
    const [upgradeFlow, setUpgradeFlow] = useState<ConfirmedPlanChangeFlow | null>(null);
    const createMutation = useCreateSubscription();
    const cancelMutation = useCancelSubscription();
    const changePlanMutation = useChangePlan();
    const { refreshQuietly: refreshComplianceQuietly, isPending: isRefreshingCompliance } =
        useRefreshComplianceQuietly();
    const subscriptionQuery = useCurrentSubscription({ polling: false });
    const plansQuery = useBillingPlans();
    const defaultEmail = useAuthStore((state) => state.getUser()?.email ?? '');

    const openCheckout = useCallback(
        (plan: BillingPlan) => {
            if (plan.pla_codigo === FREE_PLAN_CODE) return;

            const subscription = subscriptionQuery.data?.suscripcion;
            const flow = resolvePlanChangeFlow(
                subscription?.status,
                subscription?.pla_codigo,
                plan.pla_codigo,
                subscription?.has_access ?? false
            );

            if (flow === 'same_plan') return;
            if (flow === 'regularize_first') {
                toast.error(SUBSCRIPTION_PLAN_CHANGE.regularizeFirst);
                return;
            }
            if (flow === 'cancel_paused_first') {
                toast.error(SUBSCRIPTION_PLAN_CHANGE.cancelPausedFirst);
                return;
            }
            if (
                flow === 'change' ||
                flow === 'replace_checkout' ||
                flow === 'checkout_over_paid_period' ||
                flow === 'resubscribe_over_paid_period'
            ) {
                setUpgradeFlow(flow);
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
        if (cancelMutation.isPending || changePlanMutation.isPending) return;
        setUpgradeTarget(null);
        setUpgradeFlow(null);
    }, [cancelMutation.isPending, changePlanMutation.isPending]);

    const confirmUpgrade = useCallback(async () => {
        if (!upgradeTarget || !upgradeFlow) return;

        if (
            upgradeFlow === 'checkout_over_paid_period' ||
            upgradeFlow === 'resubscribe_over_paid_period'
        ) {
            setUpgradeTarget(null);
            setUpgradeFlow(null);
            setSelectedPlan(upgradeTarget);
            return;
        }

        if (upgradeFlow === 'change') {
            try {
                const response = await changePlanMutation.mutateAsync({
                    pla_codigo: upgradeTarget.pla_codigo,
                });
                await refreshComplianceQuietly();
                toast.success(response.mensaje);
                setUpgradeTarget(null);
                setUpgradeFlow(null);
            } catch (error) {
                toast.error(planChangeErrorMessage(error));
                throw error;
            }
            return;
        }

        try {
            await cancelMutation.mutateAsync({});
            await refreshComplianceQuietly();
            toast.success(SUBSCRIPTION_UPGRADE.success);
            const nextPlan = upgradeTarget;
            setUpgradeTarget(null);
            setUpgradeFlow(null);
            setSelectedPlan(nextPlan);
        } catch (error) {
            toast.error(cancelErrorMessage(error));
            throw error;
        }
    }, [cancelMutation, changePlanMutation, refreshComplianceQuietly, upgradeFlow, upgradeTarget]);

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
    const nextPaymentDate = formatSubscriptionDate(subscription?.next_payment_date);

    let upgradeMessage = SUBSCRIPTION_UPGRADE.message(upgradeCurrentPlanName, upgradeNextPlanName);
    let upgradeTitle: string = SUBSCRIPTION_UPGRADE.title;
    let upgradeConfirmText: string = SUBSCRIPTION_UPGRADE.confirm;
    if (upgradeFlow === 'change' && upgradeTarget) {
        upgradeTitle = SUBSCRIPTION_PLAN_CHANGE.title;
        upgradeConfirmText = SUBSCRIPTION_PLAN_CHANGE.confirm;
        const pendingChange = subscription?.cambio_plan_pendiente;
        const timing = resolvePlanChangeTiming(
            plansQuery.data?.planes,
            subscription?.pla_codigo,
            upgradeTarget,
            pendingChange
        );
        if (timing === 'now') {
            upgradeMessage = SUBSCRIPTION_PLAN_CHANGE.upgradeMessage(
                upgradeCurrentPlanName,
                upgradeNextPlanName,
                nextPaymentDate
            );
        } else if (timing === 'next_renewal') {
            upgradeMessage = SUBSCRIPTION_PLAN_CHANGE.downgradeMessage(
                upgradeCurrentPlanName,
                upgradeNextPlanName,
                nextPaymentDate
            );
        } else if (timing === 'revert_then_next_renewal' && pendingChange) {
            upgradeMessage = SUBSCRIPTION_PLAN_CHANGE.revertThenDowngradeMessage(
                upgradeCurrentPlanName,
                pendingChange.plan_desde,
                upgradeNextPlanName,
                nextPaymentDate
            );
        } else {
            upgradeMessage = SUBSCRIPTION_PLAN_CHANGE.unknownTimingMessage(
                upgradeCurrentPlanName,
                upgradeNextPlanName
            );
        }
    } else if (upgradeFlow === 'checkout_over_paid_period') {
        upgradeTitle = SUBSCRIPTION_PAID_PERIOD_CHECKOUT.title;
        upgradeConfirmText = SUBSCRIPTION_PAID_PERIOD_CHECKOUT.confirm;
        upgradeMessage = SUBSCRIPTION_PAID_PERIOD_CHECKOUT.message(
            upgradeCurrentPlanName,
            upgradeNextPlanName,
            formatSubscriptionDate(subscription?.current_period_end)
        );
    } else if (upgradeFlow === 'resubscribe_over_paid_period') {
        upgradeTitle = SUBSCRIPTION_RESUBSCRIBE.title;
        upgradeConfirmText = SUBSCRIPTION_RESUBSCRIBE.confirm;
        upgradeMessage = SUBSCRIPTION_RESUBSCRIBE.message(
            upgradeCurrentPlanName,
            formatSubscriptionDate(subscription?.current_period_end)
        );
    }

    return {
        selectedPlan,
        defaultEmail,
        openCheckout,
        closeCheckout,
        confirmCheckout,
        isSubmitting: createMutation.isPending,
        upgradeTarget,
        upgradeDialogOpen: upgradeTarget != null,
        upgradeTitle,
        upgradeConfirmText,
        upgradeMessage,
        closeUpgradeDialog,
        confirmUpgrade,
        isUpgrading:
            cancelMutation.isPending ||
            changePlanMutation.isPending ||
            isRefreshingCompliance,
    };
}
