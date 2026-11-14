'use client';

import { Loader2 } from 'lucide-react';
import { ConfirmDialog } from '@/components/modals/ConfirmDialog';
import { useCurrentSubscription } from '@/hooks/business/useBilling';
import { useSubscriptionPanelActions } from '@/hooks/business/useSubscriptionPanelActions';
import { SUBSCRIPTION_CANCEL, SUBSCRIPTION_PANEL_FEEDBACK } from '@/lib/business/plan/subscriptionCopy';
import PendingPlanChangeNotice from './PendingPlanChangeNotice';
import SubscriptionActionBar from './SubscriptionActionBar';
import SubscriptionDetails from './SubscriptionDetails';
import SubscriptionStatusHeader from './SubscriptionStatusHeader';

interface SubscriptionStatusPanelProps {
    showCancel?: boolean;
    showNavigation?: boolean;
    /** Plan vigente según compliance (con el que opera el comercio). */
    operatingPlanName?: string | null;
    className?: string;
}

export default function SubscriptionStatusPanel({
    showCancel = true,
    showNavigation = false,
    operatingPlanName = null,
    className = '',
}: SubscriptionStatusPanelProps) {
    const subscriptionQuery = useCurrentSubscription({ polling: true });
    const actions = useSubscriptionPanelActions();
    const subscription = subscriptionQuery.data?.suscripcion;

    if (subscriptionQuery.isLoading) {
        return (
            <div
                className={`flex items-center gap-3 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] p-6 text-[var(--lp-color-text-secondary)] ${className}`}
            >
                <Loader2 className="h-4 w-4 animate-spin" />
                {SUBSCRIPTION_PANEL_FEEDBACK.loading}
            </div>
        );
    }

    if (!subscription || subscription.status === 'none') {
        return null;
    }

    return (
        <>
            <section
                className={`space-y-5 rounded-[var(--lp-radius-lg)] border border-[var(--lp-color-border)] bg-[var(--lp-color-surface-raised)] p-5 shadow-[var(--lp-shadow-sm)] sm:p-6 ${className}`}
            >
                <SubscriptionStatusHeader
                    subscription={subscription}
                    isRefreshing={subscriptionQuery.isFetching && !subscriptionQuery.isLoading}
                />

                <SubscriptionDetails
                    subscription={subscription}
                    operatingPlanName={operatingPlanName}
                />

                {subscription.cambio_plan_pendiente ? (
                    <PendingPlanChangeNotice
                        change={subscription.cambio_plan_pendiente}
                        subscription={subscription}
                    />
                ) : null}

                <SubscriptionActionBar
                    subscription={subscription}
                    actions={actions}
                    showCancel={showCancel}
                    showNavigation={showNavigation}
                />
            </section>

            <ConfirmDialog
                isOpen={actions.cancelOpen}
                onClose={actions.closeCancel}
                onConfirm={actions.cancel}
                title={SUBSCRIPTION_CANCEL.title}
                message={SUBSCRIPTION_CANCEL.message}
                confirmText={SUBSCRIPTION_CANCEL.confirm}
                variant="warning"
                suppressErrorToast
            />
        </>
    );
}
