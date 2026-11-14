'use client';

import { useState } from 'react';
import toast from 'react-hot-toast';
import { useCancelSubscription, useSyncSubscription } from '@/hooks/business/useBilling';
import { useRefreshComplianceQuietly } from '@/hooks/business/useCompliance';
import { navigateCheckoutWindow } from '@/lib/business/plan/redirectToInitPoint';
import { subscriptionActionErrorMessage } from '@/lib/business/plan/subscriptionActions';
import { SUBSCRIPTION_CHECKOUT, SUBSCRIPTION_PANEL_FEEDBACK } from '@/lib/business/plan/subscriptionCopy';

/** Acciones del panel de suscripción: retomar el pago, sincronizar y cancelar. */
export function useSubscriptionPanelActions() {
    const [cancelOpen, setCancelOpen] = useState(false);
    const syncMutation = useSyncSubscription();
    const cancelMutation = useCancelSubscription();
    const { refreshQuietly: refreshComplianceQuietly } = useRefreshComplianceQuietly();

    const resumeCheckout = (url: string) => {
        const opened = navigateCheckoutWindow(null, url);
        if (!opened) {
            toast.error(SUBSCRIPTION_CHECKOUT.popupBlocked);
            return;
        }
        toast.success(SUBSCRIPTION_CHECKOUT.opened);
    };

    const sync = async () => {
        try {
            const result = await syncMutation.mutateAsync();
            // Si solo falla el refresh de compliance, el sync igual quedó bien.
            if (result.suscripcion?.status === 'active') {
                await refreshComplianceQuietly();
            }
            toast.success(SUBSCRIPTION_PANEL_FEEDBACK.synced);
        } catch (error) {
            toast.error(subscriptionActionErrorMessage(error, SUBSCRIPTION_PANEL_FEEDBACK.syncFailed));
        }
    };

    // Se relanza para que ConfirmDialog no se cierre ni muestre el éxito; el diálogo usa
    // suppressErrorToast, así que este es el único toast de error.
    const cancel = async () => {
        try {
            await cancelMutation.mutateAsync({});
        } catch (error) {
            toast.error(subscriptionActionErrorMessage(error, SUBSCRIPTION_PANEL_FEEDBACK.cancelFailed));
            throw error;
        }
    };

    return {
        resumeCheckout,
        sync,
        isSyncing: syncMutation.isPending,
        cancel,
        isCancelling: cancelMutation.isPending,
        cancelOpen,
        openCancel: () => setCancelOpen(true),
        closeCancel: () => setCancelOpen(false),
    };
}

export type SubscriptionPanelActions = ReturnType<typeof useSubscriptionPanelActions>;
